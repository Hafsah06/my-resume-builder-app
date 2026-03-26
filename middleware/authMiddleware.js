const jwt = require("jsonwebtoken");
const AuthSession = require("../models/AuthSession");

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const sessionId = req.headers["x-session-id"];

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authorization token is missing"
      });
    }

    if (!sessionId) {
      return res.status(401).json({
        success: false,
        message: "Session ID is missing"
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const session = await AuthSession.findOne({
      userId: decoded.userId,
      token,
      sessionId,
      isActive: true
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Invalid or inactive session"
      });
    }

    if (new Date(session.expiresAt) < new Date()) {
      session.isActive = false;
      await session.save();

      return res.status(401).json({
        success: false,
        message: "Session has expired"
      });
    }

    req.user = {
      userId: decoded.userId,
      username: decoded.username,
      email: decoded.email
    };

    req.session = session;

    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(401).json({
      success: false,
      message: "Unauthorized access"
    });
  }
};

module.exports = authMiddleware;