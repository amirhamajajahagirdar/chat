# AGENTS.md - Project Context for AI Agents

## Project Overview
**Chat Application Backend** - Production-ready authentication system with enterprise security.

## Tech Stack
| Layer | Technology |
|-------|------------|
| Runtime | Node.js 18+ (ES Modules) |
| Framework | Express 4.x |
| Database | MongoDB Atlas + Mongoose 9.x |
| Auth | JWT (jsonwebtoken 9.x) + bcryptjs 3.x |
| Security | helmet, cors, express-rate-limit, express-mongo-sanitize, xss-clean |
| Cookies | cookie-parser |

## Key Files & Responsibilities

### Entry Point
- **`backend/index.js`** - Express app, all security middleware, route mounting, error handling

### Database
- **`backend/db/dbconnect.js`** - MongoDB connection with pooling, DNS config
- **`backend/db/model/userModels.js`** - User schema (unique email/username, bcrypt password, gender enum)

### Auth Routes
- **`backend/rout/authUser.js`** - Router with `/register`, `/login`, `/logout`

### Auth Controllers
- **`backend/routController/userroutController.js`** - Business logic for register/login/logout

### Utilities
- **`backend/utils/jwtToken.js`** - `generateToken()`, `verifyToken()`, `setTokenCookie()`, `clearTokenCookie()`, `getTokenFromCookie()`

## API Contract

### Register
```http
POST /api/auth/register
Body: { fullname, email, username, password, gender: "Male"|"Female" }
Response: 201 { success, msg, user } + Set-Cookie: token (HttpOnly)
Errors: 400 (validation), 409 (exists), 500 (server)
```

### Login
```http
POST /api/auth/login
Body: { email|username, password }
Response: 200 { success, msg, user } + Set-Cookie: token (HttpOnly)
Errors: 400 (missing), 401 (invalid), 500 (server)
```

### Logout
```http
POST /api/auth/logout
Response: 200 { success, msg } + Clear-Cookie: token
```

## Security Implementation Details

### JWT Token
- Algorithm: HS256
- Payload: `{ userId, email }`
- Expiry: 7 days
- Secret: `process.env.JWT_SECRET` (64-char hex)

### Cookie Options
```javascript
{
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 604800000, // 7 days
  path: "/"
}
```

### Rate Limits
- Global: 100 req / 15 min
- Auth routes: 10 req / 15 min

### Input Sanitization
- `express-mongo-sanitize`: Removes `$`, `.` from keys
- `xss-clean`: Sanitizes HTML/JS in body/query/params

## Environment Variables
```env
PORT=5000
NODE_ENV=development|production
FRONTEND_URL=http://localhost:3000
MONGODB_URI=mongodb+srv://...
MONGODB_DATABASE=chatapp
JWT_SECRET=64_char_hex
```

## Common Tasks

### Add New Protected Route
```javascript
// In controller
import { getTokenFromCookie, verifyToken } from "../utils/jwtToken.js";

export const protectedRoute = async (req, res) => {
  const token = getTokenFromCookie(req);
  const decoded = verifyToken(token);
  if (!decoded) return res.status(401).json({ success: false, msg: "Unauthorized" });
  
  // decoded.userId available
  const user = await User.findById(decoded.userId);
  // ...
};
```

### Generate Secure JWT Secret
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Test Endpoints
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"fullname":"Test","email":"test@test.com","password":"test123","username":"testuser","gender":"Male"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'

# Logout
curl -X POST http://localhost:5000/api/auth/logout
```

## Known Issues / Gotchas

1. **Express 5 breaks sanitizers** - Using Express 4.22.x (stable)
2. **HTTP-only cookies invisible to JS** - Check via DevTools Application tab or Postman Cookies
3. **CORS credentials** - Requires `credentials: true` on both client and server
4. **Rate limit headers** - Check `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
5. **MongoDB unique indexes** - Email and username must be unique

## Project Structure for Navigation
```
chat/
├── AGENTS.md          # This file
├── HISTORY.md         # Commit history
├── README.md          # User-facing docs
├── .gitignore
├── .env               # Gitignored
├── package.json
├── package-lock.json
└── backend/
    ├── index.js
    ├── db/
    │   ├── dbconnect.js
    │   └── model/userModels.js
    ├── rout/
    │   └── authUser.js
    ├── routController/
    │   └── userroutController.js
    └── utils/
        └── jwtToken.js
```

## Next Development Priorities
1. Protected route middleware (`authMiddleware.js`)
2. Refresh token implementation
3. Email verification flow
4. Password reset functionality
5. WebSocket server for real-time chat
6. Message models & API
7. Frontend integration

## Testing Checklist
- [ ] Register with valid data → 201 + cookie
- [ ] Register duplicate email → 409
- [ ] Register duplicate username → 409
- [ ] Login with email → 200 + cookie
- [ ] Login with username → 200 + cookie
- [ ] Login wrong password → 401
- [ ] Login non-existent user → 401 (same message)
- [ ] Logout → 200 + cookie cleared
- [ ] Rate limit auth → 429 after 10 requests
- [ ] Rate limit global → 429 after 100 requests
- [ ] XSS payload in body → sanitized
- [ ] NoSQL injection in query → sanitized