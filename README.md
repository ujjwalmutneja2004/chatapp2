# Buzz-Talk — Real-Time Messaging & Collaboration Platform

**Buzz-Talk** is a full-stack real-time messaging application built with the **MERN stack**, **Socket.IO**, **Cloudinary**, and a **Flask** assistant microservice. It is designed for instant 1-on-1 and group collaboration, role-based group administration, rich media/document sharing, and zero-friction demo onboarding.

---

## Key Features

### 1. Real-Time Messaging & Presence
- **1-on-1 & Group Chats:** Instant bidirectional messaging powered by **Socket.IO** rooms.
- **Live Typing Indicators:** Debounced typing/stop-typing events with animated feedback.
- **Real-Time Sidebar & Notifications:** Incoming and outgoing messages immediately update the chat list's latest message preview and unread notification bell across both direct and group conversations.
- **Live Group Membership Sync:** Adding or removing members or updating group roles broadcasts `"group updated"` events in real time without requiring a page refresh.

### 2. Role-Based Group Governance (Owner & Admins)
- **Owner Role:** The group creator is designated as the **Owner** (`groupAdmin`) and cannot be removed by other members.
- **Multi-Admin Support:** The Owner can promote any group member to **Admin** (`groupAdmins`) directly from the group settings modal.
- **Permission Enforcement:** Both the **Owner** and **Admins** can add or remove regular members (enforced on both the UI and Express API), while standard members can view participants and leave the group.

### 3. Rich Media, Documents & Emoji Support
- **Emoji Picker:** Integrated searchable emoji picker (`emoji-picker-react`) inside the message bar.
- **Image & Document Sharing:** Upload and share images (`PNG`, `JPG`, etc.) and documents (`PDF`, `DOC/DOCX`, `TXT`, `ZIP`) via **Cloudinary**, with inline image previews, full-size viewing, and direct file download links.

### 4. Authentication, Session Management & Demo Guest Mode
- **JWT + Bcrypt Security:** Passwords hashed with `bcryptjs` and routes protected by Bearer JWT verification (`authMiddleware`).
- **Session Switch UX:** Returning users on the login route see a **"Welcome back"** card with **Continue to Chats** or **Switch Account** options.
- **Self-Cleaning Guest Mode:** One-click **Guest Login** (`POST /api/user/guest`) creates an isolated, tab-scoped (`sessionStorage`) demo account with a **5-minute MongoDB TTL (`expiresAt`)**—automatically cleaned up by MongoDB with zero server cron overhead.
- **Graceful Deleted-User Handling:** Expired/deleted accounts trigger a clear `"Your account is deleted"` notice and auto-redirect; remaining members see `"Deleted User"` on historical messages and a one-click delete button to remove dead 1-on-1 threads.

### 5. Integrated Chatbot Assistant & Responsive UI
- **Flask Assistant (`backend/app.py`):** Built-in Q&A assistant drawer accessible from the bottom-left floating button on desktop and the top navigation bar on mobile.
- **Responsive Viewport Lock:** Fixed `100dvh` layout with independent scrollable chat and message panels for desktop, tablet, and mobile browsers.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Chakra UI, Tailwind CSS, Axios, Socket.IO Client, `emoji-picker-react` |
| **Backend (Core API & WS)** | Node.js, Express.js, Socket.IO, Mongoose, JWT, `bcryptjs` |
| **Backend (Assistant)** | Python 3, Flask, Flask-CORS |
| **Database & Storage** | MongoDB Atlas (with TTL indexing), Cloudinary |
| **Deployment** | Vercel (Frontend), Render (Node.js & Flask Backends) |

---

## Project Structure

```text
├── backend/
│   ├── config/          # MongoDB connection & JWT token generator
│   ├── controllers/     # User, Chat, and Message business logic
│   ├── middlewares/     # Auth (protect) & error handling middleware
│   ├── models/          # Mongoose schemas (User, Chat, Message)
│   ├── routes/          # Express API routes (/api/user, /api/chat, /api/message)
│   ├── app.py           # Flask chatbot microservice
│   └── server.js        # Express + Socket.IO server entry point
└── frontend2/
    ├── public/          # HTML template, manifest, and Buzz-Talk branding assets
    └── src/
        ├── components/  # Auth, ChatBox, MyChats, ScrollableChat, SideDrawer, Modals, Bot
        ├── config/      # Chat logic helpers & auth storage (localStorage / sessionStorage)
        ├── Context/     # React Context (ChatProvider)
        └── pages/       # Homepage (Login/Signup) & Chatpage
```

---

## Local Setup

### 1. Prerequisites
- **Node.js** (v18+ recommended) & **npm**
- **Python 3** with `flask` and `flask-cors` (`pip install flask flask-cors`)
- **MongoDB Atlas** connection string

### 2. Environment Variables

Create `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/BUZZTALK?retryWrites=true&w=majority
JWT_SECRET=<your_jwt_secret>
```

Create `frontend2/.env`:
```env
REACT_APP_BASE_URL=http://localhost:5000
REACT_APP_FLASK_BASE_URL=http://localhost:5001
```

### 3. Install & Run

**Backend (Node API on `:5000` + Flask Bot on `:5001`):**
```powershell
cd backend
npm install
pip install flask flask-cors
npm start
```

**Frontend (React on `:3000`):**
```powershell
cd frontend2
npm install
npm start
```

Open `http://localhost:3000` in your browser.

---

## Key API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/user` | Register a new user |
| `POST` | `/api/user/login` | Authenticate user & return JWT |
| `POST` | `/api/user/guest` | Create an auto-expiring (5m TTL) guest session |
| `GET` | `/api/user?search=` | Search users (protected) |
| `GET` / `POST` | `/api/chat` | Fetch user chats or access/create 1-on-1 chat |
| `DELETE` | `/api/chat/:chatId` | Delete a chat and its messages |
| `POST` | `/api/chat/group` | Create a new group chat (creator becomes Owner) |
| `PUT` | `/api/chat/rename` | Rename a group chat |
| `PUT` | `/api/chat/groupadd` | Add member to group (Owner/Admin only) |
| `PUT` | `/api/chat/groupremove` | Remove member (Owner/Admin) or leave group |
| `PUT` | `/api/chat/groupadmin` | Promote a member to Admin (Owner only) |
| `GET` / `POST` | `/api/message` | Fetch chat messages or send text/emoji/file message |
