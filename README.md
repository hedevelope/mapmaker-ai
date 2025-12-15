<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/temp/1

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the app:
   ```bash
   npm run dev
   ```

## Build for Production

To create a production-ready build:

1. Build the app:
   ```bash
   npm run build
   ```

2. The build output will be in the `dist` folder, which includes:
   - Optimized JavaScript bundles
   - All template images in `dist/assets/images/`
   - Production-ready HTML files

3. Preview the production build locally:
   ```bash
   npm run preview
   ```

4. Deploy the `dist` folder to your hosting provider (Vercel, Netlify, GitHub Pages, etc.)
