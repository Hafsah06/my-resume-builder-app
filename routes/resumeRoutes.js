const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../utils/uploadProfileImage");
const { savePersonalInfo, saveEducation, saveExperience, saveSkills, saveProjects, saveCertifications, saveLanguages, getPersonalInfo, getEducation, getExperience, getSkills, getProjects, getCertifications, getLanguages, downloadWord } = require("../controllers/resumeController");

router.post(
    "/personal-info",
    authMiddleware,
    upload.single("profileImage"),
    savePersonalInfo
);

router.post(
    "/education",
    authMiddleware,
    saveEducation
);

router.post(
    "/experience",
    authMiddleware,
    saveExperience
);

router.post(
    "/skills",
    authMiddleware,
    saveSkills
);

router.post(
    "/projects",
    authMiddleware,
    saveProjects
);

router.post(
    "/certifications",
    authMiddleware,
    saveCertifications
);

router.post(
    "/languages",
    authMiddleware,
    saveLanguages
);

router.get(
    "/personal-info",
    authMiddleware,
    getPersonalInfo
);

router.get(
    "/education",
    authMiddleware,
    getEducation
);

router.get(
    "/experience",
    authMiddleware,
    getExperience
);

router.get(
    "/skills",
    authMiddleware,
    getSkills
);

router.get(
    "/projects",
    authMiddleware,
    getProjects
);

router.get(
    "/certifications",
    authMiddleware,
    getCertifications
);

router.get(
    "/languages",
    authMiddleware,
    getLanguages
);

router.get(
    "/download-word",
    authMiddleware,
    downloadWord
);

module.exports = router;