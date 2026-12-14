import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import mongoSanitize from "express-mongo-sanitize";
import xss from "xss-clean";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, '../.env');

console.log("Looking for .env at:", envPath);
console.log("File exists:", fs.existsSync(envPath));

// Load env FIRST with explicit path - MUST be before any imports that use process.env
const result = dotenv.config({ path: envPath });
console.log("Dotenv result:", result);

const app = express();

// ========== SECURITY MIDDLEWARE ==========

// 1. Helmet - Security headers
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false // Disable if using inline scripts/styles
}));

// 2. CORS - Configure for your frontend
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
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

// Dynamic imports AFTER dotenv.config() so process.env is available
const { default: dbconnect } = await import('./db/dbconnect.js');
const { default: authRouter } = await import('./rout/authUser.js');
const { default: messageRouter } = await import('./rout/messageRout.js');
const { default: userRouter } = await import('./rout/userRoutes.js');

// ========== ROUTES ==========

// Apply stricter rate limiting to auth routes
app.use('/api/auth', authLimiter, authRouter);

// Apply message routes
app.use('/api/message', messageRouter);

// Apply user routes
app.use('/api/user', userRouter);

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

const port = process.env.PORT || 3000;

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

// Start server
startServer();