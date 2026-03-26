const mongoose = require("mongoose");

const skillsSchema = new mongoose.Schema(
  {
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      required: true,
    },
    skillName: {
      type: String,
      required: true,
    },
    skillType: {
      type: String,
      enum: ["technical", "soft", "management", "languages", "tools", "other"],
      default: "technical",
    },
    proficiency: {
      type: String,
      enum: ["beginner", "intermediate", "advanced", "expert"],
      default: "intermediate",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Skills", skillsSchema);
