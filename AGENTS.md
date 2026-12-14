# AGENTS.md - Project Context for AI Agents

## Project Overview
**Full-Stack MERN Chat Application** - Real-time messaging with live online status, notifications, unread badges, and mobile-responsive UI. Based on 11-video tutorial series.

## Tech Stack
| Layer | Technology |
|-------|------------|
| Runtime | Node.js 18+ (ES Modules) |
| Backend Framework | Express 4.x |
| Database | MongoDB Atlas + Mongoose 9.x |
| Auth | JWT (jsonwebtoken 9.x) + bcryptjs 3.x |
| Security | helmet, cors, express-rate-limit, express-mongo-sanitize, xss-clean |
| Cookies | cookie-parser |
| Real-time | Socket.io |
| Frontend | React 18 + Vite + Tailwind CSS + DaisyUI |
| State Management | Zustand |
| HTTP Client | Axios |
| Routing | React Router DOM v6 |
| Notifications | React Toastify |
| Icons | React Icons |
| Deployment | Render.com (free tier) |

## Key Files & Responsibilities

### Backend - Entry Point
- **`backend/index.js`** - Express app, all security middleware, route mounting, error handling, Socket.io server integration

### Backend - Database
- **`backend/db/dbconnect.js`** - MongoDB connection with pooling, DNS config
- **`backend/db/model/userModels.js`** - User schema (fullname, unique username/email, gender enum, password, profilepic, timestamps)
- **`backend/db/model/messageModels.js`** - Message schema (senderId, receiverId, text, image, timestamps)
- **`backend/db/model/conversationModels.js`** - Conversation schema (participants[], messages[])

### Backend - Auth Routes & Controllers
- **`backend/rout/authUser.js`** - Router with `/register`, `/login`, `/logout`
- **`backend/routController/userroutController.js`** - Business logic for register/login/logout + avatar generation

### Backend - Message Routes & Controllers
- **`backend/rout/messageRoutes.js`** - Router with `/send/:id`, `/:id`
- **`backend/routController/messageController.js`** - Send/get messages with Promise.all optimization

### Backend - User Routes & Controllers
- **`backend/rout/userRoutes.js`** - Router with `/search`, `/currentchatters`
- **`backend/routController/userHandlerController.js`** - Case-insensitive search, recent chatters sorted by updatedAt

### Backend - Middleware
- **`backend/middleware/isLogin.js`** - JWT cookie verification, attaches `req.user`

### Backend - Utilities
- **`backend/utils/jwtToken.js`** - `generateToken()`, `verifyToken()`, `setTokenCookie()`, `clearTokenCookie()`, `getTokenFromCookie()`

### Backend - Socket
- **`backend/Socket/socket.js`** - Socket.io server, userSocketMap, online users tracking, real-time events

### Frontend - Entry & Config
- **`frontend/src/main.jsx`** - App entry, AuthContextProvider wrapper
- **`frontend/vite.config.js`** - Vite proxy config for `/api`
- **`frontend/tailwind.config.js`** - Tailwind + DaisyUI config

### Frontend - Context & State
- **`frontend/src/context/AuthContext.jsx`** - Global auth state (authUser, setAuthUser) from localStorage
- **`frontend/src/context/SocketContext.jsx`** - Socket.io client connection, event listeners
- **`frontend/src/Zustand/useConversation.js`** - Global chat state (selectedConversation, messages, setters)

### Frontend - Components
- **`frontend/src/components/Sidebar.jsx`** - Search, chatters list, online dots, +1 badge, logout with username confirmation
- **`frontend/src/components/MessageContainer.jsx`** - Welcome screen, chat header, chat bubbles, send form, smooth scroll
- **`frontend/src/components/VerifyUser.jsx`** - Protected route wrapper (redirects to /login if not authenticated)

### Frontend - Pages
- **`frontend/src/pages/Login.jsx`** - Login form, axios integration, toast notifications
- **`frontend/src/pages/Register.jsx`** - Register form, validation, gender selection, avatar preview
- **`frontend/src/pages/Home.jsx`** - Layout wrapper (Sidebar + MessageContainer), mobile toggle

## API Contract

### Auth Endpoints
```http
POST /api/auth/register
Body: { fullname, email, username, password, gender: "Male"|"Female" }
Response: 201 { success, msg, user } + Set-Cookie: token (HttpOnly, 30 days)

POST /api/auth/login
Body: { email|username, password }
Response: 200 { success, msg, user } + Set-Cookie: token (HttpOnly, 30 days)

POST /api/auth/logout
Response: 200 { success, msg } + Clear-Cookie: token
```

### Message Endpoints (Protected)
```http
POST /api/message/send/:receiverId
Body: { message }
Response: 201 { success, message } + real-time emit to receiver

GET /api/message/:receiverId
Response: 200 { success, messages } (populated)
```

### User Endpoints (Protected)
```http
GET /api/user/search?search=<query>
Response: 200 { success, users } (excludes self, hides password)

GET /api/user/currentchatters
Response: 200 { success, chatters } (sorted by updatedAt desc)
```

## Socket.io Events

### Client → Server
- `setup` - Send userId on connection
- `sendMessage` - `{ receiverId, message }` (handled via REST, but server emits)
- `disconnect` - Cleanup userSocketMap

### Server → Client
- `newMessage` - Emit to receiver's socketId when message sent
- `getOnlineUsers` - Broadcast array of online userIds on connect/disconnect

## Security Implementation Details

### JWT Token
- Algorithm: HS256
- Payload: `{ userId, email }`
- Expiry: 30 days (per tutorial)
- Secret: `process.env.JWT_SECRET` (64-char hex)

### Cookie Options
```javascript
{
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",  // Tutorial uses strict
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  path: "/"
}
```

### Rate Limits
- Global: 100 req / 15 min
- Auth routes: 10 req / 15 min

### Input Sanitization
- `express-mongo-sanitize`: Removes `$`, `.` from keys
- `xss-clean`: Sanitizes HTML/JS in body/query/params

### Avatar Generation
- Default: `https://avatar.iran.liara.run/public/boy?username={username}` (Male)
- Default: `https://avatar.iran.liara.run/public/girl?username={username}` (Female)

## Environment Variables
```env
PORT=3000
NODE_ENV=development|production
FRONTEND_URL=http://localhost:5173
MONGODB_URI=mongodb+srv://...
MONGODB_DATABASE=chatapp
JWT_SECRET=64_char_hex
```

## Project Structure for Navigation
```
chat/
├── AGENTS.md              # This file
├── HISTORY.md             # Commit history
├── README.md              # User-facing docs
├── TODO.md                # Development tracker
├── .gitignore
├── .env                   # Gitignored
├── package.json           # Root scripts (build, start, dev)
├── package-lock.json
├── backend/
│   ├── index.js
│   ├── package.json
│   ├── db/
│   │   ├── dbconnect.js
│   │   └── model/
│   │       ├── userModels.js
│   │       ├── messageModels.js
│   │       └── conversationModels.js
│   ├── middleware/
│   │   └── isLogin.js
│   ├── rout/
│   │   ├── authUser.js
│   │   ├── messageRoutes.js
│   │   └── userRoutes.js
│   ├── routController/
│   │   ├── userroutController.js
│   │   ├── messageController.js
│   │   └── userHandlerController.js
│   ├── utils/
│   │   └── jwtToken.js
│   └── Socket/
│       └── socket.js
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── index.html
    ├── public/
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── context/
        │   ├── AuthContext.jsx
        │   └── SocketContext.jsx
        ├── Zustand/
        │   └── useConversation.js
        ├── components/
        │   ├── Sidebar.jsx
        │   ├── MessageContainer.jsx
        │   └── VerifyUser.jsx
        └── pages/
            ├── Login.jsx
            ├── Register.jsx
            └── Home.jsx
```

## Development Phases (Video Series Mapping)

| Phase | Videos | Description | Status |
|-------|--------|-------------|--------|
| **1. Backend Foundation** | #1-2 | Server, MongoDB, User Schema | ✅ Done |
| **2. Auth System** | #3 | Register/Login/Logout, JWT cookies, bcrypt, avatars | ✅ Done |
| **3. Messaging Backend** | #4 | Message/Conversation schemas, isLogin middleware, send/get APIs | ⏳ Next |
| **4. User Search & Chatters** | #5 | Search API, recent chatters API | ⏳ Next |
| **5. Frontend Setup & Auth Pages** | #6 | React+Vite+Tailwind+DaisyUI, Login/Register pages, proxy | ⏳ Next |
| **6. Auth Context & Route Protection** | #7 | AuthContext, VerifyUser protected routes | ⏳ Next |
| **7. Home Layout & Sidebar** | #8 | Sidebar with search, chatters, online dots, secure logout | ⏳ Next |
| **8. Message Container & Zustand** | #9 | Chat UI, bubbles, send/fetch, smooth scroll, mobile toggle | ⏳ Next |
| **9. Real-time with Socket.io** | #10 | Live messages, online status, notification sound, +1 badge | ⏳ Next |
| **10. Production Deployment** | #11 | Render.com, static serving, env config, live testing | ⏳ Next |

## Common Tasks

### Add New Protected Route (Backend)
```javascript
import { getTokenFromCookie, verifyToken } from "../utils/jwtToken.js";
import User from "../db/model/userModels.js";

export const protectedRoute = async (req, res, next) => {
  const token = getTokenFromCookie(req);
  const decoded = verifyToken(token);
  if (!decoded) return res.status(401).json({ success: false, msg: "Unauthorized" });
  
  const user = await User.findById(decoded.userId).select("-password");
  if (!user) return res.status(401).json({ success: false, msg: "User not found" });
  
  req.user = user;
  next();
};
```

### Frontend API Call with Auth
```javascript
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const api = axios.create({ baseURL: "/api", withCredentials: true });

// In component:
const { authUser } = useAuth();
const res = await api.get("/user/currentchatters");
```

### Generate Secure JWT Secret
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Known Issues / Gotchas

1. **Express 5 breaks sanitizers** - Using Express 4.22.x (stable)
2. **HTTP-only cookies invisible to JS** - Check via DevTools Application tab or Postman Cookies
3. **CORS credentials** - Requires `credentials: true` on both client and server; `origin` must be exact (not `*`)
4. **Rate limit headers** - Check `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
5. **MongoDB unique indexes** - Email and username must be unique
6. **Vite Proxy** - Must configure `/api` proxy to backend port in `vite.config.js`
7. **Socket.io CORS** - Backend socket must allow frontend origin with credentials
8. **Production Build** - Root `package.json` needs `build` and `start` scripts; Express serves `frontend/dist`
9. **Case-sensitive imports** - Linux (Render) is case-sensitive; match exact file casing
10. **SameSite: strict** - May block cross-site cookie in some scenarios; use `lax` for dev if needed

## Testing Checklist

### Auth Endpoints
- [ ] Register with valid data → 201 + cookie + avatar assigned
- [ ] Register duplicate email → 409
- [ ] Register duplicate username → 409
- [ ] Login with email → 200 + cookie
- [ ] Login with username → 200 + cookie
- [ ] Login wrong password → 401
- [ ] Login non-existent user → 401 (same message)
- [ ] Logout → 200 + cookie cleared

### Message Endpoints
- [ ] Send message to user → 201 + message saved + real-time emit
- [ ] Get messages with user → 200 + populated messages
- [ ] Unauthorized access → 401

### User Endpoints
- [ ] Search users → 200 + filtered results (excludes self)
- [ ] Current chatters → 200 + sorted by latest conversation
- [ ] Empty states handled

### Real-time Features
- [ ] New message appears instantly without refresh
- [ ] Online green dot shows for connected users
- [ ] Notification sound plays on new message
- [ ] +1 badge appears on sidebar for unread messages
- [ ] Badge clears when conversation opened

### Frontend
- [ ] Login → redirects to Home, user in localStorage
- [ ] Register → validation works, avatar preview shown
- [ ] Protected route → redirects to /login if not authenticated
- [ ] Sidebar search → filters chatters in real-time
- [ ] Mobile toggle → sidebar hides/shows correctly
- [ ] Smooth scroll → new messages auto-scroll to bottom
- [ ] Logout → username prompt, clears localStorage, redirects

### Security & Rate Limiting
- [ ] Rate limit auth → 429 after 10 requests
- [ ] Rate limit global → 429 after 100 requests
- [ ] XSS payload in body → sanitized
- [ ] NoSQL injection in query → sanitized

## Next Development Priorities

### Immediate (Video #4 - Messaging Backend)
1. **Message & Conversation Models** - `messageModels.js`, `conversationModels.js`
2. **Auth Middleware** - `middleware/isLogin.js` (protect message/user routes)
3. **Message Controller** - `sendMessage`, `getMessages` with Promise.all
4. **Message Routes** - `POST /send/:id`, `GET /:id`

### Short-term (Videos #5-6)
5. **User Search & Chatters** - Search API, current chatters API
6. **Frontend Setup** - React+Vite+Tailwind+DaisyUI, proxy config
7. **Login/Register Pages** - Forms, validation, axios, toast, localStorage

### Medium-term (Videos #7-9)
8. **Auth Context & Protection** - Global state, VerifyUser wrapper
9. **Home Layout** - Sidebar component with all features
10. **Message Container** - Chat UI, Zustand state, send/fetch, smooth scroll

### Advanced (Video #10)
11. **Socket.io Backend** - Server setup, userSocketMap, event handlers
12. **Socket.io Frontend** - SocketContext, live events integration

### Final (Video #11)
13. **Production Config** - Root package.json scripts, static serving
14. **Render Deployment** - Build/start commands, env vars, live testing