# Content Hub (`/tools/content-hub/`)

Instagram content system (Brand Hub, Wettbewerber, Top Performer, Ideen-Bank, Content Studio,
Pipeline, Archiv, Ergebnisse). Reachable from the Redaktionsplan via the tab "Content Hub".

| File | Purpose |
|---|---|
| `public/tools/content-hub/index.html` | The hub UI |
| `public/tools/content-hub/gig-host.js` | Connects the UI to `api.php` |
| `public/tools/content-hub/api.php` | Storage, uploads, AI, Instagram |
| `public/tools/content-hub/uploads/` | Uploaded images (on the server only; `.htaccess` blocks scripts) |

## Login
Without its own `HUB_PASSWORD` the hub uses the **team password** (same as Redaktionsplan/Videoplan,
`~/videoplan-data/edit-password.hash`).

## Data and keys: `~/contenthub-data` (outside the web root, never touched by deploys)
- `db.php`: all hub data (JSON behind a PHP guard line).
- `config.php` (optional): keys. Create it in the hPanel file manager when needed:

```php
<?php
const ANTHROPIC_API_KEY = '';   // enables "Vorschlagen", "Neu generieren", "Mit KI verfeinern"
const ANTHROPIC_MODEL = 'claude-sonnet-5-5';
const IG_USER_ID = '';          // Instagram Business Account ID of @gig.hansea
const IG_ACCESS_TOKEN = '';     // long-lived token (instagram_basic, pages_show_list), ~60 days
const GRAPH_VERSION = 'v21.0';
const IG_MEDIA_LIMIT = 50;
// const HUB_PASSWORD = '';     // only if the hub should get its own password
```

Without keys, the AI buttons and "Instagram aktualisieren" are simply hidden.

## Moving existing data in
In the old hub: "Daten als JSON sichern". In this hub (bottom left): "Daten importieren (JSON)".
Import replaces the collections contained in the file.
