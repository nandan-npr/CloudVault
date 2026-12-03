# CloudVault deployment guide

This repository contains a React/Vite frontend in `client/` and an Express API in `server/`.

## Hosting layout

- Frontend: Vercel, project root `client`, build command `npm run build`, output directory `dist`.
- Backend: Render Blueprint from `render.yaml`, using the `deployment-setup` branch.
- Database: MongoDB Atlas.
- Uploaded files: Cloudinary (the API uploads files there; do not rely on Render's local filesystem for permanent uploads).
- Password reset email: Resend.

## 1. Create service accounts

Create free/test accounts on MongoDB Atlas, Cloudinary, Resend, Render, and Vercel. The Render free web service sleeps after 15 minutes without traffic and can take around a minute to wake. This is suitable for a demo, not reliable production service.

## 2. MongoDB Atlas

Create a small Free cluster and a database user. Copy the application connection string and replace the username, password, and database name. Store this as the Render `MONGO_URI` value. URL-encode special characters in the database user's password. Configure the Atlas network access list to permit the Render service to connect; use a strong database password and do not publish the URI.

## 3. Cloudinary

From the Cloudinary Console, obtain the cloud name, API key, and API secret. Set them as the three `CLOUDINARY_*` variables in Render. These are required for file uploads and downloads in this application.

## 4. Resend

Create an API key and verify a sender domain/address supported by Resend. Set `RESEND_API_KEY` and `EMAIL_FROM` in Render. These values are required by the production environment validator and password reset depends on Resend.

## 5. Deploy the API on Render

Create a new Blueprint instance, connect `nandan-npr/CloudVault`, and select branch `deployment-setup`. Render should detect `render.yaml`. Set the prompted values:
- `MONGO_URI`: Atlas connection URL.
- `FRONTEND_URL`: the final Vercel website origin, with no trailing slash.
- `CORS_ORIGINS`: the same Vercel website origin, with no trailing slash.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
- `RESEND_API_KEY`, `EMAIL_FROM`.

The blueprint generates `JWT_SECRET`. It sets HTTPS cookie options for cross-site frontend/backend hosting. Once Render deploys, copy the service URL and verify that opening its root path returns the CloudVault JSON health response.

## 6. Deploy the frontend on Vercel

Import `nandan-npr/CloudVault` and select branch `deployment-setup`. Set the project root directory to `client`. Vercel should detect Vite; use `npm run build` and `dist` if settings are requested.

Add the environment variable `VITE_API_URL` with the full Render API origin followed by `/api`, for example `https://YOUR-RENDER-SERVICE.onrender.com/api`. Deploy the frontend and copy its public URL.

## 7. Finish the connection

Return to Render and set `FRONTEND_URL` and `CORS_ORIGINS` to the exact Vercel origin. Save and redeploy the API. Redeploy the Vercel frontend if its `VITE_API_URL` changes.

Test registration, login, refresh after page reload, file upload, preview/download, folder actions, and password reset. Do not put any secrets in GitHub, frontend environment variables, or chat messages.
