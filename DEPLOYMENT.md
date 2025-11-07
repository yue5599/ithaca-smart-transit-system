# Website Deployment Guide

This guide will help you deploy the Ithaca Transit website to a public platform.

## Option 1: GitHub Pages (Recommended - Free)

### Steps:
1. Create a GitHub account at https://github.com (if you don't have one)
2. Create a new repository on GitHub
3. Upload all files to the repository
4. Go to Settings > Pages
5. Select main branch as source
6. Your site will be available at: `https://yourusername.github.io/repository-name`

## Option 2: Netlify Drop (Easiest - No Account Needed)

1. Go to https://app.netlify.com/drop
2. Drag and drop the entire `ithaca-transit-project` folder
3. Get instant public URL!

## Option 3: Vercel (Free)

1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the project directory
3. Follow the prompts

## Option 4: Python Simple Server (Local Network Only)

```bash
cd ithaca-transit-project
python3 -m http.server 8000
```
Then access via: `http://localhost:8000`


