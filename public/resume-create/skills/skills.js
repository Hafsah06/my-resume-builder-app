document.addEventListener("DOMContentLoaded", async function () {
    await protectPage();

    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";

    if (isEditMode) {
        await loadSkillsFromDatabase();
    } else {
        loadSkillsFromStorage();
    }

    setupAutoSaveListeners();
});

const SKILL_TYPES = ['technical', 'soft', 'management', 'languages', 'tools', 'other'];

function switchTab(tabName) {
    SKILL_TYPES.forEach(type => {
        document.getElementById(type).classList.remove('active');
    });

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
}

async function loadSkillsFromDatabase() {
    const token = localStorage.getItem("token");
    const sessionId = localStorage.getItem("sessionId");

    console.log("[EDIT MODE] Loading Skills - Token:", !!token, "SessionId:", !!sessionId);

    if (!token || !sessionId) {
        console.error("[EDIT MODE] Missing authentication credentials");
        loadSkillsFromStorage();
        return;
    }

    try {
        console.log("[EDIT MODE] Fetching from /api/resume/skills");
        const res = await fetch("/api/resume/skills", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "X-Session-Id": sessionId,
                "Content-Type": "application/json"
            }
        });

        console.log("[EDIT MODE] Response status:", res.status);

        if (!res.ok) {
            console.error("[EDIT MODE] API returned error status:", res.status);
            loadSkillsFromStorage();
            return;
        }

        const result = await res.json();
        console.log("[EDIT MODE] API response:", result);
        const allEntries = result.data || [];

        if (allEntries.length > 0) {
            console.log("[EDIT MODE] Rendering", allEntries.length, "skill entries");
            const entriesByType = {};
            SKILL_TYPES.forEach(type => {
                entriesByType[type] = allEntries.filter(e => e.skillType === type || (type === 'technical' && !e.skillType));
            });

            SKILL_TYPES.forEach(type => {
                if (entriesByType[type].length > 0) {
                    entriesByType[type].forEach(entry => {
                        renderSkillEntry(entry, type);
                    });
                }
            });
        } else {
            console.log("[EDIT MODE] No entries found, adding empty form");
            addSkillEntry('technical');
        }
    } catch (error) {
        console.error("[EDIT MODE] Fetch error:", error);
        console.log("[EDIT MODE] Falling back to localStorage");
        loadSkillsFromStorage();
    }
}

function loadSkillsFromStorage() {
    const savedData = localStorage.getItem("skillsFormData");
    
    if (savedData) {
        try {
            const allEntries = JSON.parse(savedData);
            
            const entriesByType = {};
            SKILL_TYPES.forEach(type => {
                entriesByType[type] = allEntries.filter(e => e.skillType === type || (type === 'technical' && !e.skillType));
            });

            SKILL_TYPES.forEach(type => {
                if (entriesByType[type].length > 0) {
                    entriesByType[type].forEach(entry => {
                        renderSkillEntry(entry, type);
                    });
                }
            });
        } catch (error) {
            console.error("Error loading saved data:", error);
            addSkillEntry('technical');
        }
    } else {
        addSkillEntry('technical');
    }
}

function addSkillEntry(skillType = 'technical') {
    const entryId = Date.now();
    const container = document.querySelector(`.skillsEntries-${skillType}`);
    
    const html = `
        <div class="skill-entry" data-entry-id="${entryId}" data-skill-type="${skillType}">
            <div class="entry-header">
                <h3>Skill Entry</h3>
                <button type="button" class="remove-btn" onclick="removeSkillEntry(${entryId})">✕ Remove</button>
            </div>
            
            <div class="form-grid">
                <div class="input-group full-width">
                    <label for="skillName_${entryId}">Skill Name</label>
                    <input type="text" class="skillName-field" data-entry-id="${entryId}" placeholder="Enter skill name" required>
                </div>

                <div class="input-group">
                    <label for="proficiency_${entryId}">Proficiency Level</label>
                    <select class="proficiency-field" data-entry-id="${entryId}" required>
                        <option value="" disabled selected>Select level</option>
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                        <option value="expert">Expert</option>
                    </select>
                </div>
            </div>
        </div>
    `;

    if (container) {
        container.insertAdjacentHTML("beforeend", html);

        const newEntry = document.querySelector(`[data-entry-id="${entryId}"]`);
        newEntry.querySelectorAll("input, select").forEach(field => {
            field.addEventListener("input", saveSkillsDataToStorage);
            field.addEventListener("change", saveSkillsDataToStorage);
        });
    }
}

function renderSkillEntry(entry, skillType) {
    const entryId = entry.entryId || Date.now();
    const container = document.querySelector(`.skillsEntries-${skillType}`);
    
    if (!container) return;

    const html = `
        <div class="skill-entry" data-entry-id="${entryId}" data-skill-type="${skillType}">
            <div class="entry-header">
                <h3>Skill Entry</h3>
                <button type="button" class="remove-btn" onclick="removeSkillEntry(${entryId})">✕ Remove</button>
            </div>
            
            <div class="form-grid">
                <div class="input-group full-width">
                    <label for="skillName_${entryId}">Skill Name</label>
                    <input type="text" class="skillName-field" data-entry-id="${entryId}" value="${entry.skillName || ''}" placeholder="Enter skill name" required>
                </div>

                <div class="input-group">
                    <label for="proficiency_${entryId}">Proficiency Level</label>
                    <select class="proficiency-field" data-entry-id="${entryId}" required>
                        <option value="" disabled>Select level</option>
                        <option value="beginner" ${entry.proficiency === 'beginner' ? 'selected' : ''}>Beginner</option>
                        <option value="intermediate" ${entry.proficiency === 'intermediate' ? 'selected' : ''}>Intermediate</option>
                        <option value="advanced" ${entry.proficiency === 'advanced' ? 'selected' : ''}>Advanced</option>
                        <option value="expert" ${entry.proficiency === 'expert' ? 'selected' : ''}>Expert</option>
                    </select>
                </div>
            </div>
        </div>
    `;

    container.insertAdjacentHTML("beforeend", html);

    const newEntry = document.querySelector(`[data-entry-id="${entryId}"]`);
    newEntry.querySelectorAll("input, select").forEach(field => {
        field.addEventListener("input", saveSkillsDataToStorage);
        field.addEventListener("change", saveSkillsDataToStorage);
    });
}

function removeSkillEntry(entryId) {
    const element = document.querySelector(`.skill-entry[data-entry-id="${entryId}"]`);
    if (element) {
        element.remove();
        saveSkillsDataToStorage();
    }
}

function setupAutoSaveListeners() {
    const entryElements = document.querySelectorAll(".skill-entry");
    entryElements.forEach(element => {
        element.querySelectorAll("input, select").forEach(field => {
            field.addEventListener("input", saveSkillsDataToStorage);
            field.addEventListener("change", saveSkillsDataToStorage);
        });
    });
}

function saveSkillsDataToStorage() {
    const entries = [];
    const entryElements = document.querySelectorAll(".skill-entry");
    
    entryElements.forEach(element => {
        const entryId = element.dataset.entryId;
        const skillType = element.dataset.skillType;
        const skillName = element.querySelector(`.skillName-field[data-entry-id="${entryId}"]`).value.trim();
        const proficiency = element.querySelector(`.proficiency-field[data-entry-id="${entryId}"]`).value;

        if (skillName) {
            const entry = {
                entryId: entryId,
                skillType: skillType,
                skillName: skillName,
                proficiency: proficiency
            };
            entries.push(entry);
        }
    });
    
    localStorage.setItem("skillsFormData", JSON.stringify(entries));
}

function validateSkillName(skillName) {
    const trimmed = skillName.trim();
    if (trimmed.length < 2) {
        return { valid: false, message: "Skill name must be at least 2 characters." };
    }
    if (trimmed.length > 100) {
        return { valid: false, message: "Skill name must not exceed 100 characters." };
    }
    if (!/^[a-zA-Z0-9\s,.\-/#&+()]+$/.test(trimmed)) {
        return { valid: false, message: "Skill name contains invalid characters." };
    }
    return { valid: true };
}

function validateProficiency(proficiency) {
    const validLevels = ["beginner", "intermediate", "advanced", "expert"];
    if (!proficiency || !validLevels.includes(proficiency)) {
        return { valid: false, message: "Please select a valid proficiency level." };
    }
    return { valid: true };
}

function validateAllSkillEntries() {
    const entryElements = document.querySelectorAll(".skill-entry");

    for (let element of entryElements) {
        const entryId = element.dataset.entryId;
        const skillName = element.querySelector(`.skillName-field[data-entry-id="${entryId}"]`).value.trim();
        const proficiency = element.querySelector(`.proficiency-field[data-entry-id="${entryId}"]`).value;

        if (skillName) {
            let validation = validateSkillName(skillName);
            if (!validation.valid) {
                alert(validation.message);
                return false;
            }

            if (!proficiency) {
                alert("Please select a proficiency level for " + skillName);
                return false;
            }

            validation = validateProficiency(proficiency);
            if (!validation.valid) {
                alert(validation.message);
                return false;
            }
        }
    }

    return true;
}

async function saveSkills() {
    if (!validateAllSkillEntries()) {
        return;
    }

    const token = localStorage.getItem("token");
    const sessionId = localStorage.getItem("sessionId");

    if (!token || !sessionId) {
        alert("You are not logged in. Please login again.");
        window.location.href = "/login/login.html";
        return;
    }

    const entries = [];
    const entryElements = document.querySelectorAll(".skill-entry");
    
    entryElements.forEach(element => {
        const entryId = element.dataset.entryId;
        const skillType = element.dataset.skillType;
        const skillName = element.querySelector(`.skillName-field[data-entry-id="${entryId}"]`).value.trim();
        const proficiency = element.querySelector(`.proficiency-field[data-entry-id="${entryId}"]`).value;

        if (skillName && proficiency) {
            const entry = {
                skillType: skillType,
                skillName: skillName,
                proficiency: proficiency
            };
            entries.push(entry);
        }
    });

    try {
        const res = await fetch("/api/resume/skills", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "X-Session-Id": sessionId,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ entries })
        });

        const result = await res.json();

        if (res.ok && result.success) {
            alert(result.message || "Skills saved successfully.");
        } else {
            if (res.status === 401) {
                localStorage.clear();
                window.location.href = "/login/login.html";
                return;
            }
            alert(result.message || "Error saving skills");
        }
    } catch (error) {
        console.error("Error saving skills:", error);
        alert("Something went wrong while saving skills.");
    }
}

function previewSkills() {
    if (!validateAllSkillEntries()) {
        return;
    }

    const entries = [];
    const entryElements = document.querySelectorAll(".skill-entry");
    
    entryElements.forEach(element => {
        const entryId = element.dataset.entryId;
        const skillType = element.dataset.skillType;
        const skillName = element.querySelector(`.skillName-field[data-entry-id="${entryId}"]`).value.trim();
        const proficiency = element.querySelector(`.proficiency-field[data-entry-id="${entryId}"]`).value;

        if (skillName && proficiency) {
            const entry = {
                skillType: skillType,
                skillName: skillName,
                proficiency: proficiency
            };
            entries.push(entry);
        }
    });

    localStorage.setItem("skillsPreview", JSON.stringify(entries));
    window.location.href = "/resume-create/skills/skillsPreview.html";
}

function nextPage() {
    if (!validateAllSkillEntries()) {
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";
    
    const nextUrl = isEditMode ? 
        "/resume-create/projects/projects.html?mode=edit" : 
        "/resume-create/projects/projects.html";
    
    window.location.href = nextUrl;
}

function goBack() {
    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";
    
    const backUrl = isEditMode ? 
        "/resume-create/experience/experience.html?mode=edit" : 
        "/resume-create/experience/experience.html";
    
    window.location.href = backUrl;
}
