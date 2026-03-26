document.addEventListener("DOMContentLoaded", async function () {
    await protectPage();

    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";

    if (isEditMode) {
        await loadProjectsFromDatabase();
    } else {
        loadProjectsFromStorage();
    }

    setupAutoSaveListeners();
});

function formatDateForInput(dateString) {
    if (!dateString) return '';
    try {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${String(date.getDate()).padStart(2, '0')}`;
    } catch (error) {
        console.error("Error formatting date:", error);
        return '';
    }
}

async function loadProjectsFromDatabase() {
    const token = localStorage.getItem("token");
    const sessionId = localStorage.getItem("sessionId");

    console.log("[EDIT MODE] Loading Projects - Token:", !!token, "SessionId:", !!sessionId);

    if (!token || !sessionId) {
        console.error("[EDIT MODE] Missing authentication credentials");
        loadProjectsFromStorage();
        return;
    }

    try {
        console.log("[EDIT MODE] Fetching from /api/resume/projects");
        const res = await fetch("/api/resume/projects", {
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
            loadProjectsFromStorage();
            return;
        }

        const result = await res.json();
        console.log("[EDIT MODE] API response:", result);
        const entries = result.data || [];

        if (entries.length > 0) {
            console.log("[EDIT MODE] Rendering", entries.length, "entries");
            entries.forEach(entry => {
                renderProjectEntry(entry);
            });
        } else {
            console.log("[EDIT MODE] No entries found, adding empty form");
            addProjectEntry();
        }
    } catch (error) {
        console.error("[EDIT MODE] Fetch error:", error);
        console.log("[EDIT MODE] Falling back to localStorage");
        loadProjectsFromStorage();
    }
}

function loadProjectsFromStorage() {
    const savedData = localStorage.getItem("projectsFormData");
    if (savedData) {
        try {
            const entries = JSON.parse(savedData);
            if (entries.length > 0) {
                entries.forEach(entry => {
                    renderProjectEntry(entry);
                });
            } else {
                addProjectEntry();
            }
        } catch (error) {
            console.error("Error loading saved data:", error);
            addProjectEntry();
        }
    } else {
        addProjectEntry();
    }
}

function addProjectEntry() {
    const entryId = Date.now();
    const html = `
        <div class="project-entry" data-entry-id="${entryId}">
            <div class="entry-header">
                <h3>Project Entry</h3>
                <button type="button" class="remove-btn" onclick="removeProjectEntry(${entryId})">✕ Remove</button>
            </div>
            
            <div class="form-grid">
                <div class="input-group full-width">
                    <label for="projectName_${entryId}">Project Name *</label>
                    <input type="text" class="projectName-field" data-entry-id="${entryId}" placeholder="e.g., E-Commerce Platform, Portfolio Website" required>
                </div>

                <div class="input-group full-width">
                    <label for="description_${entryId}">Description *</label>
                    <textarea class="description-field" data-entry-id="${entryId}" placeholder="Describe what your project does and its key features..." required></textarea>
                </div>

                <div class="input-group full-width">
                    <label for="technologies_${entryId}">Technologies Used *</label>
                    <input type="text" class="technologies-field" data-entry-id="${entryId}" placeholder="e.g., JavaScript, React, Node.js, MongoDB" required>
                </div>

                <div class="input-group">
                    <label for="projectLink_${entryId}">Project Link</label>
                    <input type="url" class="projectLink-field" data-entry-id="${entryId}" placeholder="https://example.com">
                </div>

                <div class="input-group">
                    <label for="githubLink_${entryId}">GitHub Link</label>
                    <input type="url" class="githubLink-field" data-entry-id="${entryId}" placeholder="https://github.com/username/repo">
                </div>

                <div class="input-group">
                    <label for="startDate_${entryId}">Start Date *</label>
                    <input type="date" class="startDate-field" data-entry-id="${entryId}" required>
                </div>

                <div class="input-group">
                    <label for="endDate_${entryId}">End Date</label>
                    <input type="date" class="endDate-field" data-entry-id="${entryId}">
                </div>

                <div class="input-group">
                    <div class="checkbox-group">
                        <input type="checkbox" class="inProgress-field" data-entry-id="${entryId}" id="inProgress_${entryId}">
                        <label for="inProgress_${entryId}">Currently working on this project</label>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.getElementById("projectsEntries").insertAdjacentHTML("beforeend", html);

    const newEntry = document.querySelector(`[data-entry-id="${entryId}"]`);
    newEntry.querySelectorAll("input, textarea").forEach(field => {
        field.addEventListener("input", saveProjectsDataToStorage);
        field.addEventListener("change", saveProjectsDataToStorage);
    });

    const inProgressCheckbox = newEntry.querySelector(`.inProgress-field[data-entry-id="${entryId}"]`);
    const endDateField = newEntry.querySelector(`.endDate-field[data-entry-id="${entryId}"]`);
    inProgressCheckbox.addEventListener("change", function() {
        endDateField.disabled = this.checked;
        endDateField.value = '';
        saveProjectsDataToStorage();
    });
}

function renderProjectEntry(entry) {
    const entryId = entry.entryId || Date.now();
    const isInProgress = entry.inProgress || false;
    const html = `
        <div class="project-entry" data-entry-id="${entryId}">
            <div class="entry-header">
                <h3>Project Entry</h3>
                <button type="button" class="remove-btn" onclick="removeProjectEntry(${entryId})">✕ Remove</button>
            </div>
            
            <div class="form-grid">
                <div class="input-group full-width">
                    <label for="projectName_${entryId}">Project Name *</label>
                    <input type="text" class="projectName-field" data-entry-id="${entryId}" value="${entry.projectName || ''}" placeholder="e.g., E-Commerce Platform, Portfolio Website" required>
                </div>

                <div class="input-group full-width">
                    <label for="description_${entryId}">Description *</label>
                    <textarea class="description-field" data-entry-id="${entryId}" placeholder="Describe what your project does and its key features..." required>${entry.description || ''}</textarea>
                </div>

                <div class="input-group full-width">
                    <label for="technologies_${entryId}">Technologies Used *</label>
                    <input type="text" class="technologies-field" data-entry-id="${entryId}" value="${entry.technologiesUsed || ''}" placeholder="e.g., JavaScript, React, Node.js, MongoDB" required>
                </div>

                <div class="input-group">
                    <label for="projectLink_${entryId}">Project Link</label>
                    <input type="url" class="projectLink-field" data-entry-id="${entryId}" value="${entry.projectLink || ''}" placeholder="https://example.com">
                </div>

                <div class="input-group">
                    <label for="githubLink_${entryId}">GitHub Link</label>
                    <input type="url" class="githubLink-field" data-entry-id="${entryId}" value="${entry.githubLink || ''}" placeholder="https://github.com/username/repo">
                </div>

                <div class="input-group">
                    <label for="startDate_${entryId}">Start Date *</label>
                    <input type="date" class="startDate-field" data-entry-id="${entryId}" value="${formatDateForInput(entry.startDate)}" required>
                </div>

                <div class="input-group">
                    <label for="endDate_${entryId}">End Date</label>
                    <input type="date" class="endDate-field" data-entry-id="${entryId}" value="${formatDateForInput(entry.endDate)}" ${isInProgress ? 'disabled' : ''}>
                </div>

                <div class="input-group">
                    <div class="checkbox-group">
                        <input type="checkbox" class="inProgress-field" data-entry-id="${entryId}" id="inProgress_${entryId}" ${isInProgress ? 'checked' : ''}>
                        <label for="inProgress_${entryId}">Currently working on this project</label>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.getElementById("projectsEntries").insertAdjacentHTML("beforeend", html);

    const newEntry = document.querySelector(`[data-entry-id="${entryId}"]`);
    newEntry.querySelectorAll("input, textarea").forEach(field => {
        field.addEventListener("input", saveProjectsDataToStorage);
        field.addEventListener("change", saveProjectsDataToStorage);
    });

    const inProgressCheckbox = newEntry.querySelector(`.inProgress-field[data-entry-id="${entryId}"]`);
    const endDateField = newEntry.querySelector(`.endDate-field[data-entry-id="${entryId}"]`);
    inProgressCheckbox.addEventListener("change", function() {
        endDateField.disabled = this.checked;
        endDateField.value = '';
        saveProjectsDataToStorage();
    });
}

function removeProjectEntry(entryId) {
    const element = document.querySelector(`.project-entry[data-entry-id="${entryId}"]`);
    if (element) {
        element.remove();
        saveProjectsDataToStorage();
    }
}

function setupAutoSaveListeners() {
    const entryElements = document.querySelectorAll(".project-entry");
    entryElements.forEach(element => {
        element.querySelectorAll("input, textarea").forEach(field => {
            field.addEventListener("input", saveProjectsDataToStorage);
            field.addEventListener("change", saveProjectsDataToStorage);
        });
    });
}

function saveProjectsDataToStorage() {
    const entries = [];
    const entryElements = document.querySelectorAll(".project-entry");
    
    entryElements.forEach(element => {
        const entryId = element.dataset.entryId;
        const entry = {
            entryId: entryId,
            projectName: element.querySelector(`.projectName-field[data-entry-id="${entryId}"]`).value,
            description: element.querySelector(`.description-field[data-entry-id="${entryId}"]`).value,
            technologiesUsed: element.querySelector(`.technologies-field[data-entry-id="${entryId}"]`).value,
            projectLink: element.querySelector(`.projectLink-field[data-entry-id="${entryId}"]`).value,
            githubLink: element.querySelector(`.githubLink-field[data-entry-id="${entryId}"]`).value,
            startDate: element.querySelector(`.startDate-field[data-entry-id="${entryId}"]`).value,
            endDate: element.querySelector(`.endDate-field[data-entry-id="${entryId}"]`).value,
            inProgress: element.querySelector(`.inProgress-field[data-entry-id="${entryId}"]`).checked
        };
        entries.push(entry);
    });
    
    localStorage.setItem("projectsFormData", JSON.stringify(entries));
}

function validateProjectName(projectName) {
    const trimmed = projectName.trim();
    if (trimmed.length < 2) {
        return { valid: false, message: "Project name must be at least 2 characters." };
    }
    if (trimmed.length > 150) {
        return { valid: false, message: "Project name must not exceed 150 characters." };
    }
    if (!/^[a-zA-Z0-9\s,.\-/#&+()]+$/.test(trimmed)) {
        return { valid: false, message: "Project name contains invalid characters." };
    }
    return { valid: true };
}

function validateDescription(description) {
    const trimmed = description.trim();
    if (trimmed.length < 5) {
        return { valid: false, message: "Description must be at least 5 characters." };
    }
    if (trimmed.length > 1000) {
        return { valid: false, message: "Description must not exceed 1000 characters." };
    }
    return { valid: true };
}

function validateTechnologies(technologies) {
    const trimmed = technologies.trim();
    if (trimmed.length < 1) {
        return { valid: false, message: "Technologies used is required." };
    }
    if (trimmed.length > 500) {
        return { valid: false, message: "Technologies list must not exceed 500 characters." };
    }
    return { valid: true };
}

function validateURL(url) {
    if (!url || url.trim() === "") {
        return { valid: true };
    }
    try {
        new URL(url);
        return { valid: true };
    } catch (error) {
        return { valid: false, message: "Please enter a valid URL." };
    }
}

function validateDateRange(startDate, endDate, inProgress) {
    if (!startDate) {
        return { valid: false, message: "Start date is required." };
    }
    
    const start = new Date(startDate);
    const today = new Date();
    
    if (start > today) {
        return { valid: false, message: "Start date cannot be in the future." };
    }
    
    if (!inProgress && endDate) {
        const end = new Date(endDate);
        if (end < start) {
            return { valid: false, message: "End date must be after start date." };
        }
    }
    
    return { valid: true };
}

function validateAllProjectEntries() {
    const entryElements = document.querySelectorAll(".project-entry");
    
    if (entryElements.length === 0) {
        alert("Please add at least one project.");
        return false;
    }

    for (let element of entryElements) {
        const entryId = element.dataset.entryId;
        const projectName = element.querySelector(`.projectName-field[data-entry-id="${entryId}"]`).value.trim();
        const description = element.querySelector(`.description-field[data-entry-id="${entryId}"]`).value.trim();
        const technologies = element.querySelector(`.technologies-field[data-entry-id="${entryId}"]`).value.trim();
        const projectLink = element.querySelector(`.projectLink-field[data-entry-id="${entryId}"]`).value;
        const githubLink = element.querySelector(`.githubLink-field[data-entry-id="${entryId}"]`).value;
        const startDate = element.querySelector(`.startDate-field[data-entry-id="${entryId}"]`).value;
        const endDate = element.querySelector(`.endDate-field[data-entry-id="${entryId}"]`).value;
        const inProgress = element.querySelector(`.inProgress-field[data-entry-id="${entryId}"]`).checked;

        let validation = validateProjectName(projectName);
        if (!validation.valid) {
            alert(validation.message);
            return false;
        }

        validation = validateDescription(description);
        if (!validation.valid) {
            alert(validation.message);
            return false;
        }

        validation = validateTechnologies(technologies);
        if (!validation.valid) {
            alert(validation.message);
            return false;
        }

        if (projectLink) {
            validation = validateURL(projectLink);
            if (!validation.valid) {
                alert(validation.message);
                return false;
            }
        }

        if (githubLink) {
            validation = validateURL(githubLink);
            if (!validation.valid) {
                alert(validation.message);
                return false;
            }
        }

        validation = validateDateRange(startDate, endDate, inProgress);
        if (!validation.valid) {
            alert(validation.message);
            return false;
        }
    }

    return true;
}

async function saveProjects() {
    if (!validateAllProjectEntries()) {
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
    const entryElements = document.querySelectorAll(".project-entry");
    
    entryElements.forEach(element => {
        const entryId = element.dataset.entryId;
        const entry = {
            projectName: element.querySelector(`.projectName-field[data-entry-id="${entryId}"]`).value.trim(),
            description: element.querySelector(`.description-field[data-entry-id="${entryId}"]`).value.trim(),
            technologiesUsed: element.querySelector(`.technologies-field[data-entry-id="${entryId}"]`).value.trim(),
            projectLink: element.querySelector(`.projectLink-field[data-entry-id="${entryId}"]`).value.trim(),
            githubLink: element.querySelector(`.githubLink-field[data-entry-id="${entryId}"]`).value.trim(),
            startDate: element.querySelector(`.startDate-field[data-entry-id="${entryId}"]`).value,
            endDate: element.querySelector(`.endDate-field[data-entry-id="${entryId}"]`).value,
            inProgress: element.querySelector(`.inProgress-field[data-entry-id="${entryId}"]`).checked
        };
        entries.push(entry);
    });

    try {
        const res = await fetch("/api/resume/projects", {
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
            alert(result.message || "Projects saved successfully.");
        } else {
            if (res.status === 401) {
                localStorage.clear();
                window.location.href = "/login/login.html";
                return;
            }
            alert(result.message || "Error saving projects");
        }
    } catch (error) {
        console.error("Error saving projects:", error);
        alert("Something went wrong while saving projects.");
    }
}

function previewProjects() {
    if (!validateAllProjectEntries()) {
        return;
    }

    const entries = [];
    const entryElements = document.querySelectorAll(".project-entry");
    
    entryElements.forEach(element => {
        const entryId = element.dataset.entryId;
        const entry = {
            projectName: element.querySelector(`.projectName-field[data-entry-id="${entryId}"]`).value.trim(),
            description: element.querySelector(`.description-field[data-entry-id="${entryId}"]`).value.trim(),
            technologiesUsed: element.querySelector(`.technologies-field[data-entry-id="${entryId}"]`).value.trim(),
            projectLink: element.querySelector(`.projectLink-field[data-entry-id="${entryId}"]`).value.trim(),
            githubLink: element.querySelector(`.githubLink-field[data-entry-id="${entryId}"]`).value.trim(),
            startDate: element.querySelector(`.startDate-field[data-entry-id="${entryId}"]`).value,
            endDate: element.querySelector(`.endDate-field[data-entry-id="${entryId}"]`).value,
            inProgress: element.querySelector(`.inProgress-field[data-entry-id="${entryId}"]`).checked
        };
        entries.push(entry);
    });

    localStorage.setItem("projectsPreview", JSON.stringify(entries));
    window.location.href = "/resume-create/projects/projectsPreview.html";
}

function nextPage() {
    if (!validateAllProjectEntries()) {
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";
    
    const nextUrl = isEditMode ? 
        "/resume-create/certifications/certifications.html?mode=edit" : 
        "/resume-create/certifications/certifications.html";
    
    window.location.href = nextUrl;
}

function goBack() {

    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";
    
    const backUrl = isEditMode ? 
        "/resume-create/skills/skills.html?mode=edit" : 
        "/resume-create/skills/skills.html";
    
    window.location.href = backUrl;
}
