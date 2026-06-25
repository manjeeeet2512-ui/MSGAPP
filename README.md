# ConnectX – Real-Time Communication Platform

> A production-ready full-stack chat application with real-time messaging, group chats, audio/video calling, file sharing, and Gmail OAuth authentication.

---

## ✨ Features

| Feature | Status |
|---|---|
| Google OAuth (Gmail login) | ✅ |
| Real-time 1:1 messaging | ✅ |
| Group chats | ✅ |
| Typing indicators | ✅ |
| Message delivery/seen receipts | ✅ |
| File & image sharing (up to 20MB) | ✅ |
| Emoji picker | ✅ |
| Voice calling (WebRTC) | ✅ |
| Video calling (WebRTC) | ✅ |
| Online/offline presence | ✅ |
| Infinite scroll (message history) | ✅ |
| Dark/Light theme | ✅ |
| Responsive (mobile/tablet/desktop) | ✅ |
| JWT authentication | ✅ |
| Rate limiting & security headers | ✅ |

---

## 🛠 Tech Stack

**Frontend:** React 18, React Router v6, Context API, Socket.io-client, Framer Motion, date-fns, emoji-picker-react, @react-oauth/google

**Backend:** Node.js, Express.js, Socket.io, JWT, Google Auth Library, Mongoose, Multer, Helmet, express-rate-limit

**Database:** MongoDB (Atlas for production)

**Deployment:** Vercel (frontend), Render/Railway (backend), MongoDB Atlas (database)

---

## 📁 Project Structure

```
connectx/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Chat.js
│   │   ├── Message.js
│   │   └── Group.js
│   ├── routes/
│   │   ├── auth.js          # Google OAuth + JWT
│   │   ├── users.js         # User search & profile
│   │   ├── chats.js         # 1:1 chat management
│   │   ├── messages.js      # Message CRUD
│   │   ├── groups.js        # Group management
│   │   └── upload.js        # File uploads
│   ├── middleware/
│   │   └── auth.js          # JWT protection
│   ├── socket/
│   │   └── socketHandler.js # All Socket.io events
│   ├── server.js
│   └── .env.example
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   ├── chat/
        │   │   ├── Sidebar.jsx
        │   │   ├── ChatList.jsx
        │   │   ├── ChatWindow.jsx
        │   │   ├── ChatHeader.jsx
        │   │   ├── MessageBubble.jsx
        │   │   ├── MessageInput.jsx
        │   │   ├── UserSearch.jsx
        │   │   ├── ProfileModal.jsx
        │   │   └── SettingsModal.jsx
        │   ├── group/
        │   │   └── GroupModal.jsx
        │   └── call/
        │       └── CallScreen.jsx
        ├── context/
        │   ├── AuthContext.jsx
        │   ├── ChatContext.jsx
        │   └── CallContext.jsx
        ├── pages/
        │   ├── LoginPage.jsx
        │   └── ChatPage.jsx
        ├── utils/
        │   ├── api.js         # Axios instance
        │   └── socket.js      # Socket.io client
        ├── styles/
        │   └── globals.css    # Full design system
        ├── App.jsx
        └── index.js
```

---

## 🚀 Local Development Setup

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Google Cloud Console project

### 1. Google OAuth Setup

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable **Google+ API** and **Google Identity Services**
4. Navigate to **Credentials → Create Credentials → OAuth 2.0 Client ID**
5. Application type: **Web application**
6. Add authorized origins:
   - `http://localhost:3000` (dev)
   - `https://your-domain.vercel.app` (prod)
7. Copy the **Client ID** (you don't need client secret for this approach)

### 2. Backend Setup

```bash
cd connectx/backend

# Install dependencies
npm install

# Create .env from example
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/connectx
JWT_SECRET=your-super-secret-key-min-32-chars
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
CLIENT_URL=http://localhost:3000
SERVER_URL=http://localhost:5000
NODE_ENV=development
```

```bash
# Start backend (with auto-reload)
npm run dev
```

Backend runs at: `http://localhost:5000`

### 3. Frontend Setup

```bash
cd connectx/frontend

# Install dependencies
npm install

# Create .env
cp .env.example .env
```

Edit `.env`:
```env
REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

```bash
# Start frontend
npm start
```

Frontend runs at: `http://localhost:3000`

---

## 🌐 Production Deployment

### MongoDB Atlas
1. Create account at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a free M0 cluster
3. Add database user and IP whitelist (0.0.0.0/0 for Render)
4. Copy connection string → `MONGODB_URI`

### Backend → Render

1. Push backend code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect GitHub repo → select `backend` folder
4. Settings:
   - **Build command:** `npm install`
   - **Start command:** `npm start`
   - **Environment:** Node
5. Add all environment variables from `.env.example`
6. Set `CLIENT_URL` to your Vercel URL
7. Set `SERVER_URL` to your Render URL
8. Deploy → copy the Render URL

### Frontend → Vercel

1. Push frontend code to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project
3. Import GitHub repo → select `frontend` folder
4. Framework preset: **Create React App**
5. Add environment variables:
   - `REACT_APP_GOOGLE_CLIENT_ID`
   - `REACT_APP_API_URL` = `https://your-render-url.onrender.com/api`
   - `REACT_APP_SOCKET_URL` = `https://your-render-url.onrender.com`
6. Deploy

### Update Google OAuth
Add your Vercel URL to **Authorized JavaScript origins** in Google Console.

---

## 🔌 Socket.io Events Reference

| Event | Direction | Description |
|---|---|---|
| `join:chat` | Client→Server | Join a chat room |
| `message:send` | Client→Server | Send a message |
| `message:receive` | Server→Client | Receive a message |
| `typing:start` | Client→Server | Start typing |
| `typing:stop` | Client→Server | Stop typing |
| `call:initiate` | Client→Server | Start a call |
| `call:incoming` | Server→Client | Notify of incoming call |
| `call:accept` | Client→Server | Accept call |
| `call:ice-candidate` | Bidirectional | WebRTC ICE exchange |
| `user:online` | Server→Client | User came online |
| `user:offline` | Server→Client | User went offline |

---

## 🔐 Security Features

- **JWT Authentication** with 30-day expiry
- **Google OAuth** token verification server-side
- **Helmet.js** security headers
- **CORS** restricted to frontend origin
- **Rate limiting** (100 req/15min per IP)
- **File validation** (type + size)
- **XSS protection** via input sanitization
- **MongoDB injection** prevention via Mongoose

---

## 📱 Supported Media Types

| Type | Extensions | Max Size |
|---|---|---|
| Images | jpg, jpeg, png, gif, webp | 20 MB |
| Documents | pdf, doc, docx, txt | 20 MB |
| Audio | mp3, wav, ogg | 20 MB |
| Video | mp4 | 20 MB |

---

## 🧩 Extending ConnectX

### Add TURN server (for NAT traversal in production)
In `CallContext.jsx`, update `ICE_SERVERS`:
```javascript
const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    {
      urls: 'turn:your-turn-server.com:3478',
      username: 'username',
      credential: 'password',
    },
  ],
};
```

Free TURN: [Metered.ca](https://www.metered.ca/tools/openrelay/)

### Add push notifications
Use the [Web Push API](https://developer.mozilla.org/en-US/docs/Web/API/Push_API) with a service worker.

### Add message reactions
Extend the `Message` model with a `reactions` array and add a Socket.io event for reactions.

---

## 📄 License

MIT — feel free to use, modify, and distribute.
