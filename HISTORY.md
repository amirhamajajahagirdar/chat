# Project History

## Commit Log

### feat(auth): complete JWT auth with HTTP-only cookies & security middleware
**Date:** 2026-12-12  
**Author:** AI Assistant + User  
**Files Changed:** 7 files

#### Summary
Complete authentication system implementation with enterprise-grade security stack.

#### Features Implemented

**Authentication Flow**
- User registration with full validation (fullname, email, username, password, gender)
- Login supporting both email OR username (flexible UX)
- Logout with secure HTTP-only cookie clearing
- JWT token generation (7-day expiry) stored in secure cookies
- Password hashing via bcrypt (10 rounds)
- Avatar generation via DiceBear API (replaced unavailable iran.liara.run)

**Security Middleware Stack**
| Package | Version | Purpose |
|---------|---------|---------|
| `helmet` | ^9.0.0 | Security headers (CSP, HSTS, XSS protection, frame options) |
| `cors` | ^2.8.6 | CORS with credentials support for cookie-based auth |
| `express-rate-limit` | ^8.7.6 | Global (100 req/15min) + Auth-specific (10 req/15min) |
| `express-mongo-sanitize` | ^2.2.0 | NoSQL injection prevention via query sanitization |
| `xss-clean` | ^0.1.4 | XSS payload sanitization in req.body/req.query/req.params |
| `cookie-parser` | ^1.4.7 | HTTP-only cookie parsing |

**Architecture**
```
backend/
├── index.js                      # Express app with full security middleware
├── db/
│   ├── dbconnect.js              # MongoDB Atlas connection with pooling
│   └── model/userModels.js       # User schema (unique email/username, bcrypt)
├── rout/authUser.js              # Routes: POST /register, /login, /logout
├── routController/userroutController.js # Controllers with try-catch
└── utils/jwtToken.js             # JWT utilities: generateToken, verifyToken, cookie management
```

**JWT Cookie Security**
```javascript
{
  httpOnly: true,           // Prevents XSS - JS cannot access
  secure: process.env.NODE_ENV === "production", // HTTPS only in prod
  sameSite: "lax",          // CSRF protection
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: "/"
}
```

**API Endpoints Tested**
```
✅ POST /api/auth/register → 201 + Set-Cookie (HttpOnly)
✅ POST /api/auth/login    → 200 + Set-Cookie (HttpOnly)
✅ POST /api/auth/logout   → 200 + Clear-Cookie (Max-Age=0)
✅ GET  /health            → 200 { status: "OK" }
```

#### Technical Decisions

1. **Express 4.x over 5.x** - Express 5 (beta) breaks `express-mongo-sanitize` and `xss-clean` due to read-only `req.query`
2. **HTTP-only cookies over localStorage** - Prevents XSS token theft
3. **Email OR username login** - Better UX, single endpoint
4. **DiceBear over iran.liara.run** - Original avatar service was down (404)
5. **Rate limiting per endpoint** - Stricter limits on auth routes
6. **Modular structure** - Separation of concerns (routes, controllers, utils)

#### Environment Configuration
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
MONGODB_URI=mongodb+srv://...
MONGODB_DATABASE=chatapp
JWT_SECRET=64_char_hex_string
```

#### Files Added/Modified
- **New:** `backend/rout/authUser.js`
- **New:** `backend/routController/userroutController.js`
- **New:** `backend/utils/jwtToken.js`
- **Modified:** `backend/index.js` (complete rewrite with security stack)
- **Modified:** `package.json` (+6 security dependencies)
- **Modified:** `package-lock.json`
- **Added:** `.gitignore` (comprehensive)
- **Added:** `README.md`
- **Added:** `HISTORY.md`
- **Added:** `AGENTS.md`

---

### chore: initial project setup
**Date:** 2026-12-11  
**Files:** `package.json`, `backend/index.js`, `backend/db/`

Basic Express + Mongoose setup with MongoDB Atlas connection.

---

## Future Roadmap

- [ ] Refresh token rotation
- [ ] Email verification flow
- [ ] Password reset functionality
- [ ] OAuth providers (Google, GitHub)
- [ ] WebSocket integration for real-time chat
- [ ] Message models & controllers
- [ ] Frontend integration
- [ ] Docker configuration
- [ ] CI/CD pipeline
- [ ] API documentation (Swagger/OpenAPI)