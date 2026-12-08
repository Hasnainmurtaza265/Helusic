# Helusic

React + Vite music player using the JioSaavn-compatible Sumit API endpoint.

## Setup

```bash
npm install
npm run dev
```

## Project structure

- `src/components/` — reusable UI components, each with its own folder and stylesheet
- `src/hooks/useMusicPlayer.js` — audio playback state and controls
- `src/services/musicApi.js` — search, song metadata and audio URL helpers
- `src/utils/storage.js` — localStorage helpers for favorites, recent tracks and download history

## Features

- Search songs and play audio
- Responsive desktop, tablet and mobile layout with a mobile navigation drawer
- Playback controls, seek bar and volume
- Favorites and recently played lists (stored in localStorage)
- Download quality selector (96/160/320 kbps) using the audio URLs returned by the API
- Download history list (metadata saved in localStorage; the actual audio file is saved by the browser)

Audio download availability depends on the CDN response, browser behavior, and the rights/terms applicable to each recording. The app does not bypass DRM or access controls.


## Backend integration notes
Create a frontend `.env` file containing `VITE_API_URL=http://localhost:4000/api`. This frontend calls `POST /auth/register`, `POST /auth/login`, `GET /ads`, `GET /plans`, and optional `GET /memberships/me` on the backend. Public ad placements are top/header, middle/content, and bottom/footer; when an active ad is absent, the site displays a ‘♫ Space for Ad’ placeholder. Membership plans are fetched from the backend and are not hardcoded. Payment or membership purchase activation is not implemented.
