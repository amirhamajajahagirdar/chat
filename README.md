# Chat Application - Backend

A production-ready authentication system for a chat application built with Node.js, Express, MongoDB, and JWT.

## 🚀 Features

### Authentication
- **User Registration** - Email, username, password, gender validation
- **User Login** - Supports both email OR username
- **User Logout** - Secure HTTP-only cookie clearing
- **JWT Tokens** - 7-day expiry, stored in secure HTTP-only cookies
- **Password Security** - bcrypt hashing (10 rounds)
- **Avatar Generation** - DiceBear API integration

### Security Stack
| Middleware | Purpose |
|------------|---------|
| `helmet` | Security headers (CSP, HSTS, XSS protection) |
| `cors` | Cross-origin resource sharing with credentials |
| `express-rate-limit` | Brute-force protection (global + auth-specific) |
| `express-mongo-sanitize` | NoSQL injection prevention |
| `xss-clean` | XSS payload sanitization |
| `cookie-parser` | HTTP-only cookie parsing |

### Architecture
```
backend/
├── index.js                 # Express app with security middleware
├── db/
│   ├── dbconnect.js         # MongoDB connection
│   └── model/
│       └── userModels.js    # User schema
├── rout/
│   └── authUser.js          # Auth routes (/register, /login, /logout)
├── routController/
│   └── userroutController.js # Auth controllers
└── utils/
    └── jwtToken.js          # JWT utilities & cookie management
```

## 📋 API Endpoints

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "fullname": "John Doe",
  "email": "john@example.com",
  "password": "securepass123",
  "username": "johndoe",
  "gender": "Male"
}
```

**Response:** `201 Created` + HTTP-only cookie `token`

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",    // OR "username": "johndoe"
  "password": "securepass123"
}
```

**Response:** `200 OK` + HTTP-only cookie `token`

### Logout
```http
POST /api/auth/logout
```

**Response:** `200 OK` + Cookie cleared

### Health Check
```http
GET /health
```

## 🔧 Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### Installation
```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Start development server
npm run dev
```

### Environment Variables
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# MongoDB
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/dbname
MONGODB_DATABASE=chatapp

# JWT (generate: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
JWT_SECRET=your_64_char_hex_secret_here
```

## 🛡️ Security Notes

- **Tokens in HTTP-only cookies** - Not accessible via JavaScript (XSS protection)
- **SameSite=Lax** - CSRF protection
- **Secure flag** - HTTPS only in production
- **Rate limiting** - 100 req/15min global, 10 req/15min auth
- **Input sanitization** - NoSQL injection & XSS prevention
- **Passwords never logged** - Only hashed values stored

## 🧪 Testing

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

## 📁 Project Structure

```
chat/
├── backend/                 # Express API
│   ├── index.js
│   ├── db/
│   ├── rout/
│   ├── routController/
│   └── utils/
├── frontend/                # React/Vue frontend (TODO)
├── .env                     # Environment config (gitignored)
├── .gitignore
├── package.json
├── README.md
├── HISTORY.md
└── AGENTS.md
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'feat: add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

ISC License - see LICENSE file for details.