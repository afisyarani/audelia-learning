# Optional private family sync

The learning app works without a server. JSON export and import is the simplest way to move between devices. The service in this directory is for one trusted household. It uses one randomly generated shared family key for a single isolated data file. Each family needs its own server instance, key and file. Anyone with the key can read and change the entire family store. Use a dedicated HTTPS origin for private use. Sites under one GitHub Pages hostname share the same browser origin.

## Run the server

Use a machine you control. Store the data outside any published or synced project directory. Save the random value in a password manager, then supply that same value on later starts. The example creates a new key for the first run.

```powershell
$env:FAMILY_ORIGIN = "https://afisyarani.github.io"
$env:FAMILY_FILE = Join-Path $env:LOCALAPPDATA "AudeliaPrivate\family.json"
$env:FAMILY_TOKEN = node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
$env:FAMILY_TOKEN | Set-Clipboard
node server/family.mjs
```

Paste the key into a password manager and clear the clipboard. The allowed origin must be the exact scheme and host of the learning app, including the port where applicable. Omit the path and trailing slash. The server listens only on 127.0.0.1 port 8790. For local testing set the origin to `http://127.0.0.1:8080` and use the endpoint `http://localhost:8790/sync`. For real devices, route **/sync** through a trusted HTTPS reverse proxy with request size limits and rate limiting. Keep the private file off the web server. Run just one process per file. No server or hosting account is provisioned by the front end.

## Connect

1. Export private backups on both devices. In the parent panel open **Offline & family sync** and enter your endpoint ending in **/sync** and the key. Use **Connect & sync**. The server receives the current family profiles and progress. Do this only on your own server.
2. Connect the other device with the same details. Use the avatar to choose the same synced profile ID. Two pre-existing profiles with the same nickname remain separate. Starting from an exported backup on device two is a convenient way to preserve the ID.
3. Changes queue in the local store. While connected the app syncs after changes, on returning to the foreground and on reconnect. Re-enter the endpoint and key after a full refresh or reopening the app. A manual connection sends the latest local state. **Disconnect** forgets the current connection. It does not delete remote data.

Attempts merge by event ID. Settings and the course pointer use the most recently modified profile. Deleted IDs remain as tombstones. Protect the server file, keep backups and rotate the key if exposed. This is an optional self-hosted implementation, with no cloud credentials in the published app.
