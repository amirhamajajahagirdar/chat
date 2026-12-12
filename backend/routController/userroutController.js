import bcrypt from "bcryptjs";
import User from "../db/model/userModels.js";
import { generateToken, setTokenCookie, clearTokenCookie } from "../utils/jwtToken.js";

export const userRegister = async (req, res) => {
    try {
        const { fullname, email, password, gender, username, profilePicture } = req.body;

        // Validation
        if (!fullname || !email || !password || !gender || !username) {
            return res.status(400).json({ 
                success: false, 
                msg: "All fields are required" 
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ 
            $or: [{ email }, { userName: username }] 
        });
        if (existingUser) {
            return res.status(409).json({ 
                success: false, 
                msg: "User already exists with this email or username" 
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Generate avatar using DiceBear (working alternative to iran.liara.run)
        const avatarSeed = username.toLowerCase().replace(/\s+/g, '');
        const boyProfilePic = `https://api.dicebear.com/7.x/adventurer/svg?seed=${avatarSeed}&hairLength=short`;
        const girlProfilePic = `https://api.dicebear.com/7.x/adventurer/svg?seed=${avatarSeed}&hairLength=long`;
        const profilePic = gender === "Male" ? boyProfilePic : girlProfilePic;

        // Create user
        const newUser = await User.create({
            fullName: fullname,
            userName: username,
            email,
            password: hashedPassword,
            gender,
            profilePicture: profilePicture || profilePic
        });

        // Generate JWT token
        const token = generateToken(newUser._id, newUser.email);

        // Set HTTP-only cookie
        setTokenCookie(res, token);

        // Send response (exclude password & token from body)
        return res.status(201).json({
            success: true,
            msg: "User registered successfully",
            user: {
                id: newUser._id,
                fullName: newUser.fullName,
                userName: newUser.userName,
                email: newUser.email,
                gender: newUser.gender,
                profilePicture: newUser.profilePicture
            }
        });
    } catch (error) {
        console.error("Registration error:", error);
        return res.status(500).json({ 
            success: false, 
            msg: "Server error during registration" 
        });
    }
};

export const userLogin = async (req, res) => {
    try {
        const { email, username, password } = req.body;

        // Accept either email OR username
        const loginField = email || username;
        if (!loginField || !password) {
            return res.status(400).json({ 
                success: false, 
                msg: "Email/username and password are required" 
            });
        }

        // Find by email OR username
        const user = await User.findOne({ 
            $or: [{ email: loginField }, { userName: loginField }] 
        });
        if (!user) {
            return res.status(401).json({ 
                success: false, 
                msg: "Invalid credentials" 
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ 
                success: false, 
                msg: "Invalid credentials" 
            });
        }

        const token = generateToken(user._id, user.email);

        // Set HTTP-only cookie
        setTokenCookie(res, token);

        // Send response (exclude password & token from body)
        return res.status(200).json({
            success: true,
            msg: "Login successful",
            user: {
                id: user._id,
                fullName: user.fullName,
                userName: user.userName,
                email: user.email,
                gender: user.gender,
                profilePicture: user.profilePicture
            }
        });
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({ 
            success: false, 
            msg: "Server error during login" 
        });
    }
};

export const userLogout = async (req, res) => {
    try {
        clearTokenCookie(res);
        return res.status(200).json({
            success: true,
            msg: "Logged out successfully"
        });
    } catch (error) {
        console.error("Logout error:", error);
        return res.status(500).json({ 
            success: false, 
            msg: "Server error during logout" 
        });
    }
};