begin;
create schema yosomi;
revoke all on schema yosomi from public, anon, authenticated;
create table yosomi.posts (
  id bigint generated always as identity primary key,
  author text, body text not null check (length(body) between 1 and 140), en text,
  created timestamptz not null default now()
);
create table yosomi.comments (
  id bigint generated always as identity primary key,
  post bigint not null references yosomi.posts on delete cascade,
  body text not null check (length(body) between 1 and 48), en text,
  created timestamptz not null default now()
);
create index on yosomi.comments(post,created);
create index on yosomi.comments(created);
create table yosomi.attempts (
  addr text not null, who text not null, digest text, post bigint,
  created timestamptz not null default now()
);
create index on yosomi.attempts(addr,created);
create index on yosomi.attempts(created);
alter table yosomi.posts enable row level security;
alter table yosomi.comments enable row level security;
alter table yosomi.attempts enable row level security;
grant usage on schema yosomi to service_role;
grant select,insert on all tables in schema yosomi to service_role;
grant usage on all sequences in schema yosomi to service_role;

create function public.yosomi_feed(actor text, network text default null,
  message text default null, fingerprint text default null, parent_id bigint default null)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  reason text;
  cutoff timestamptz := now()-interval '1 minute';
  result jsonb;
begin
  if network is not null then
    perform pg_advisory_xact_lock(hashtextextended(network,0));
    select case
      when count(*) filter(where created>cutoff)>=60 then 'attempts'
      when count(digest) filter(where created>cutoff)>=15
        or count(digest) filter(where created>cutoff and who=actor)>=5 then 'busy'
      when count(*) filter(where digest=fingerprint and post is not distinct from parent_id and who=actor)>0
        or count(*) filter(where digest=fingerprint and post is not distinct from parent_id)>=2 then 'duplicate'
      when count(digest) filter(where who=actor and post=parent_id)>0 then 'commented'
      when count(digest) filter(where who=actor and created>now()-interval '5 seconds')>0 then 'wait'
    end into reason from yosomi.attempts
      where addr=network and created>now()-interval '10 minutes';
    if reason='attempts' then return jsonb_build_object('error',reason); end if;
    if reason is null and parent_id is not null and not exists(
      select from yosomi.posts where id=parent_id and author is distinct from actor
    ) then reason:='missing'; end if;
    insert into yosomi.attempts(addr,who,digest,post)
      values(network,actor,case when reason is null then fingerprint end,parent_id);
    if reason is not null or message is null then return jsonb_build_object('error',reason); end if;
    if parent_id is null then
      insert into yosomi.posts(author,body) values(actor,message);
    else
      insert into yosomi.comments(post,body) values(parent_id,message);
    end if;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'body',p.body,'en',p.en,
    'stories',coalesce((
      select jsonb_agg(jsonb_build_object('id',c.id,'body',c.body,'en',c.en,
        'created',floor(extract(epoch from c.created)*1000),
        'expiresAt',floor(extract(epoch from c.created)*1000)+2592000000))
      from (select * from yosomi.comments where post=p.id and created>now()-interval '30 days'
        order by random() limit 24) c
    ),'[]'::jsonb))), '[]'::jsonb) into result
  from (select id,body,en from yosomi.posts where author is distinct from actor order by id desc limit 200) p;
  return jsonb_build_object('feed',result);
end;
$$;
revoke execute on function public.yosomi_feed(text,text,text,text,bigint) from public,anon,authenticated;
grant execute on function public.yosomi_feed(text,text,text,text,bigint) to service_role;

create extension if not exists pg_cron;
select cron.schedule('yosomi-cleanup','*/5 * * * *',$job$
  delete from yosomi.attempts where created<=now()-interval '10 minutes';
  delete from yosomi.comments where created<=now()-interval '30 days';
$job$);
commit;
