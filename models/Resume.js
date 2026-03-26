const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        title: {
            type: String,
            default: "My Resume"
        },
        sectionOrder: {
            type: [String],
            default: ["personalInfo", "education", "experience", "skills", "projects", "certifications", "languages"],
            enum: ["personalInfo", "education", "experience", "skills", "projects", "certifications", "languages"]
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Resume", resumeSchema);