const mongoose = require("mongoose");

const educationSchema = new mongoose.Schema(
  {
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      required: true,
    },
    degree: {
      type: String,
      required: true,
      enum: ["ssc", "hssc", "bachelors", "masters", "phd"],
    },
    institution: {
      type: String,
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: false,
    },
    ongoing: {
      type: Boolean,
      default: false,
    },
    marks: {
      type: String, // Store marks as string (CGPA or percentage)
      required: true,
    },
  },
  {
    timestamps: true, // Automatically add createdAt and updatedAt fields
  }
);

module.exports = mongoose.model("Education", educationSchema);