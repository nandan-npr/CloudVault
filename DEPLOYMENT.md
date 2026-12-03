# Deploy CloudVault on Netlify

CloudVault can deploy as one Netlify site: the React/Vite client is published as static files and the existing Express API runs through a Netlify Function. MongoDB Atlas, Cloudinary, and Resend remain external services used by the app.

## Netlify build configuration

The root `netlify.toml` configures:
- Build command: `npm ci --prefix server && npm ci --prefix client && npm run build --prefix client`
- Publish directory: `client/dist`
- Function directory: `server/netlify/functions`
- API rewrite: `/api/*` to the Express function
- Single-page-app fallback: other paths to `/index.html`

## 1. Create the required service accounts

Use MongoDB Atlas for the database, Cloudinary for uploaded file storage, and Resend for password-reset emails. Connect the GitHub repository to Netlify and deploy the `deployment-setup` branch. Set the site's base directory to the repository root (leave it blank/default); do not set it to `client`, because the root `netlify.toml` also configures the API function.

## 2. Configure Netlify environment variables

In Netlify, open **Site configuration > Environment variables** and add these values for the Functions runtime:

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGO_URI` | MongoDB Atlas application connection string |
| `JWT_SECRET` | A private random secret of at least 32 characters |
| `FRONTEND_URL` | Exact site origin, e.g. `https://your-site.netlify.app` |
| `CORS_ORIGINS` | Same exact Netlify site origin |
| `COOKIE_SECURE` | `true` |
| `COOKIE_SAME_SITE` | `lax` |
| `FILE_STORAGE_DIR` | `/tmp/cloudvault` |
| `MAX_FILE_SIZE_MB` | `4` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `RESEND_API_KEY` | Resend API key |
| `EMAIL_FROM` | Verified sender email address |

The function defaults temporary staging to `/tmp/cloudvault` and the backend upload limit to 4 MB; these can be explicitly overridden with `FILE_STORAGE_DIR` and `MAX_FILE_SIZE_MB` in Netlify if needed. The site URL is only known after Netlify creates the site. Set `FRONTEND_URL` and `CORS_ORIGINS` to that exact origin, with no trailing slash. The frontend calls `/api` on the same Netlify domain, so no separate API URL is required. Do not place secrets in GitHub or in client-side `VITE_*` variables.

## 3. MongoDB Atlas

Create a database user and a database/cluster for CloudVault. Copy the Atlas connection string into `MONGO_URI`, replacing the username, password, and database name. URL-encode special characters in the password. Configure the Atlas IP access list so Netlify Functions can reach the cluster; use a strong, least-privilege database user.

## 4. Cloudinary

Copy the cloud name, API key, and API secret from the Cloudinary Console into the three `CLOUDINARY_*` environment variables. Cloudinary is the persistent file store; the function's local `/tmp` directory is only temporary upload staging.

## 5. Resend

Create a Resend API key and verify the sender address/domain. Set `RESEND_API_KEY` and `EMAIL_FROM`. Password reset emails will not work until this is configured.

## 6. Deploy and verify

After the first Netlify build succeeds, open the assigned `https://...netlify.app` URL. Verify the API is reachable through `/api/auth` by testing registration/login in the UI. Then test session refresh, file upload/download, folders, and password reset.

## Netlify Functions constraints

Netlify Functions currently have a 6 MB buffered request/response limit. Binary requests are Base64-encoded, giving an effective upload payload limit of about 4.5 MB. The app's Netlify build therefore displays a 4 MB per-file limit. Larger uploads need a direct-to-Cloudinary signed-upload flow rather than passing the file through the function.

The function uses `/tmp/cloudvault` for temporary upload staging. Do not use a function's project directory as persistent storage. Keep MongoDB and Cloudinary as the persistent stores.

The Netlify Function runs on demand and is subject to function execution and payload limits; this deployment is appropriate for a demo/portfolio application, not a substitute for a dedicated long-running server for high-volume or large-file workloads.
