# CodeZeb — Developer Portfolio

> **Tagline:** Engineering Smart Web & Intelligent AI-Powered Innovations  
> **Developer:** Rahul Kumar — Full Stack Developer & AI Enthusiast

A responsive developer portfolio and Cognifyz Technologies internship showcase built with **HTML**, **CSS**, **JavaScript**, **Node.js**, and **Express.js**.

## Project Structure

```text
CodeZeb/
├── data/
│   └── portfolio.json   # Central config for Cognifyz tasks & social placeholders
├── public/
│   ├── css/
│   │   └── styles.css   # Dark theme, gradients, glassmorphism & responsive layout
│   ├── js/
│   │   └── main.js      # Dynamic rendering, animations, navigation & contact form
│   ├── favicon.svg      # CodeZeb vector icon
│   └── index.html       # Semantic portfolio layout
├── .env.example
├── .gitignore
├── package.json
└── server.js            # Express server, static hosting & API endpoints
```

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the server:
   ```bash
   npm start
   ```
3. Open `http://localhost:3000` in your browser.

## Updating Portfolio Links & Demos

All 5 Cognifyz Technologies internship tasks and your GitHub profile/repository links are configured in `data/portfolio.json`.
- To add a deployed demo URL for any task, fill in its `liveDemoUrl` with a public `https://` URL (the "Not Deployed Yet" status will automatically upgrade to a **Live Demo ↗** button opening in a new tab; `localhost` URLs are ignored for public demo links).
- To add your LinkedIn profile, set `socialLinks.linkedin.url` in `data/portfolio.json`.

## Deployment

- Set `PORT` and `NODE_ENV=production` in your hosting environment (Render, Railway, Fly.io, VPS, etc.).
- Start command: `npm start`
- Health check endpoint: `GET /api/health`
