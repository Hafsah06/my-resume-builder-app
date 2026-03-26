const mongoose = require("mongoose");

const languagesSchema = new mongoose.Schema({
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: "Resume", required: true },
    languageName: { type: String, required: true },
    proficiency: { type: String, enum: ["beginner", "intermediate", "advanced", "fluent", "native"], required: true }
}, { timestamps: true });

module.exports = mongoose.model("Languages", languagesSchema);
