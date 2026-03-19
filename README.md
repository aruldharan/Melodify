# 🎵 Melodify - Premium Tamil Music Experience (English UI)

Melodify is a premium, high-fidelity music streaming application designed for **Tamil music lovers** with a sleek **English interface**. It features a 100% Tamil-centric library (Anirudh, A.R. Rahman, Ilaiyaraaja) wrapped in a stunning modern **Glassmorphic** UI with advanced audio controls and PWA support.

![Melodify Hero](https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=1200&h=400&fit=crop)

## ✨ Features

- **Premium UI/UX**: Modern glassmorphic design with smooth Framer Motion animations.
- **Cloudinary Integration**: Your music is stored securely in the cloud via Cloudinary.
- **Advanced Player**: Crossfade, EQ, and high-fidelity audio processing.
- **PWA Ready**: Installable on mobile and desktop for offline listening.
- **Personalized Library**: Like songs, follow artists, and create custom playlists.
- **Smart Insights**: Track your listening habits with detailed statistics.

## 🛠️ Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Framer Motion, TanStack Query.
- **Backend**: Express (Node.js), TypeScript.
- **Database**: PostgreSQL (with SSL support for production).
- **Storage**: Cloudinary (Audio & Images).

---

## 🚀 Local Setup

### 1. Prerequisites
- Node.js (v18+)
- PostgreSQL installed or a cloud DB URL.
- Cloudinary Account.

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in the `backend/` directory:
```env
PORT=5000
DATABASE_URL=your_postgresql_url
JWT_SECRET=your_secret_key
FRONTEND_URL=http://localhost:8080
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```
Run the backend:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```
Create a `.env` file in the `frontend/` directory:
```env
VITE_API_URL=http://localhost:5000
```
Run the frontend:
```bash
npm run dev
```

---

## 🌐 Deployment Instructions

### Backend (e.g., Render / Railway)
1. **Repository**: Push the code to GitHub.
2. **Build Settings**:
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start` (Make sure `PORT` env var is used).
3. **Environment**: Add all variables from the `backend/.env` list to your host's dashboard.

### Frontend (e.g., Vercel / Netlify)
1. **Repository**: Point your host to the `frontend/` directory.
2. **Build Settings**:
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. **Environment**: Set `VITE_API_URL` to your *deployed backend URL*.

---

## 📝 License

This project is open-source and free to use. Developed with passion for the music community.

---
*Note: This project was migrated from a legacy environment to a standalone, production-ready architecture.*
