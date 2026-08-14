# Deployment Guide

## GitHub Setup

### Step 1: Create a GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the "+" icon in the top right corner
3. Select "New repository"
4. Name it: `employee-work-progress` (or any name you prefer)
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

### Step 2: Push to GitHub

After creating the repository, GitHub will show you commands. Use these commands in your terminal:

```bash
cd "F:\project\Employee Work Progress"
git remote add origin https://github.com/YOUR_USERNAME/employee-work-progress.git
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

## Vercel Deployment

### Option 1: Deploy via Vercel Dashboard (Recommended)

1. Go to [Vercel](https://vercel.com) and sign in with your GitHub account
2. Click "Add New Project"
3. Import your GitHub repository (`employee-work-progress`)
4. Vercel will automatically detect Vite configuration
5. Click "Deploy"
6. Your app will be live in minutes!

### Option 2: Deploy via Vercel CLI

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Deploy:
   ```bash
   cd "F:\project\Employee Work Progress"
   vercel
   ```

3. Follow the prompts to complete deployment

## Notes

- The project is already configured with `vercel.json` for optimal deployment
- Vercel will automatically build and deploy on every push to the main branch
- Your app will be accessible at a URL like: `https://your-project-name.vercel.app`

