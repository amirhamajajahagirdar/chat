import jwt from "jsonwebtoken";

export const generateToken = (userId, email) => {
    return jwt.sign(
        { userId, email },
        process.env.JWT_SECRET,
        { expiresIn: "30d" }
    );
};

export const verifyToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return null;
    }
};

// Cookie options for HTTP-only secure storage
export const cookieOptions = {
    httpOnly: true,           // Prevents XSS - JavaScript cannot access
    secure: process.env.NODE_ENV === "production", // HTTPS only in production
    sameSite: "strict",       // CSRF protection
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days in milliseconds
    path: "/"                 // Available on all routes
};

// Set token in HTTP-only cookie
export const setTokenCookie = (res, token) => {
    res.cookie("token", token, cookieOptions);
};

// Clear token cookie (for logout)
export const clearTokenCookie = (res) => {
    res.clearCookie("token", { ...cookieOptions, maxAge: 0 });
};

// Extract token from cookie
export const getTokenFromCookie = (req) => {
    return req.cookies?.token || null;
};