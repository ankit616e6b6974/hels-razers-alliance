# hels-razers-alliance

Install Node.js 24 or newer. From the project directory, run:

```powershell
npm ci
npm run dev
```

Open http://127.0.0.1:3000. The app listens only on this PC.

To enable the admin page, uncomment `ADMIN_PORTAL_PATH` in `.env.local`, restart
the server, and open that path on http://127.0.0.1:3000. Use a single path segment
of 16 to 128 letters, digits, underscores, or hyphens, preceded by a slash.
Sign in with `admin` / `admin`, or set `ADMIN_USERNAME` and `ADMIN_PASSWORD`
in the same file to customize the credentials.

For a production-mode local run, use `npm run build` followed by `npm start`.

The board, scores, sessions, and integration key are stored in
`.local-data/hels-razers.sqlite`. Stop the app before backing up `.local-data`.

## Image storage

Set `UPSTASH_BLOB_TOKEN` to your bucket token in the project's `.env.local` and
restart the app. The server uses this token to upload and serve admin images
from Upstash Blob. Both public and private buckets are supported.
The same admin upload controls work for roster photos, banners, guides, and events.

Images uploaded under older versions still work from SQLite, and bundled artwork
is served from the app. Keep access to the Upstash bucket when restoring an
SQLite backup that references new uploads.
