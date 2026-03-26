const Education = require("../models/Education");
const User = require("../models/User");

const saveEducation = async (req, res) => {
  try {
    const { degree, institution, startDate, endDate, marks } = req.body;

    const userId = req.user.id;

    if (!degree || !institution || !startDate || !endDate || !marks) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    const newEducation = new Education({
      userId,
      degree,
      institution,
      startDate,
      endDate,
      marks,
    });

    await newEducation.save();

    return res.status(201).json({
      success: true,
      message: "Education data saved successfully",
    });
  } catch (error) {
    console.error("Error saving education:", error);
    return res.status(500).json({
      success: false,
      message: "Server error, could not save education",
    });
  }
};

module.exports = {
  saveEducation,
};