# 📖 Smart Study Planner

An AI-powered full-stack study planner for students — built with React, Node.js, Express, and MongoDB.

---

## ✅ What's Inside

| Feature | Status |
|---|---|
| Auth (Register/Login/Forgot Password) | ✅ |
| Syllabus PDF Upload & Auto-parse | ✅ |
| Subject & Topic Management | ✅ |
| Smart Study Plan Generator | ✅ |
| Topic Priority (High/Medium/Low) | ✅ |
| Spaced Repetition Revision System | ✅ |
| Progress Tracker + Charts | ✅ |
| AI Assistant (Chat, Viva Q, Summarize) | ✅ |
| Exam Countdown | ✅ |
| Calendar View | ✅ |
| Dark Mode | ✅ |
| Responsive Mobile Design | ✅ |

---

## 🚀 Setup in VS Code (10 minutes)

### Prerequisites — install these first

1. **Node.js** (v18+) → https://nodejs.org
2. **MongoDB** (local) → https://www.mongodb.com/try/download/community
   - OR use **MongoDB Atlas** (free cloud) → https://cloud.mongodb.com
3. **VS Code** → https://code.visualstudio.com
4. **Git** → https://git-scm.com (optional)

---

### Step 1 — Open project in VS Code

```
File → Open Folder → select the smart-study-planner folder
```

---

### Step 2 — Setup Backend

Open a **Terminal** in VS Code (`Ctrl+`` ` `` `) and run:

```bash
cd backend
npm install
cp .env.example .env
```

Now open `backend/.env` and fill in your values:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/smart-study-planner
JWT_SECRET=make_this_a_long_random_string_123456
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
OPENAI_API_KEY=your_openai_key_here   ← optional, works without it
NODE_ENV=development
```

Start the backend:
```bash
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server running on port 5000
```

---

### Step 3 — Setup Frontend

Open a **second terminal** in VS Code and run:

```bash
cd frontend
npm install
cp .env.example .env
```

The frontend `.env` is pre-configured. Start it:

```bash
npm start
```

Browser opens at **http://localhost:3000** automatically.

---

### Step 4 — Create your account

1. Go to http://localhost:3000
2. Click **Create Account**
3. Register with your name, email, password
4. Start adding subjects and generating study plans!

---

## 🤖 AI Features (Optional)

The app works fully **without an OpenAI key** — you get demo responses.

To enable real AI:
1. Get a key at https://platform.openai.com/api-keys
2. Add it to `backend/.env`:
   ```
   OPENAI_API_KEY=sk-...your-key-here...
   ```
3. Restart the backend

---

## 🌐 MongoDB Atlas (Cloud DB — No local install needed)

If you don't want to install MongoDB locally:

1. Go to https://cloud.mongodb.com → Create free account
2. Create a **free cluster** (M0)
3. Go to **Database Access** → Add a user
4. Go to **Network Access** → Allow access from anywhere (0.0.0.0/0)
5. Go to **Connect** → Get your connection string
6. Paste it in `backend/.env`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/smart-study-planner
   ```

---

## 📁 Project Structure

```
smart-study-planner/
├── backend/
│   ├── models/          # MongoDB schemas
│   │   ├── Student.js
│   │   ├── Subject.js
│   │   ├── StudyPlan.js
│   │   ├── Revision.js
│   │   └── Exam.js
│   ├── routes/          # Express API routes
│   │   ├── auth.js
│   │   ├── subjects.js
│   │   ├── plans.js
│   │   ├── topics.js
│   │   ├── revision.js
│   │   ├── progress.js
│   │   ├── ai.js
│   │   ├── syllabus.js
│   │   └── exams.js
│   ├── middleware/
│   │   └── auth.js      # JWT middleware
│   ├── server.js        # Main entry point
│   └── .env             # Your config (never commit this)
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── pages/       # All page components
        ├── components/  # Layout, sidebar
        ├── context/     # Auth context
        ├── utils/       # API calls
        └── styles/      # Global CSS
```

---

## 🔧 Common Issues

**Port already in use:**
```bash
# Kill process on port 5000
npx kill-port 5000
```

**MongoDB not connecting:**
- Make sure MongoDB is running: `mongod` in terminal
- Or use MongoDB Atlas connection string

**npm install fails:**
```bash
npm install --legacy-peer-deps
```

**React app shows blank page:**
- Check backend is running on port 5000
- Check browser console for errors

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6 |
| Styling | Custom CSS with CSS Variables |
| Charts | Chart.js + react-chartjs-2 |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) |
| AI | OpenAI GPT-3.5 |
| PDF Parse | pdf-parse |
| Notifications | react-hot-toast |

---

## 🚢 Running Both Servers

You need **2 terminals** open at the same time:

| Terminal 1 | Terminal 2 |
|---|---|
| `cd backend && npm run dev` | `cd frontend && npm start` |
| Runs on port 5000 | Runs on port 3000 |

---

Made with ❤️ — Happy studying! 📚
