# Tournament Registration Website

## Local development

Install dependencies once:

```bash
npm install
```

Run the complete local website (React/Vite frontend + Netlify Functions API):

```bash
npm run dev
```

Open the local URL printed by Netlify CLI, usually `http://localhost:8888`.

Do not run `npm run vite` directly when testing registration, status, recovery, or admin actions. That starts only the frontend and does not provide the Netlify Functions API.

## Production build

```bash
npm run build
```

Netlify publishes the generated `dist` folder and runs the API from `netlify/functions`.

## Required Netlify environment variable

Set `HPL_ADMIN_PASSWORD` in Netlify site environment variables. Use a strong password with at least 12 characters. For local development, copy `.env.example` to `.env`, then set your own password:

PowerShell:
```powershell
Copy-Item .env.example .env
```

Open `.env` and replace the sample value:
```env
HPL_ADMIN_PASSWORD=your-own-private-password
```

Use a strong password (12+ characters recommended). The backend trims accidental spaces at the beginning/end. If the variable is missing, the API returns a clear configuration error; if the entered password does not match, it returns 401. After editing `.env`, stop and restart `npm run dev`. Never share or commit the real `.env` file.

## Data storage

Player records are stored in Netlify Blobs. Local Netlify Dev data is kept in the local `.netlify` directory. Do not upload that directory to Git or share it publicly. Production data is stored by the connected Netlify site.

## Admin features

- Application approval and rejection
- Independent payment status (`PAID` / `DUE`)
- Player deletion and delete-all confirmation
- Registration statistics
- Export all player records to an Excel-compatible UTF-8 CSV file
