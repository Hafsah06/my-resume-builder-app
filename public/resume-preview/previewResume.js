document.addEventListener("DOMContentLoaded", async function () {
    const user = await protectPage();
    
    if (user) {
        await loadCompleteResume();
    }
});

async function loadCompleteResume() {
    const token = localStorage.getItem("token");
    const sessionId = localStorage.getItem("sessionId");

    if (!token || !sessionId) {
        showEmptyState();
        return;
    }

    try {
        
        const [personalInfo, education, experience, skills, projects, certifications, languages] = await Promise.all([
            fetchData("/api/resume/personal-info", token, sessionId),
            fetchData("/api/resume/education", token, sessionId),
            fetchData("/api/resume/experience", token, sessionId),
            fetchData("/api/resume/skills", token, sessionId),
            fetchData("/api/resume/projects", token, sessionId),
            fetchData("/api/resume/certifications", token, sessionId),
            fetchData("/api/resume/languages", token, sessionId)
        ]);

        
        const hasData = personalInfo || education || experience || skills || projects || certifications || languages;
        
        if (!hasData) {
            showEmptyState();
            return;
        }

        if (personalInfo) {
            displayPersonalInfo(personalInfo);
        }

        if (education && education.length > 0) {
            displayEducation(education);
        }

        if (experience && experience.length > 0) {
            displayExperience(experience);
        }

        if (skills && skills.length > 0) {
            displaySkills(skills);
        }

        if (projects && projects.length > 0) {
            displayProjects(projects);
        }

        if (certifications && certifications.length > 0) {
            displayCertifications(certifications);
        }

        if (languages && languages.length > 0) {
            displayLanguages(languages);
        }
    } catch (error) {
        console.error("Error loading resume:", error);
        showEmptyState();
    }
}

async function fetchData(endpoint, token, sessionId) {
    try {
        const res = await fetch(endpoint, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "X-Session-Id": sessionId,
                "Content-Type": "application/json"
            }
        });

        if (res.status === 401) {
            localStorage.clear();
            window.location.href = "/login/login.html";
            return null;
        }

        if (!res.ok) {
            return null;
        }

        const result = await res.json();
        return result.data || result;
    } catch (error) {
        console.error(`Error fetching ${endpoint}:`, error);
        return null;
    }
}

function displayPersonalInfo(data) {

    const profilePhotoEl = document.getElementById("profilePhoto");
    if (data.profileImage) {
        let imagePath = data.profileImage;
        if (!imagePath.startsWith("/")) {
            imagePath = "/" + imagePath;
        }
        profilePhotoEl.src = imagePath;
        profilePhotoEl.style.display = "block";
        profilePhotoEl.onerror = function() {
            console.log("Failed to load image from:", imagePath);
            this.style.display = "none";
        };
    } else {
        profilePhotoEl.style.display = "none";
    }

    const fullNameEl = document.getElementById("fullName");
    if (data.fullName) {
        fullNameEl.textContent = data.fullName;
    }

    const emailEl = document.getElementById("email");
    if (data.email) {
        emailEl.textContent = `📧 ${data.email}`;
    }

    const phoneEl = document.getElementById("phone");
    if (data.phone) {
        phoneEl.textContent = `📱 ${data.phone}`;
    }

    const locationEl = document.getElementById("location");
    if (data.address) {
        locationEl.textContent = `📍 ${data.address}`;
    }

    const linkedinLink = document.getElementById("linkedinLink");
    if (data.linkedin) {
        linkedinLink.href = data.linkedin;
        linkedinLink.style.display = "inline";
    } else {
        linkedinLink.style.display = "none";
    }

    const githubLink = document.getElementById("githubLink");
    if (data.github) {
        githubLink.href = data.github;
        githubLink.style.display = "inline";
    } else {
        githubLink.style.display = "none";
    }

    const summaryEl = document.getElementById("professionalSummary");
    if (data.professionalSummary) {
        summaryEl.textContent = data.professionalSummary;
    } else {
        summaryEl.style.display = "none";
    }
}

function displayEducation(data) {
    const section = document.getElementById("educationSection");
    const content = document.getElementById("educationContent");
    content.innerHTML = "";

    data.forEach(edu => {
        const startDate = new Date(edu.startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        const endDate = edu.endDate ? new Date(edu.endDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }) : "Present";
        const dateRange = edu.ongoing ? `${startDate} - Present` : `${startDate} - ${endDate}`;

        const html = `
            <div class="education-item">
                <div class="education-header">
                    <span class="education-degree">${edu.degree}</span>
                    <span class="education-dates">${dateRange}</span>
                </div>
                <div class="education-school">${edu.institution}</div>
                ${edu.marks ? `<div class="education-marks">Marks: ${edu.marks}</div>` : ''}
            </div>
        `;
        content.insertAdjacentHTML("beforeend", html);
    });

    section.style.display = "block";
}

function displayExperience(data) {
    const section = document.getElementById("experienceSection");
    const content = document.getElementById("experienceContent");
    content.innerHTML = "";

    data.forEach(exp => {
        const startDate = new Date(exp.startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        const endDate = exp.endDate ? new Date(exp.endDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }) : "Present";
        const dateRange = exp.currentlyWorking ? `${startDate} - Present` : `${startDate} - ${endDate}`;

        const html = `
            <div class="experience-item">
                <div class="experience-header">
                    <span class="experience-title">${exp.jobTitle}</span>
                    <span class="experience-dates">${dateRange}</span>
                </div>
                <div class="experience-company">${exp.company}</div>
                <div class="experience-location">${exp.location}</div>
                ${exp.description ? `<div class="experience-description">${exp.description}</div>` : ''}
            </div>
        `;
        content.insertAdjacentHTML("beforeend", html);
    });

    section.style.display = "block";
}

function displaySkills(data) {
    const section = document.getElementById("skillsSection");
    const content = document.getElementById("skillsContent");
    content.innerHTML = "";

    const groupedSkills = {
        technical: [],
        soft: [],
        management: [],
        languages: [],
        tools: [],
        other: []
    };

    data.forEach(skill => {
        const type = skill.skillType || "technical";
        if (groupedSkills[type]) {
            groupedSkills[type].push(skill);
        }
    });

    const categoryLabels = {
        technical: "💻 Technical Skills",
        soft: "🤝 Soft Skills",
        management: "📊 Management Skills",
        languages: "🌍 Languages",
        tools: "🛠️ Tools & Software",
        other: "⭐ Other Skills"
    };

    Object.entries(groupedSkills).forEach(([type, skills]) => {
        if (skills.length > 0) {

            const categoryTitle = document.createElement("h3");
            categoryTitle.className = "skill-category-heading";
            categoryTitle.textContent = categoryLabels[type];
            content.appendChild(categoryTitle);

            const categoryContainer = document.createElement("div");
            categoryContainer.className = "skill-category-container";

            skills.forEach(skill => {
                const html = `
                    <div class="skill-item">
                        <span class="skill-name">${skill.skillName}</span>
                        <span class="skill-proficiency ${skill.proficiency}">${capitalize(skill.proficiency)}</span>
                    </div>
                `;
                categoryContainer.insertAdjacentHTML("beforeend", html);
            });

            content.appendChild(categoryContainer);
        }
    });

    section.style.display = "block";
}

function displayProjects(data) {
    const section = document.getElementById("projectsSection");
    const content = document.getElementById("projectsContent");
    content.innerHTML = "";

    data.forEach(project => {
        const startDate = new Date(project.startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        const endDate = project.endDate ? new Date(project.endDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }) : "Present";
        const dateRange = project.inProgress ? `${startDate} - Present` : `${startDate} - ${endDate}`;

        const technologies = project.technologiesUsed.split(',').map(tech => `<span class="tech-badge">${tech.trim()}</span>`).join('');

        const links = `
            ${project.projectLink ? `<a href="${project.projectLink}" target="_blank" class="project-link">🔗 Live Project</a>` : ''}
            ${project.githubLink ? `<a href="${project.githubLink}" target="_blank" class="project-link">🐙 GitHub</a>` : ''}
        `;

        const html = `
            <div class="project-item">
                <div class="project-header">
                    <span class="project-name">${project.projectName}</span>
                    ${project.inProgress ? '<span class="project-status">In Progress</span>' : ''}
                </div>
                <div class="project-dates">${dateRange}</div>
                <div class="project-description">${project.description}</div>
                <div class="project-technologies">${technologies}</div>
                ${links ? `<div class="project-links">${links}</div>` : ''}
            </div>
        `;
        content.insertAdjacentHTML("beforeend", html);
    });

    section.style.display = "block";
}

function displayCertifications(data) {
    const section = document.getElementById("certificationsSection");
    const content = document.getElementById("certificationsContent");
    content.innerHTML = "";

    data.forEach(cert => {
        const issueDate = new Date(cert.issueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        
        let dateText = `Issued ${issueDate}`;
        if (!cert.doesNotExpire && cert.expirationDate) {
            const expDate = new Date(cert.expirationDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
            dateText = `${issueDate} - ${expDate}`;
        }

        const credential = `
            ${cert.credentialId ? `<div class="certification-credential">Credential ID: ${cert.credentialId}</div>` : ''}
            ${cert.credentialUrl ? `<div class="certification-credential"><a href="${cert.credentialUrl}" target="_blank" class="credential-link">View Credential</a></div>` : ''}
        `;

        const html = `
            <div class="certification-item">
                <div class="certification-name">${cert.certificationName}</div>
                <div class="certification-organization">${cert.issuingOrganization}</div>
                <div class="certification-dates">${dateText}</div>
                ${credential}
            </div>
        `;
        content.insertAdjacentHTML("beforeend", html);
    });

    section.style.display = "block";
}

function displayLanguages(data) {
    const section = document.getElementById("languagesSection");
    const content = document.getElementById("languagesContent");
    content.innerHTML = "";

    data.forEach(lang => {
        const html = `
            <div class="language-item">
                <span class="language-name">${lang.languageName}</span>
                <span class="language-proficiency ${lang.proficiency}">${capitalize(lang.proficiency)}</span>
            </div>
        `;
        content.insertAdjacentHTML("beforeend", html);
    });

    section.style.display = "block";
}

function capitalize(str) {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function showEmptyState() {
    document.getElementById("emptyState").style.display = "block";
}

function goBack() {
    window.location.href = "/dashboard/dashboard.html";
}

function goToDashboard() {
    window.location.href = "/dashboard/dashboard.html";
}

function printResume() {
    window.print();
}

function downloadAsPDF() {
    const element = document.getElementById("resumeContent");
    const fullName = document.getElementById("fullName").textContent || "Resume";
    
    const opt = {
        margin: 10,
        filename: `${fullName.replace(/\s+/g, '_')}_Resume.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' },
        pagebreak: {
            mode: ['css', 'legacy'],
            avoid: ['.resume-section', '.personal-info-section', '.work-experience-item', '.education-item']
        }
    };

    html2pdf().set(opt).from(element).save().catch(error => {
        console.error("PDF download error:", error);
        alert("Failed to download PDF. Please try again.");
    });
}
