import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import mongoSanitize from "express-mongo-sanitize";
import xss from "xss-clean";
import dbconnect from './db/dbconnect.js';
import authRouter from './rout/authUser.js';

const app = express();

dotenv.config();

// ========== SECURITY MIDDLEWARE ==========

// 1. Helmet - Security headers
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false // Disable if using inline scripts/styles
}));

// 2. CORS - Configure for your frontend
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true, // Allow cookies
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// 3. Rate Limiting - Prevent brute force
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per window
    message: { success: false, msg: "Too many requests, please try again later" },
    standardHeaders: true,
    legacyHeaders: false
});
app.use(limiter);

// Stricter rate limit for auth routes
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 auth requests per window
    message: { success: false, msg: "Too many login attempts, please try again later" }
});

// 4. Body parser
app.use(express.json({ limit: "10kb" })); // Limit body size
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// 5. Cookie parser
app.use(cookieParser());

// 6. Data sanitization against NoSQL injection
app.use(mongoSanitize());

// 7. Data sanitization against XSS
app.use(xss());

// ========== ROUTES ==========

// Apply stricter rate limiting to auth routes
app.use('/api/auth', authLimiter, authRouter);

app.get("/", (req, res) => {
    res.json({ 
        success: true, 
        msg: "Server is working",
        timestamp: new Date().toISOString()
    });
});

// Health check endpoint
app.get("/health", (req, res) => {
    res.json({ status: "OK", uptime: process.uptime() });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ success: false, msg: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error("Error:", err);
    res.status(err.statusCode || 500).json({
        success: false,
        msg: process.env.NODE_ENV === "production" 
            ? "Internal server error" 
            : err.message
    });
});

const port = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await dbconnect();
        app.listen(port, () => {
            console.log(`Server running on port ${port} in ${process.env.NODE_ENV || "development"} mode`);
        });
    } catch (error) {
        console.error("MongoDB connection failed; server was not started:", error.message);
        process.exitCode = 1;
    }
};

startServer();