# 🚀 Spoon Deployment Guide

This guide will help you deploy your Spoon application to production. We'll use **Railway** for the backend and **Vercel** for the frontend, with **PostgreSQL** as the database.

## 📋 Prerequisites

1. **GitHub Account** - Your code should be in a GitHub repository
2. **Google Cloud Console** - For OAuth credentials
3. **Railway Account** - For backend deployment and PostgreSQL database
4. **Vercel Account** - For frontend deployment
5. **Google Gemini API Key** - For AI insights generation
6. **GitHub Personal Access Token** - For GitHub API access

## 🔧 Environment Variables Setup

### Backend Environment Variables (Railway)

Create these environment variables in your Railway project:

```env
# Database Configuration
DATABASE_URL=postgresql://username:password@host:port/database

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# AI Configuration
GEMINI_API_KEY=your_gemini_api_key

# GitHub Configuration
GITHUB_TOKEN=your_github_personal_access_token

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here

# Session Configuration
SESSION_SECRET=your_session_secret_here

# Production URLs
NODE_ENV=production
BACKEND_URL=https://your-backend-url.railway.app
FRONTEND_URL=https://your-frontend-url.vercel.app

# CORS Configuration
CORS_ORIGIN=https://your-frontend-url.vercel.app
```

### Frontend Environment Variables (Vercel)

Create these environment variables in your Vercel project:

```env
VITE_API_BASE_URL=https://your-backend-url.railway.app
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

## 🚀 Step-by-Step Deployment

### Step 1: Set Up PostgreSQL Database

1. **Create Railway Project**
   - Go to [railway.app](https://railway.app)
   - Create a new project
   - Connect your GitHub repository

2. **Add PostgreSQL Service**
   - Click "New Service" → "Database" → "PostgreSQL"
   - Railway will automatically create a PostgreSQL database
   - Copy the connection string from the "Connect" tab

3. **Set Database Environment Variable**
   - Go to your backend service
   - Add environment variable: `DATABASE_URL`
   - Paste the PostgreSQL connection string

### Step 2: Prepare Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
5. Set up OAuth consent screen
6. Create OAuth 2.0 Client ID with:
   - **Authorized JavaScript origins**:
     - `http://localhost:3000` (development)
     - `https://your-frontend-url.vercel.app` (production)
   - **Authorized redirect URIs**:
     - `http://localhost:3000/auth/callback` (development)
     - `https://your-frontend-url.vercel.app/auth/callback` (production)

### Step 3: Deploy Backend to Railway

1. **Configure Railway Service**
   - Set root directory to `server/`
   - Set build command: `npm install`
   - Set start command: `npm start`

2. **Add Environment Variables**
   - `DATABASE_URL` - Your PostgreSQL connection string
   - `GOOGLE_CLIENT_ID` - Your Google OAuth client ID
   - `GOOGLE_CLIENT_SECRET` - Your Google OAuth client secret
   - `GEMINI_API_KEY` - Your Gemini API key
   - `GITHUB_TOKEN` - Your GitHub personal access token
   - `JWT_SECRET` - Generate with: `openssl rand -base64 32`
   - `SESSION_SECRET` - Generate with: `openssl rand -base64 32`
   - `NODE_ENV` - Set to `production`
   - `BACKEND_URL` - Your Railway app URL (auto-generated)
   - `FRONTEND_URL` - Your Vercel app URL (set after frontend deployment)
   - `CORS_ORIGIN` - Your Vercel app URL (set after frontend deployment)

3. **Deploy**
   - Railway will automatically deploy when you push to your main branch
   - Check the logs to ensure the database tables are created successfully

### Step 4: Deploy Frontend to Vercel

1. **Connect GitHub Repository**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Set root directory to `client/`

2. **Configure Build Settings**
   - Framework preset: Vite
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm install`

3. **Add Environment Variables**
   - `VITE_API_BASE_URL` - Your Railway backend URL
   - `VITE_GOOGLE_CLIENT_ID` - Your Google OAuth client ID

4. **Deploy**
   - Vercel will automatically deploy when you push to your main branch

### Step 5: Update OAuth Redirect URLs

1. **Update Google OAuth Settings**
   - Go back to Google Cloud Console
   - Update your OAuth 2.0 Client ID
   - Add the production URLs:
     - Frontend: `https://your-frontend-url.vercel.app`
     - Backend: `https://your-backend-url.railway.app/auth/google/callback`

2. **Update Railway Environment Variables**
   - Add the frontend URL to `FRONTEND_URL` variable
   - Add the frontend URL to `CORS_ORIGIN` variable

### Step 6: Test Your Deployment

1. **Test Authentication**
   - Visit your frontend URL
   - Try logging in with Google
   - Verify redirect works correctly

2. **Test API Endpoints**
   - Test the health endpoint: `https://your-backend-url.railway.app/health`
   - Test insights generation with a GitHub repo

3. **Check Database**
   - Verify PostgreSQL database is working
   - Check if user data is being saved
   - Verify tables are created correctly

## 🔧 Alternative Deployment Options

### Option 1: Heroku (Backend) + Supabase (Database)

If you prefer Heroku:

1. **Set up Supabase Database**
   - Go to [supabase.com](https://supabase.com)
   - Create new project
   - Copy the connection string

2. **Deploy to Heroku**
   ```bash
   heroku create your-spoon-backend
   heroku config:set DATABASE_URL=your_supabase_connection_string
   heroku config:set NODE_ENV=production
   # ... set all other variables
   git subtree push --prefix server heroku main
   ```

### Option 2: Railway Full-Stack

Railway supports full-stack deployments:

1. **Create Two Services**
   - Backend service (server directory)
   - Frontend service (client directory)

2. **Configure Frontend Service**
   - Build command: `npm run build`
   - Output directory: `dist`
   - Add environment variables

### Option 3: Vercel Full-Stack

For a simpler setup, you can deploy both frontend and backend to Vercel:

1. **Create API Routes**
   - Move your Express server to `api/` directory
   - Use Vercel's serverless functions

2. **Use Supabase for Database**
   - Free tier with 500MB storage
   - Automatic backups

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Errors**
   - Ensure `DATABASE_URL` is set correctly
   - Check if PostgreSQL service is running
   - Verify SSL settings for production

2. **CORS Errors**
   - Ensure `CORS_ORIGIN` is set correctly
   - Check that frontend URL is in the allowed origins

3. **OAuth Redirect Issues**
   - Verify redirect URLs in Google Console
   - Check environment variables are set correctly

4. **Build Failures**
   - Check Node.js version compatibility
   - Verify all dependencies are in package.json
   - Ensure PostgreSQL client is installed

### Debugging Commands

```bash
# Check Railway logs
railway logs

# Check Vercel deployment logs
vercel logs

# Test backend locally with production env
NODE_ENV=production npm start

# Test database connection
psql $DATABASE_URL -c "SELECT version();"
```

## 🔒 Security Considerations

1. **Environment Variables**
   - Never commit `.env` files
   - Use strong, unique secrets
   - Rotate API keys regularly

2. **Database Security**
   - Use connection pooling
   - Enable SSL in production
   - Regularly backup your database

3. **HTTPS**
   - Both Railway and Vercel provide HTTPS by default
   - Ensure all API calls use HTTPS

4. **CORS**
   - Only allow your frontend domain
   - Don't use wildcard origins in production

5. **Rate Limiting**
   - Consider implementing rate limiting
   - Monitor API usage

## 📊 Monitoring

1. **Railway Dashboard**
   - Monitor backend performance
   - Check logs for errors
   - Monitor database usage

2. **Vercel Analytics**
   - Monitor frontend performance
   - Track user interactions

3. **Database Monitoring**
   - Monitor connection pool usage
   - Check query performance
   - Set up alerts for high usage

## 🔄 Continuous Deployment

Both Railway and Vercel support automatic deployments:

1. **Connect GitHub Repository**
2. **Enable Auto-Deploy**
3. **Set up Branch Protection**
4. **Configure Preview Deployments**

## 📝 Post-Deployment Checklist

- [ ] PostgreSQL database is connected and working
- [ ] Database tables are created successfully
- [ ] All environment variables are set
- [ ] OAuth redirect URLs are configured
- [ ] Frontend can communicate with backend
- [ ] Authentication flow works
- [ ] Database operations work
- [ ] AI insights generation works
- [ ] Error handling is working
- [ ] HTTPS is enabled
- [ ] CORS is properly configured
- [ ] Database backups are set up

## 💰 Cost Considerations

### Free Tier Limits

- **Railway**: $5/month after free tier (includes PostgreSQL)
- **Vercel**: Free tier available
- **Supabase**: Free tier with 500MB storage
- **Neon**: Free tier with 3GB storage

### Scaling Considerations

- **Database**: Consider connection pooling for high traffic
- **Caching**: Implement Redis for session storage
- **CDN**: Use Vercel's edge network for static assets

