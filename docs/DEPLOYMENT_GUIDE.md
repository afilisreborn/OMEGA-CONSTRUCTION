# Omega Construction — Deployment Guide (MongoDB Atlas + Vercel)

## 1. MongoDB Atlas Setup
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Under **Database Access**, create a database user with `readWrite` permissions.
3. Under **Network Access**, allow Vercel IP access (`0.0.0.0/0` for serverless functions).
4. Copy the connection string:
   ```
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/omega_construction?retryWrites=true&w=majority
   ```
5. Seed your Atlas database once from your local terminal:
   ```bash
   cd server
   MONGODB_URI="your_atlas_uri" npm run seed
   ```

## 2. GitHub Repository Setup
```bash
git init
git add .
git commit -m "Initial commit: Omega Construction MERN platform"
git branch -M main
git remote add origin https://github.com/<your-username>/omega-construction.git
git push -u origin main
```

## 3. Vercel Full-Stack Deployment
The monorepo includes a root `vercel.json` that routes `/api/*` to the Express serverless handler (`server/app.js`) and serves the Vite React SPA from `client/dist`.

1. Import the GitHub repository into **Vercel**.
2. Set the **Root Directory** to `omega-construction` (or repository root if `omega-construction` is the repo root).
3. Configure **Environment Variables** in Vercel Project Settings:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = `<your_mongodb_atlas_connection_string>`
   - `JWT_SECRET` = `<strong_random_64_char_secret>`
   - `JWT_EXPIRES_IN` = `7d`
   - `CORS_ORIGIN` = `https://<your-vercel-domain>.vercel.app`
   - `VITE_API_BASE_URL` = `/api`
4. Deploy! Vercel will build `client/` into static assets and deploy `server/app.js` as a Node.js Serverless Function.
5. Verify `/api/health` returns `200 OK` and test login with the seeded demo credentials.
