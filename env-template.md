# Environment Variables Template

## Backend Environment Variables (server/.env)

Create a `.env` file in the `server/` directory with the following variables:

```env
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/spoon_db

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# AI Configuration
GEMINI_API_KEY=your_gemini_api_key_here

# GitHub Configuration
GITHUB_TOKEN=your_github_personal_access_token_here

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here

# Session Configuration
SESSION_SECRET=your_session_secret_here

# Server Configuration
PORT=5000
NODE_ENV=development

# CORS Configuration
CORS_ORIGIN=http://localhost:3000

# Production URLs (set these when deploying)
# BACKEND_URL=https://your-backend-url.railway.app
# FRONTEND_URL=https://your-frontend-url.vercel.app
```

## Frontend Environment Variables (client/.env)

Create a `.env` file in the `client/` directory with the following variables:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:5000

# Google OAuth
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
```

## Database Setup

### Local PostgreSQL Setup

1. **Install PostgreSQL**
   - **Windows**: Download from [postgresql.org](https://www.postgresql.org/download/windows/)
   - **macOS**: `brew install postgresql`
   - **Ubuntu**: `sudo apt-get install postgresql postgresql-contrib`

2. **Create Database**
   ```bash
   # Connect to PostgreSQL
   psql -U postgres
   
   # Create database
   CREATE DATABASE spoon_db;
   
   # Create user (optional)
   CREATE USER spoon_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE spoon_db TO spoon_user;
   ```

3. **Set DATABASE_URL**
   ```env
   DATABASE_URL=postgresql://postgres:your_password@localhost:5432/spoon_db
   ```

### Cloud PostgreSQL Setup

#### Railway (Recommended)
1. Go to [railway.app](https://railway.app)
2. Create new project
3. Add PostgreSQL service
4. Copy the connection string to your `DATABASE_URL`

#### Supabase (Free Tier)
1. Go to [supabase.com](https://supabase.com)
2. Create new project
3. Go to Settings → Database
4. Copy the connection string

#### Neon (Free Tier)
1. Go to [neon.tech](https://neon.tech)
2. Create new project
3. Copy the connection string

## How to Get These Values

### Google OAuth Credentials
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
5. Set up OAuth consent screen
6. Create OAuth 2.0 Client ID

### Google Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy the key

### GitHub Personal Access Token
1. Go to [GitHub Settings](https://github.com/settings/tokens)
2. Click "Generate new token (classic)"
3. Select scopes: `repo`, `user`
4. Generate and copy the token

### JWT and Session Secrets
Generate strong random strings:
```bash
# For JWT_SECRET
openssl rand -base64 32

# For SESSION_SECRET
openssl rand -base64 32
```

## Production Environment Variables

For production deployment, you'll need to set these environment variables in your hosting platform:

### Railway (Backend)
- `DATABASE_URL` - Your PostgreSQL connection string
- `GOOGLE_CLIENT_ID` - Your Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` - Your Google OAuth client secret
- `GEMINI_API_KEY` - Your Gemini API key
- `GITHUB_TOKEN` - Your GitHub personal access token
- `JWT_SECRET` - Your JWT secret
- `SESSION_SECRET` - Your session secret
- `NODE_ENV` - Set to "production"
- `BACKEND_URL` - Your Railway app URL
- `FRONTEND_URL` - Your frontend URL
- `CORS_ORIGIN` - Your frontend URL

### Vercel (Frontend)
- `VITE_API_BASE_URL` - Your Railway backend URL
- `VITE_GOOGLE_CLIENT_ID` - Your Google OAuth client ID

## Migration from SQLite

If you're migrating from SQLite to PostgreSQL:

1. **Backup your data** (if needed)
2. **Install PostgreSQL** (see above)
3. **Update your environment variables**
4. **Run the application** - tables will be created automatically
5. **Migrate data** (if needed) using a script

The application will automatically create the necessary tables when it starts up.

