const PersonalInfo = require("../models/PersonalInfo");
const Education = require("../models/Education");
const Experience = require("../models/Experience");
const Skills = require("../models/Skills");
const Projects = require("../models/Projects");
const Certifications = require("../models/Certifications");
const Languages = require("../models/Languages");
const Resume = require("../models/Resume");
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = require("docx");

const savePersonalInfo = async (req, res) => {
    try {
        const userId = req.user.userId;

        let resume = await Resume.findOne({ userId });

        if (!resume) {
            resume = await Resume.create({ userId });
        }

        const profileImage = req.file ? req.file.path : "";

        const existingPersonalInfo = await PersonalInfo.findOne({
            resumeId: resume._id
        });

        if (existingPersonalInfo) {
            existingPersonalInfo.fullName = req.body.fullName;
            existingPersonalInfo.phone = req.body.phone;
            existingPersonalInfo.email = req.body.email;
            existingPersonalInfo.address = req.body.address;
            existingPersonalInfo.linkedin = req.body.linkedin || "";
            existingPersonalInfo.github = req.body.github || "";

            if (profileImage) {
                existingPersonalInfo.profileImage = profileImage;
            }

            await existingPersonalInfo.save();

            return res.status(200).json({
                success: true,
                message: "Personal info updated successfully"
            });
        }

        await PersonalInfo.create({
            resumeId: resume._id,
            fullName: req.body.fullName,
            phone: req.body.phone,
            email: req.body.email,
            address: req.body.address,
            linkedin: req.body.linkedin || "",
            github: req.body.github || "",
            profileImage
        });

        return res.status(201).json({
            success: true,
            message: "Personal info saved successfully"
        });
    } catch (error) {
        console.error("Save personal info error:", error);
        return res.status(500).json({
            success: false,
            message: "Error saving data",
            details: error.message
        });
    }
};

const saveEducation = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { entries } = req.body;

        if (!entries || !Array.isArray(entries) || entries.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No education entries provided"
            });
        }

       
        for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            if (!entry.degree || !entry.institution || !entry.startDate || !entry.marks) {
                return res.status(400).json({
                    success: false,
                    message: `Entry ${i + 1} is missing required fields (degree, institution, startDate, marks)`
                });
            }
            if (!entry.ongoing && !entry.endDate) {
                return res.status(400).json({
                    success: false,
                    message: `Entry ${i + 1} must have an end date if not ongoing`
                });
            }
        }

        let resume = await Resume.findOne({ userId });

        if (!resume) {
            resume = await Resume.create({ userId });
        }

        await Education.deleteMany({ resumeId: resume._id });

        const educationEntries = entries.map(entry => ({
            resumeId: resume._id,
            degree: entry.degree,
            institution: entry.institution,
            startDate: new Date(entry.startDate),
            endDate: entry.ongoing ? null : (entry.endDate ? new Date(entry.endDate) : null),
            ongoing: entry.ongoing || false,
            marks: entry.marks
        }));

        await Education.insertMany(educationEntries);

        return res.status(201).json({
            success: true,
            message: "Education information saved successfully"
        });
    } catch (error) {
        console.error("Save education error:", error);
        return res.status(500).json({
            success: false,
            message: "Error saving education data",
            details: error.message
        });
    }
};

const saveExperience = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { entries } = req.body;

        if (!entries || !Array.isArray(entries) || entries.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No experience entries provided"
            });
        }

       //validation of each entry
        for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            if (!entry.jobTitle || !entry.company || !entry.startDate) {
                return res.status(400).json({
                    success: false,
                    message: `Entry ${i + 1} is missing required fields (jobTitle, company, startDate)`
                });
            }
            if (!entry.currentlyWorking && !entry.endDate) {
                return res.status(400).json({
                    success: false,
                    message: `Entry ${i + 1} must have an end date if not currently working`
                });
            }
        }

        let resume = await Resume.findOne({ userId });

        if (!resume) {
            resume = await Resume.create({ userId });
        }

        
        await Experience.deleteMany({ resumeId: resume._id });

        const experienceEntries = entries.map(entry => ({
            resumeId: resume._id,
            jobTitle: entry.jobTitle,
            company: entry.company,
            location: entry.location || "",
            startDate: new Date(entry.startDate),
            endDate: entry.currentlyWorking ? null : (entry.endDate ? new Date(entry.endDate) : null),
            currentlyWorking: entry.currentlyWorking || false,
            description: entry.description || ""
        }));

        await Experience.insertMany(experienceEntries);

        return res.status(201).json({
            success: true,
            message: "Experience information saved successfully"
        });
    } catch (error) {
        console.error("Save experience error:", error);
        return res.status(500).json({
            success: false,
            message: "Error saving experience data",
            details: error.message
        });
    }
};

const saveSkills = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { entries } = req.body;

        // Skills are now optional - allow empty arrays
        if (!entries || !Array.isArray(entries)) {
            return res.status(400).json({
                success: false,
                message: "Invalid skills data format"
            });
        }

        // Filter out empty/invalid entries
        const validEntries = entries.filter(entry =>
            entry.skillName && entry.skillName.trim() && entry.proficiency
        );

        let resume = await Resume.findOne({ userId });

        if (!resume) {
            resume = await Resume.create({ userId });
        }

        // Delete existing skills
        await Skills.deleteMany({ resumeId: resume._id });

        // Only save valid entries
        if (validEntries.length > 0) {
            const validSkillTypes = ["technical", "soft", "management", "languages", "tools", "other"];

            for (let i = 0; i < validEntries.length; i++) {
                const entry = validEntries[i];
                if (!["beginner", "intermediate", "advanced", "expert"].includes(entry.proficiency)) {
                    return res.status(400).json({
                        success: false,
                        message: `Skill ${i + 1} has invalid proficiency level`
                    });
                }
                if (entry.skillType && !validSkillTypes.includes(entry.skillType)) {
                    return res.status(400).json({
                        success: false,
                        message: `Skill ${i + 1} has invalid skill type`
                    });
                }
            }

            const skillsEntries = validEntries.map(entry => ({
                resumeId: resume._id,
                skillName: entry.skillName.trim(),
                skillType: entry.skillType || "technical",
                proficiency: entry.proficiency
            }));

            await Skills.insertMany(skillsEntries);
        }

        return res.status(200).json({
            success: true,
            message: "Skills saved successfully"
        });
    } catch (error) {
        console.error("Save skills error:", error);
        return res.status(500).json({
            success: false,
            message: "Error saving skills",
            details: error.message
        });
    }
};

const saveProjects = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { entries } = req.body;

        if (!entries || !Array.isArray(entries) || entries.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No projects provided"
            });
        }

        
        for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            if (!entry.projectName || !entry.projectName.trim()) {
                return res.status(400).json({
                    success: false,
                    message: `Project ${i + 1}: Project name is required`
                });
            }
            if (!entry.description || !entry.description.trim()) {
                return res.status(400).json({
                    success: false,
                    message: `Project ${i + 1}: Description is required`
                });
            }
            if (!entry.technologiesUsed || !entry.technologiesUsed.trim()) {
                return res.status(400).json({
                    success: false,
                    message: `Project ${i + 1}: Technologies used is required`
                });
            }
            if (!entry.startDate) {
                return res.status(400).json({
                    success: false,
                    message: `Project ${i + 1}: Start date is required`
                });
            }
            if (!entry.inProgress && !entry.endDate) {
                return res.status(400).json({
                    success: false,
                    message: `Project ${i + 1}: Must have end date if not in progress`
                });
            }
        }

        let resume = await Resume.findOne({ userId });

        if (!resume) {
            resume = await Resume.create({ userId });
        }

        // Delete existing projects for this resume
        await Projects.deleteMany({ resumeId: resume._id });

        // Save all new projects
        const projectsEntries = entries.map(entry => ({
            resumeId: resume._id,
            projectName: entry.projectName.trim(),
            description: entry.description.trim(),
            technologiesUsed: entry.technologiesUsed.trim(),
            projectLink: entry.projectLink || "",
            githubLink: entry.githubLink || "",
            startDate: new Date(entry.startDate),
            endDate: entry.inProgress ? null : (entry.endDate ? new Date(entry.endDate) : null),
            inProgress: entry.inProgress || false
        }));

        await Projects.insertMany(projectsEntries);

        return res.status(201).json({
            success: true,
            message: "Projects saved successfully"
        });
    } catch (error) {
        console.error("Save projects error:", error);
        return res.status(500).json({
            success: false,
            message: "Error saving projects",
            details: error.message
        });
    }
};

const saveCertifications = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { entries } = req.body;

        if (!entries || !Array.isArray(entries) || entries.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No certifications provided"
            });
        }

        
        for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            if (!entry.certificationName || !entry.certificationName.trim()) {
                return res.status(400).json({
                    success: false,
                    message: `Certification ${i + 1}: Certification name is required`
                });
            }
            if (!entry.issuingOrganization || !entry.issuingOrganization.trim()) {
                return res.status(400).json({
                    success: false,
                    message: `Certification ${i + 1}: Issuing organization is required`
                });
            }
            if (!entry.issueDate) {
                return res.status(400).json({
                    success: false,
                    message: `Certification ${i + 1}: Issue date is required`
                });
            }
            if (!entry.doesNotExpire && !entry.expirationDate) {
                return res.status(400).json({
                    success: false,
                    message: `Certification ${i + 1}: Must have expiration date or mark as does not expire`
                });
            }
        }

        let resume = await Resume.findOne({ userId });

        if (!resume) {
            resume = await Resume.create({ userId });
        }

        
        await Certifications.deleteMany({ resumeId: resume._id });

        
        const certificationsEntries = entries.map(entry => ({
            resumeId: resume._id,
            certificationName: entry.certificationName.trim(),
            issuingOrganization: entry.issuingOrganization.trim(),
            issueDate: new Date(entry.issueDate),
            expirationDate: entry.doesNotExpire ? null : (entry.expirationDate ? new Date(entry.expirationDate) : null),
            doesNotExpire: entry.doesNotExpire || false,
            credentialId: entry.credentialId || "",
            credentialUrl: entry.credentialUrl || ""
        }));

        await Certifications.insertMany(certificationsEntries);

        return res.status(201).json({
            success: true,
            message: "Certifications saved successfully"
        });
    } catch (error) {
        console.error("Save certifications error:", error);
        return res.status(500).json({
            success: false,
            message: "Error saving certifications",
            details: error.message
        });
    }
};

const saveLanguages = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { entries } = req.body;

        if (!entries || !Array.isArray(entries) || entries.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No languages provided"
            });
        }

        
        for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            if (!entry.languageName || !entry.languageName.trim()) {
                return res.status(400).json({
                    success: false,
                    message: `Language ${i + 1}: Language name is required`
                });
            }
            if (!entry.proficiency) {
                return res.status(400).json({
                    success: false,
                    message: `Language ${i + 1}: Proficiency level is required`
                });
            }
            const validProficiencies = ["beginner", "intermediate", "advanced", "fluent", "native"];
            if (!validProficiencies.includes(entry.proficiency)) {
                return res.status(400).json({
                    success: false,
                    message: `Language ${i + 1}: Invalid proficiency level`
                });
            }
        }

        let resume = await Resume.findOne({ userId });

        if (!resume) {
            resume = await Resume.create({ userId });
        }

        
        await Languages.deleteMany({ resumeId: resume._id });
        const languagesEntries = entries.map(entry => ({
            resumeId: resume._id,
            languageName: entry.languageName.trim(),
            proficiency: entry.proficiency
        }));

        await Languages.insertMany(languagesEntries);

        return res.status(201).json({
            success: true,
            message: "Languages saved successfully"
        });
    } catch (error) {
        console.error("Save languages error:", error);
        return res.status(500).json({
            success: false,
            message: "Error saving languages",
            details: error.message
        });
    }
};

const getPersonalInfo = async (req, res) => {
    try {
        const userId = req.user.userId;
        const resume = await Resume.findOne({ userId });
        
        if (!resume) {
            return res.status(200).json({
                success: true,
                data: null
            });
        }

        const personalInfo = await PersonalInfo.findOne({ resumeId: resume._id });
        
        return res.status(200).json({
            success: true,
            data: personalInfo
        });
    } catch (error) {
        console.error("Get personal info error:", error);
        return res.status(500).json({
            success: false,
            message: "Error retrieving personal info"
        });
    }
};

const getEducation = async (req, res) => {
    try {
        const userId = req.user.userId;
        const resume = await Resume.findOne({ userId });
        
        if (!resume) {
            return res.status(200).json({
                success: true,
                data: []
            });
        }

        const education = await Education.find({ resumeId: resume._id });
        
        return res.status(200).json({
            success: true,
            data: education
        });
    } catch (error) {
        console.error("Get education error:", error);
        return res.status(500).json({
            success: false,
            message: "Error retrieving education"
        });
    }
};

const getExperience = async (req, res) => {
    try {
        const userId = req.user.userId;
        const resume = await Resume.findOne({ userId });
        
        if (!resume) {
            return res.status(200).json({
                success: true,
                data: []
            });
        }

        const experience = await Experience.find({ resumeId: resume._id });
        
        return res.status(200).json({
            success: true,
            data: experience
        });
    } catch (error) {
        console.error("Get experience error:", error);
        return res.status(500).json({
            success: false,
            message: "Error retrieving experience"
        });
    }
};

const getSkills = async (req, res) => {
    try {
        const userId = req.user.userId;
        const resume = await Resume.findOne({ userId });
        
        if (!resume) {
            return res.status(200).json({
                success: true,
                data: []
            });
        }

        const skills = await Skills.find({ resumeId: resume._id });
        
        return res.status(200).json({
            success: true,
            data: skills
        });
    } catch (error) {
        console.error("Get skills error:", error);
        return res.status(500).json({
            success: false,
            message: "Error retrieving skills"
        });
    }
};

const getProjects = async (req, res) => {
    try {
        const userId = req.user.userId;
        const resume = await Resume.findOne({ userId });
        
        if (!resume) {
            return res.status(200).json({
                success: true,
                data: []
            });
        }

        const projects = await Projects.find({ resumeId: resume._id });
        
        return res.status(200).json({
            success: true,
            data: projects
        });
    } catch (error) {
        console.error("Get projects error:", error);
        return res.status(500).json({
            success: false,
            message: "Error retrieving projects"
        });
    }
};

const getCertifications = async (req, res) => {
    try {
        const userId = req.user.userId;
        const resume = await Resume.findOne({ userId });
        
        if (!resume) {
            return res.status(200).json({
                success: true,
                data: []
            });
        }

        const certifications = await Certifications.find({ resumeId: resume._id });
        
        return res.status(200).json({
            success: true,
            data: certifications
        });
    } catch (error) {
        console.error("Get certifications error:", error);
        return res.status(500).json({
            success: false,
            message: "Error retrieving certifications"
        });
    }
};

const getLanguages = async (req, res) => {
    try {
        const userId = req.user.userId;
        const resume = await Resume.findOne({ userId });
        
        if (!resume) {
            return res.status(200).json({
                success: true,
                data: []
            });
        }

        const languages = await Languages.find({ resumeId: resume._id });
        
        return res.status(200).json({
            success: true,
            data: languages
        });
    } catch (error) {
        console.error("Get languages error:", error);
        return res.status(500).json({
            success: false,
            message: "Error retrieving languages"
        });
    }
};

const downloadWord = async (req, res) => {
    try {
        const userId = req.user.userId;

        let resume = await Resume.findOne({ userId });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "No resume found for this user"
            });
        }

        
        const [personalInfo, education, experience, skills, projects, certifications, languages] = await Promise.all([
            PersonalInfo.findOne({ resumeId: resume._id }),
            Education.find({ resumeId: resume._id }).sort({ startDate: -1 }),
            Experience.find({ resumeId: resume._id }).sort({ startDate: -1 }),
            Skills.find({ resumeId: resume._id }),
            Projects.find({ resumeId: resume._id }),
            Certifications.find({ resumeId: resume._id }),
            Languages.find({ resumeId: resume._id })
        ]);

        const docSections = [];

        if (personalInfo) {
            docSections.push(
                new Paragraph({
                    text: personalInfo.fullName || "Your Name",
                    heading: HeadingLevel.TITLE,
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 100 }
                })
            );

            const contactInfo = [];
            if (personalInfo.phone) contactInfo.push(`📱 ${personalInfo.phone}`);
            if (personalInfo.email) contactInfo.push(`📧 ${personalInfo.email}`);
            if (personalInfo.address) contactInfo.push(`📍 ${personalInfo.address}`);

            if (contactInfo.length > 0) {
                docSections.push(
                    new Paragraph({
                        text: contactInfo.join("  •  "),
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 100 },
                        size: 20
                    })
                );
            }

            const links = [];
            if (personalInfo.linkedin) links.push(`LinkedIn: ${personalInfo.linkedin}`);
            if (personalInfo.github) links.push(`GitHub: ${personalInfo.github}`);

            if (links.length > 0) {
                docSections.push(
                    new Paragraph({
                        text: links.join("  |  "),
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 300 },
                        size: 20
                    })
                );
            }

            if (personalInfo.professionalSummary) {
                docSections.push(
                    new Paragraph({
                        text: personalInfo.professionalSummary,
                        spacing: { after: 300 },
                        italics: true,
                        size: 22
                    })
                );
            }
        }

        if (education && education.length > 0) {
            docSections.push(
                new Paragraph({
                    text: "EDUCATION",
                    heading: HeadingLevel.HEADING_1,
                    spacing: { before: 200, after: 200 }
                })
            );

            education.forEach((edu, index) => {
                const startDate = edu.startDate ? new Date(edu.startDate).getFullYear() : "";
                const endDate = edu.endDate ? new Date(edu.endDate).getFullYear() : (edu.ongoing ? "Present" : "");

                docSections.push(
                    new Paragraph({
                        children: [
                            new TextRun({ text: edu.degree || "Degree", bold: true, size: 24 }),
                            new TextRun({ text: "  " }),
                            new TextRun({ text: `${startDate} - ${endDate}`, italics: true, size: 22 })
                        ],
                        spacing: { after: 50 }
                    }),
                    new Paragraph({
                        text: edu.institution || "Institution",
                        spacing: { after: 50 },
                        size: 22
                    }),
                    new Paragraph({
                        text: `Marks: ${edu.marks || "Not specified"}`,
                        spacing: { after: index === education.length - 1 ? 300 : 150 },
                        size: 22
                    })
                );
            });
        }

        if (experience && experience.length > 0) {
            docSections.push(
                new Paragraph({
                    text: "WORK EXPERIENCE",
                    heading: HeadingLevel.HEADING_1,
                    spacing: { before: 200, after: 200 }
                })
            );

            experience.forEach((exp, index) => {
                const startDate = exp.startDate ? new Date(exp.startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }) : "";
                const endDate = exp.endDate ? new Date(exp.endDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }) : (exp.currentlyWorking ? "Present" : "");

                docSections.push(
                    new Paragraph({
                        children: [
                            new TextRun({ text: exp.jobTitle || "Job Title", bold: true, size: 24 }),
                            new TextRun({ text: "  " }),
                            new TextRun({ text: `${startDate} - ${endDate}`, italics: true, size: 22 })
                        ],
                        spacing: { after: 50 }
                    }),
                    new Paragraph({
                        text: exp.company || "Company",
                        spacing: { after: 50 },
                        size: 22
                    })
                );

                if (exp.location) {
                    docSections.push(
                        new Paragraph({
                            text: exp.location,
                            spacing: { after: 50 },
                            size: 22
                        })
                    );
                }

                docSections.push(
                    new Paragraph({
                        text: exp.description || "No description provided",
                        spacing: { after: index === experience.length - 1 ? 300 : 150 },
                        size: 22
                    })
                );
            });
        }

        if (skills && skills.length > 0) {
            docSections.push(
                new Paragraph({
                    text: "TECHNICAL SKILLS",
                    heading: HeadingLevel.HEADING_1,
                    spacing: { before: 200, after: 200 }
                })
            );

            skills.forEach((skill, index) => {
                docSections.push(
                    new Paragraph({
                        children: [
                            new TextRun({ text: skill.skillName || "Skill", bold: true, size: 22 }),
                            new TextRun({ text: ` (${skill.proficiency || "Not specified"})`, italics: true, size: 22 })
                        ],
                        spacing: { after: index === skills.length - 1 ? 300 : 100 }
                    })
                );
            });
        }

        if (projects && projects.length > 0) {
            docSections.push(
                new Paragraph({
                    text: "PROJECTS & ACCOMPLISHMENTS",
                    heading: HeadingLevel.HEADING_1,
                    spacing: { before: 200, after: 200 }
                })
            );

            projects.forEach((project, index) => {
                docSections.push(
                    new Paragraph({
                        children: [
                            new TextRun({ text: project.projectName || "Project Name", bold: true, size: 24 })
                        ],
                        spacing: { after: 50 }
                    })
                );

                if (project.startDate) {
                    const startDate = new Date(project.startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
                    const endDate = project.endDate ? new Date(project.endDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }) : "Present";
                    const dateRange = project.inProgress ? `${startDate} - Present` : `${startDate} - ${endDate}`;

                    docSections.push(
                        new Paragraph({
                            text: dateRange,
                            spacing: { after: 50 },
                            italics: true,
                            size: 22
                        })
                    );
                }

                docSections.push(
                    new Paragraph({
                        text: project.description || "No description provided",
                        spacing: { after: 50 },
                        size: 22
                    })
                );

                if (project.technologies) {
                    docSections.push(
                        new Paragraph({
                            children: [
                                new TextRun({ text: "Technologies: ", bold: true, size: 22 }),
                                new TextRun({ text: project.technologies, size: 22 })
                            ],
                            spacing: { after: index === projects.length - 1 ? 300 : 150 }
                        })
                    );
                } else {
                    docSections.push(
                        new Paragraph({
                            text: "",
                            spacing: { after: index === projects.length - 1 ? 300 : 150 }
                        })
                    );
                }
            });
        }

        if (certifications && certifications.length > 0) {
            docSections.push(
                new Paragraph({
                    text: "CERTIFICATIONS & CREDENTIALS",
                    heading: HeadingLevel.HEADING_1,
                    spacing: { before: 200, after: 200 }
                })
            );

            certifications.forEach((cert, index) => {
                const issueDate = cert.issueDate ? new Date(cert.issueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }) : "";
                const expiryDate = cert.expirationDate ? new Date(cert.expirationDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }) : (cert.doesNotExpire ? "No expiry" : "");

                docSections.push(
                    new Paragraph({
                        children: [
                            new TextRun({ text: cert.certificationName || "Certification", bold: true, size: 24 }),
                            new TextRun({ text: "  " }),
                            new TextRun({ text: `Issued: ${issueDate}${expiryDate ? ` | Expires: ${expiryDate}` : ""}`, italics: true, size: 22 })
                        ],
                        spacing: { after: 50 }
                    }),
                    new Paragraph({
                        text: cert.issuingOrganization || "Organization",
                        spacing: { after: 50 },
                        size: 22
                    })
                );

                if (cert.credentialId) {
                    docSections.push(
                        new Paragraph({
                            text: `Credential ID: ${cert.credentialId}`,
                            spacing: { after: 50 },
                            size: 22
                        })
                    );
                }

                if (cert.credentialUrl) {
                    docSections.push(
                        new Paragraph({
                            text: `Credential URL: ${cert.credentialUrl}`,
                            spacing: { after: index === certifications.length - 1 ? 300 : 150 },
                            size: 22
                        })
                    );
                } else {
                    docSections.push(
                        new Paragraph({
                            text: "",
                            spacing: { after: index === certifications.length - 1 ? 300 : 150 }
                        })
                    );
                }
            });
        }

        if (languages && languages.length > 0) {
            docSections.push(
                new Paragraph({
                    text: "LANGUAGES",
                    heading: HeadingLevel.HEADING_1,
                    spacing: { before: 200, after: 200 }
                })
            );

            languages.forEach((lang, index) => {
                docSections.push(
                    new Paragraph({
                        children: [
                            new TextRun({ text: lang.languageName || "Language", bold: true, size: 22 }),
                            new TextRun({ text: ` (${lang.proficiency || "Not specified"})`, italics: true, size: 22 })
                        ],
                        spacing: { after: index === languages.length - 1 ? 0 : 100 }
                    })
                );
            });
        }

        const doc = new Document({
            sections: [{
                properties: {},
                children: docSections.filter(Boolean)
            }]
        });

        const buffer = await Packer.toBuffer(doc);

        const fileName = `${personalInfo?.fullName?.replace(/\s+/g, '_') || 'Resume'}_Resume.docx`;
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

        res.send(buffer);

    } catch (error) {
        console.error("Word download error:", error);
        return res.status(500).json({
            success: false,
            message: "Error generating Word document",
            details: error.message
        });
    }
};

module.exports = {
    savePersonalInfo,
    saveEducation,
    saveExperience,
    saveSkills,
    saveProjects,
    saveCertifications,
    saveLanguages,
    getPersonalInfo,
    getEducation,
    getExperience,
    getSkills,
    getProjects,
    getCertifications,
    getLanguages,
    downloadWord
};