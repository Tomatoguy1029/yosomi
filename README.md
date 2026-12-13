# よそみ

ふと時間が空いたときに、誰かの「やってみたい」をひとつずつ受信するサイトです。ログインは不要です。

- 「次の電波」で別の願望を受信します。
- 右下のペンから、自分のやりたいことを匿名で発信できます。
- 「コメントを書く」でひとこと添えられます。周囲を漂うコメントをタップすると、別のコメントがあれば次に進みます。コメントの保存期間は送信から30日です。
- JP / EN は画面の言語を切り替えます。投稿とコメントは原文のまま表示します。
- 背景は時間帯で変化します。山や電波塔、街をタップしてみてください。

## どこで何を管理するか

| 場所 | 役割 |
| --- | --- |
| GitHub | 画面、API、データベースの変更履歴を管理します。投稿本文や秘密鍵は保存しません。 |
| Vercel | 公開時に画面を配信し、投稿・受信のリクエストを処理します。 |
| Supabase | 願望とコメントを保存し、連投の制限や期限切れコメントの削除を行います。 |

ブラウザからのリクエストは Vercel の `/api/feed` を通ります。Supabase の「No repository connected」は [GitHub との自動同期](https://supabase.com/docs/guides/deployment/branching/github-integration) が未設定という意味です。このプロジェクトはデータベースの変更を CLI で反映します。GitHub の `main` に push すると Vercel がサイトを自動更新します。データベースの変更は別途反映します。

## 投稿を確認する

Supabase でプロジェクトを開き、左側の表のアイコン（Table Editor）を選びます。スキーマの選択欄を `public` から `yosomi` に切り替えます。

| テーブル | 見るところ |
| --- | --- |
| `posts` | 願望の本文は `body`、投稿日時は `created` です。 |
| `comments` | コメントの本文は `body` です。`post` が対応する願望の `id` です。 |
| `attempts` | 連投制限用の一時記録です。通常の投稿確認には使いません。 |

管理画面からの編集はデータベースに直接反映されます。願望を削除すると、その願望に付いたコメントも削除されます。

## 開発と公開

- [public/](public/) に画面と背景アニメーション、[api/feed.mjs](api/feed.mjs) に投稿・受信処理、[lib/moderation.mjs](lib/moderation.mjs) に本文の検査があります。
- [supabase/migrations/](supabase/migrations/) の SQL を古い順に適用します。初期投稿の本文は含みません。
- 開発時は Node.js 24 と Vercel CLI を用意し、テスト用 Supabase の接続情報をローカル専用の `.env.local` に設定して、リポジトリ直下で `vercel dev` を実行します。投稿の確認には HTTPS、同一オリジン、Vercel が設定する接続元ヘッダーが必要です。ローカルで条件が揃わない場合はテスト用の保護された環境を使います。
- サーバー用の環境変数は `SUPABASE_URL`、`SUPABASE_SECRET_KEY`、`YOSOMI_SALT`（十分にランダムな32バイト以上の秘密値）です。本番の秘密鍵と署名用の値は Production にだけ設定します。ブラウザ側のコードや Git に含めないでください。
- [本番サイト](https://yosomi.vercel.app/) は [vercel.json](vercel.json) で `main` だけを自動デプロイの対象にしています。更新結果は Vercel の Deployments で確認できます。
