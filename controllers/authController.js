const bcrypt = require("bcryptjs");
const User = require("../models/User");
const AuthSession = require("../models/AuthSession");
const generateToken = require("../utils/generateToken");
const generateSessionId = require("../utils/generateSessionId");
const safeText = require("../utils/safeText");

const getExpiryDate = () => {
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 1);
    return expiry;
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRegex = /^(?=.{3,20}$)[a-zA-Z0-9_]+$/;
const passwordRegex =
    /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=<>?/{}~[\]\\|:;"',.]).{8,}$/;

const signup = async (req, res) => {
    try {
        const username = safeText(req.body.username);
        const email = safeText(req.body.email).toLowerCase();
        const password = safeText(req.body.password);

        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Username, email, and password are required"
            });
        }

        if (!usernameRegex.test(username)) {
            return res.status(400).json({
                success: false,
                message:
                    "Username must be 3 to 20 characters and contain only letters, numbers, or underscores"
            });
        }

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address"
            });
        }

        if (!passwordRegex.test(password)) {
            return res.status(400).json({
                success: false,
                message:
                    "Password must be at least 8 characters long and include 1 uppercase letter, 1 number, and 1 special character"
            });
        }

        const existingUser = await User.findOne({
            $or: [{ username }, { email }]
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Username or email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            username,
            email,
            password: hashedPassword
        });

        const token = generateToken(user);
        const sessionId = generateSessionId();

        await AuthSession.create({
            userId: user._id,
            token,
            sessionId,
            isActive: true,
            expiresAt: getExpiryDate()
        });

        return res.status(201).json({
            success: true,
            message: "Signup successful",
            token,
            sessionId,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        console.error("Signup error:", error);
        return res.status(500).json({
            success: false,
            message: "Signup failed"
        });
    }
};

const login = async (req, res) => {
    try {
        const loginInput = safeText(req.body.login).toLowerCase();
        const password = safeText(req.body.password);

        if (!loginInput || !password) {
            return res.status(400).json({
                success: false,
                message: "Login and password are required"
            });
        }

        const user = await User.findOne({
            $or: [{ email: loginInput }, { username: loginInput }]
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        const token = generateToken(user);
        const sessionId = generateSessionId();

        await AuthSession.create({
            userId: user._id,
            token,
            sessionId,
            isActive: true,
            expiresAt: getExpiryDate()
        });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            sessionId,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};

const logout = async (req, res) => {
    try {
        const sessionId = safeText(req.body.sessionId);

        if (!sessionId) {
            return res.status(400).json({
                success: false,
                message: "Session ID is required"
            });
        }

        const session = await AuthSession.findOne({
            sessionId,
            isActive: true
        });

        if (!session) {
            return res.status(404).json({
                success: false,
                message: "Active session not found"
            });
        }

        session.isActive = false;
        await session.save();

        return res.status(200).json({
            success: true,
            message: "Logout successful"
        });
    } catch (error) {
        console.error("Logout error:", error);
        return res.status(500).json({
            success: false,
            message: "Logout failed"
        });
    }
};

const getMe = async (req, res) => {
    try {
        return res.status(200).json({
            success: true,
            message: "Authenticated user fetched successfully",
            user: req.user
        });
    } catch (error) {
        console.error("GetMe error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not fetch user"
        });
    }
};

module.exports = {
    signup,
    login,
    logout,
    getMe
};