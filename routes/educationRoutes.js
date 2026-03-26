const express = require("express");
const router = express.Router();
const { saveEducation } = require("../controllers/educationController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/personal-info", authMiddleware, saveEducation);

module.exports = router;