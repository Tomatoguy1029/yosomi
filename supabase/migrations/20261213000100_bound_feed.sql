begin;
-- 匿名の受信で一度に返す件数と、コメントの抽選に必要な読み取り量を制限する。
drop function public.yosomi_feed(text,text,text,text,bigint);
revoke all on all tables in schema yosomi from public,anon,authenticated;
revoke all on all sequences in schema yosomi from public,anon,authenticated;
alter default privileges in schema yosomi revoke all on tables from anon,authenticated;
alter default privileges in schema yosomi revoke all on sequences from anon,authenticated;

create function public.yosomi_feed(actor text, network text default null,
  message text default null, fingerprint text default null, parent_id bigint default null, focus_id bigint default null)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  reason text;
  cutoff timestamptz := now()-interval '1 minute';
  result jsonb;
begin
  if network is not null then
    if not pg_try_advisory_xact_lock(hashtextextended(network,0)) then
      return jsonb_build_object('error','busy');
    end if;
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
  select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'body',p.body,
    'stories',coalesce((
      select jsonb_agg(jsonb_build_object('id',c.id,'body',c.body,
        'created',floor(extract(epoch from c.created)*1000),
        'expiresAt',floor(extract(epoch from c.created)*1000)+2592000000))
      from (select * from (
        select id,body,created from yosomi.comments
        where post=p.id and created>now()-interval '30 days'
        order by created desc limit 240
      ) recent order by random() limit 24) c
    ),'[]'::jsonb))), '[]'::jsonb) into result
  from (select * from (
    select id,body from yosomi.posts where author is distinct from actor order by id desc limit 200
  ) recent order by (id=coalesce(parent_id,focus_id)) desc nulls last, random() limit 24) p;
  return jsonb_build_object('feed',result);
end;
$$;
revoke execute on function public.yosomi_feed(text,text,text,text,bigint,bigint) from public,anon,authenticated;
grant execute on function public.yosomi_feed(text,text,text,text,bigint,bigint) to service_role;

commit;
