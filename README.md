# f0undr admin

Use Node 24 and npm ci. Run npm run setup -- you@example.com once in a private terminal, save the generated password, then run npm run dev. The setup command creates .env.local and refuses to overwrite it. For an existing environment set ADMIN_EMAIL and a new unique ADMIN_PASSWORD of at least 16 characters. Never reuse the old browser password. Restart after a change.

The local SQLite database lives at ~/.foundr-admin.sqlite. Keep ADMIN_DB outside the web root. This database contains dashboard records including file metadata, not file contents. The app starts with the configured websites and empty record lists. Existing browser panels, old browser users and blocklist.json are not imported. Recreate required records, rotate old credentials and remove the legacy browser keys f0undr_admin_auth_v1 and f0undr_control_users_v1 after migration.

Owners manage users. Admins manage dashboard records and the website integration. Editors can view panels and edit team and SEO records. Sessions last 12 hours. The server checks permissions on each request.

For Vercel set ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_REDIS_URL and ADMIN_REDIS_TOKEN in server environment settings. Use a dedicated persistent Upstash-compatible Redis REST database with eviction disabled. Use separate preview credentials. The workspace uses a single versioned JSON record and is intended for small datasets. Keep writes below 1 MB. Reload after a conflict.

Live firewall and subscriber requests require ADMIN_SITE_TOKEN and matching bearer-token enforcement on www.f0undrteam.site. The local rules do not enforce blocks on other websites. Orders and visitor data need upstream feeds. Dashboard settings, account records, key references and file metadata do not provision external services. Legacy unauthenticated local firewall URLs are retired.

Run npm test and npm run build. The build scans source for comments before bundling.
