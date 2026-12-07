# Extra Life

Old Android games, rebuilt to run on modern 64-bit phones. Visitors can download revived games, request new ones and vote. Hosted on your own Cloudflare account.

Everything runs on your own Cloudflare account:

| Part | Cloudflare product | Cost |
|---|---|---|
| Website + API | Pages + Pages Functions | free |
| Requests, votes, game list | D1 database (`extralife-db`) | free tier |
| APKs and cover images | R2 storage (`extralife-files`) | free up to 10 GB, no download fees |
| Your domain | Cloudflare Registrar | yearly fee |

## Pages

- `/`: the public site, with games, built-in requests and one-click voting (one vote per visitor, no account needed)
- `/admin`: password-protected. Add or edit games, upload APKs and covers, and manage requests (open → working → revived, or delete spam)
- `/dl/<game-id>`: APK download, which also counts downloads

## Setup (one time)

1. Create the D1 database `extralife-db` and run `schema.sql` on it.
2. Create the R2 bucket `extralife-files`.
3. Put the database id into `wrangler.toml`.
4. Create a Pages project from this repo (Git integration: root directory `/`, no build command, output directory `public`), or use `wrangler pages deploy`.
5. Add the secrets `ADMIN_PASSWORD` and `HASH_SALT`.
6. Add your custom domain under the Pages project's **Custom domains**.

## Limits

Uploads through `/admin` go up to about 95 MB per file, which is Cloudflare's request size limit on the free plan. Bigger games (with OBB data) need direct-to-R2 uploads, which can be added when needed.
