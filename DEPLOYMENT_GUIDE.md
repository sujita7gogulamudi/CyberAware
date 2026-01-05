# Architecture and Deployment Guide

## 1. Data Access Flow
Here is how data travels from the Database to your Frontend when a user views their dashboard:

1.  **Frontend Request**:
    *   The React app (specifically `services/trainingPersistenceService.ts`) makes an HTTP `GET` request.
    *   It uses `API_BASE_URL` (from `config.ts`) to construct the URL: `http://<backend-ip>:4000/api/user/dashboard-stats`.
    *   It includes the JWT `Authorization` token in the headers.

2.  **Backend Routing**:
    *   The Express server (`server/index.js`) receives the request.
    *   It passes through the `cors` middleware (allowing the request) and `json` parser.
    *   The router forwards the request to `server/routes/user.js` based on the `/api/user` path.

3.  **Authentication Middleware**:
    *   The `authenticateUser` middleware verifies the JWT token.
    *   If valid, it attaches the `user.id` to the request object.

4.  **Database Query**:
    *   The route handler calls `User.findById(req.user.id)`.
    *   This uses the Mongoose model (`server/models/User.js`).
    *   Mongoose uses the active connection (established via `MONGO_URI` in `server/index.js`) to query the MongoDB database.

5.  **Response**:
    *   MongoDB returns the user document.
    *   The route handler processes the data (calculating stats if needed) and sends a JSON response.
    *   The Frontend receives the JSON and updates the UI.

## 2. Public Deployment Guide
To deploy this application publicly where Frontend, Backend, and Database are hosted separately, follow these steps:

### Step 1: Database (MongoDB Atlas)
Instead of running MongoDB locally, use a cloud provider like MongoDB Atlas.
1.  Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2.  Create a database user (username/password).
3.  Get the **Connection String**. It looks like:
    `mongodb+srv://<username>:<password>@cluster0.mongodb.net/cyberaware?retryWrites=true&w=majority`
4.  Allow access from anywhere (`0.0.0.0/0`) in Network Access (or specific IPs of your backend host).

### Step 2: Backend Hosting (e.g., Render, Heroku, Railway)
Deploy the `server` folder as a Node.js web service.
1.  Push your code to GitHub.
2.  Connect your repo to a hosting provider (e.g., Render).
3.  **Build Command**: `npm install`
4.  **Start Command**: `node index.js` (ensure you are in the `server` directory).
5.  **Environment Variables**: Set these in the hosting dashboard:
    *   `MONGO_URI`: The connection string from Step 1.
    *   `JWT_SECRET`: A strong, random string.
    *   `PORT`: Usually set automatically by the provider (e.g., `10000` or `8080`), but your code defaults to `4000` if not set.
    *   `GMAIL_USER`: Your Gmail address for sending OTP emails.
    *   `GMAIL_APP_PASSWORD`: Your Gmail app password (16 characters, no spaces).

### Step 2.5: Gmail Setup for OTP Emails
Before deploying, configure Gmail for email verification:
1. **Enable 2-Factor Authentication** on your Gmail account at [Google Account Settings](https://myaccount.google.com/).
2. **Generate App Password**:
   - Go to Security → 2-Step Verification → App passwords
   - Select "Mail" → "Other (custom name)" → Enter "CyberAware"
   - Copy the 16-character password (remove any spaces)
3. **Add to Environment Variables**:
   - `GMAIL_USER=your-gmail@gmail.com`
   - `GMAIL_APP_PASSWORD=abcd-efgh-ijkl-mnop`
    *   `CORS_ORIGIN`: The URL of your deployed Frontend (e.g., `https://my-app.vercel.app`). *Note: You may need to update `server/index.js` to use this env var in the CORS config.*

### Step 3: Frontend Hosting (e.g., Vercel, Netlify)
Deploy the root folder (Vite app).
1.  Connect your repo to Vercel/Netlify.
2.  **Build Command**: `npm run build`
3.  **Output Directory**: `dist`
4.  **Environment Variables**:
    *   `VITE_BACKEND_URL`: The URL of your deployed Backend (e.g., `https://my-backend.onrender.com`). **Do not add a trailing slash.**
    *   `GEMINI_API_KEY`: Your AI API key.

### Summary of Changes Required
1.  **Backend Code**: Update `server/index.js` to use `process.env.CORS_ORIGIN` for better security (optional but recommended).
    ```javascript
    const corsOptions = {
      origin: process.env.CORS_ORIGIN || '*', // Restrict in production
      methods: ['GET', 'POST'],
    };
    app.use(cors(corsOptions));
    ```
2.  **Gmail Configuration**: Set up Gmail app password for OTP email functionality (see Step 2.5).
3.  **Frontend Config**: Ensure `.env` (or Vercel env vars) has the correct `VITE_BACKEND_URL`.
