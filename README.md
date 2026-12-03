# Kitab Khata — Book Seller App

A responsive HTML/CSS/JavaScript app for recording purchases, daily sales, profit, quantities and receipt files. It supports books, notebooks, pens, paper products, art supplies, school supplies, office stationery, bags, printing services and custom items. It is prepared for Supabase, Google Drive and Netlify.

## Product categories

The transaction form includes a product category selector. Category and item information are stored inside the existing `book` database column in a compatible format, so an existing Supabase database does not need a migration. Older records automatically appear under the Books category.

## Optional purchase receipt

The Purchase form includes an optional JPG, PNG or PDF receipt field. A purchase saves normally when this field is empty. When a receipt is selected, it uploads to Google Drive, appears in the receipt archive, and its Drive link is attached to the purchase record. No Supabase migration is required because the existing `receipt_url` column is used.

## Try it first

Open `index.html`. Without cloud keys, the app uses demo mode and stores data in the browser. You can add/delete transactions, filter reports, export CSV and test the receipt list.

## 1. Connect Supabase

1. Create a free project at Supabase.
2. Open **SQL Editor**, paste `supabase/schema.sql`, and run it.
3. In **Authentication → Providers**, enable Email.
4. Copy the Project URL and anon/publishable key from **Project Settings → API**.
5. Paste them in `config.js`.

The database has Row Level Security, and the included login form ensures each signed-in user can only access their own records.

## 2. Prepare Google Drive receipts

1. In Google Cloud Console, create a project and enable **Google Drive API**.
2. Configure the Google Auth Platform branding and publish the OAuth app.
3. Create a Web application OAuth client with `https://developers.google.com/oauthplayground` as an authorized redirect URI.
4. Use OAuth Playground with `https://www.googleapis.com/auth/drive.file` and your own OAuth credentials to generate a refresh token.
5. Keep the Client ID, Client Secret and Refresh Token private.

Never paste OAuth credentials or the refresh token into `config.js` or any browser file.

## 3. Deploy on Netlify

1. Upload this folder to GitHub, or drag the project folder into Netlify.
2. Netlify detects `netlify.toml`. The publish directory is the project root.
3. In **Site configuration → Environment variables**, add:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `GOOGLE_REFRESH_TOKEN`
   - `GOOGLE_DRIVE_FOLDER_NAME` = `Kitab Khata Receipts`
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
4. Redeploy the site.

Netlify runs `netlify/functions/upload-drive.js` securely on the server. The function verifies the signed-in Supabase user before uploading JPG, PNG or PDF receipts. It creates a `Kitab Khata Receipts` folder in the connected Google Drive automatically.

## User accounts

After Supabase is configured, the green status badge opens the sign-in form. Users can sign in or create an account. If email confirmation is enabled, a new user must confirm the message sent to their email before signing in.

## Main files

- `index.html` — app interface
- `styles.css` — responsive design
- `app.js` — calculations, records, reports and upload logic
- `config.js` — public Supabase project settings
- `privacy.html` — public privacy policy required for Google OAuth production mode
- `supabase/schema.sql` — secure database tables and policies
- `netlify/functions/upload-drive.js` — secure Google Drive upload
