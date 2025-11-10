ls<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1QxzPY9iJiXDcNQaBbmfVc5GKbB4MjVqj

## Run Locally

**Prerequisites:**  
Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`


## Backend (optional)

A minimal Node/Express backend has been added under `server/` to host scenario data in MongoDB. The frontend will try to fetch scenarios from `http://localhost:4000` and fall back to bundled static scenarios if the backend is unavailable.

Quick steps to run the backend (PowerShell):

1) Install server dependencies and seed the database:

```powershell
cd server; npm install; npm run seed
```

2) Start the backend:

```powershell
npm run start
```

3) Start the frontend in a separate terminal (from repo root):

```powershell
npm install; npm run dev
```

If you run MongoDB on a different URI, set `MONGO_URI` in `server/.env` before seeding or starting.
