document.addEventListener("DOMContentLoaded", async function () {
    await protectPage();

    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";

    if (isEditMode) {
        await loadExperienceFromDatabase();
    } else {
        loadExperienceFromStorage();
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
        return `${year}-${month}-${day}`;
    } catch (error) {
        console.error("Error formatting date:", error);
        return '';
    }
}

async function loadExperienceFromDatabase() {
    const token = localStorage.getItem("token");
    const sessionId = localStorage.getItem("sessionId");

    console.log("[EDIT MODE] Loading Experience - Token:", !!token, "SessionId:", !!sessionId);

    if (!token || !sessionId) {
        console.error("[EDIT MODE] Missing authentication credentials");
        loadExperienceFromStorage();
        return;
    }

    try {
        console.log("[EDIT MODE] Fetching from /api/resume/experience");
        const res = await fetch("/api/resume/experience", {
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
            loadExperienceFromStorage();
            return;
        }

        const result = await res.json();
        console.log("[EDIT MODE] API response:", result);
        const entries = result.data || [];

        if (entries.length > 0) {
            console.log("[EDIT MODE] Rendering", entries.length, "entries");
            entries.forEach(entry => {
                renderExperienceEntry(entry);
            });
        } else {
            console.log("[EDIT MODE] No entries found, adding empty form");
            addExperienceEntry();
        }
    } catch (error) {
        console.error("[EDIT MODE] Fetch error:", error);
        console.log("[EDIT MODE] Falling back to localStorage");
        loadExperienceFromStorage();
    }
}
function loadExperienceFromStorage() {
    const savedData = localStorage.getItem("experienceFormData");
    if (savedData) {
        try {
            const entries = JSON.parse(savedData);
            if (entries.length > 0) {
                entries.forEach(entry => {
                    renderExperienceEntry(entry);
                });
            } else {
                addExperienceEntry();
            }
        } catch (error) {
            console.error("Error loading saved data:", error);
            addExperienceEntry();
        }
    } else {
        addExperienceEntry();
    }
}

function addExperienceEntry() {
    const entryId = Date.now();
    const html = `
        <div class="experience-entry" data-entry-id="${entryId}">
            <div class="entry-header">
                <h3>Experience Entry</h3>
                <button type="button" class="remove-btn" onclick="removeExperienceEntry(${entryId})">✕ Remove</button>
            </div>
            
            <div class="form-grid">
                <div class="input-group full-width">
                    <label for="jobTitle_${entryId}">Job Title *</label>
                    <input type="text" class="jobTitle-field" data-entry-id="${entryId}" placeholder="e.g., Software Engineer, Product Manager" required>
                </div>

                <div class="input-group">
                    <label for="company_${entryId}">Company *</label>
                    <input type="text" class="company-field" data-entry-id="${entryId}" placeholder="Company name" required>
                </div>

                <div class="input-group">
                    <label for="location_${entryId}">Location</label>
                    <input type="text" class="location-field" data-entry-id="${entryId}" placeholder="City, Country">
                </div>

                <div class="input-group">
                    <label for="startDate_${entryId}">Start Date *</label>
                    <input type="date" class="startDate-field" data-entry-id="${entryId}" required>
                </div>

                <div class="input-group">
                    <label for="endDate_${entryId}">End Date</label>
                    <input type="date" class="endDate-field" data-entry-id="${entryId}">
                </div>

                <div class="input-group full-width checkbox-group">
                    <label>
                        <input type="checkbox" class="currentlyWorking-field" data-entry-id="${entryId}" onchange="toggleEndDate(${entryId})">
                        <span>Currently Working Here</span>
                    </label>
                </div>

                <div class="input-group full-width">
                    <label for="description_${entryId}">Job Description</label>
                    <textarea class="description-field" data-entry-id="${entryId}" placeholder="Describe your responsibilities and achievements..."></textarea>
                </div>
            </div>
        </div>
    `;

    document.getElementById("experienceEntries").insertAdjacentHTML("beforeend", html);
    
    // Setup listeners for new entry
    const newEntry = document.querySelector(`[data-entry-id="${entryId}"]`);
    newEntry.querySelectorAll("input, textarea, select").forEach(field => {
        field.addEventListener("input", saveExperienceDataToStorage);
        field.addEventListener("change", saveExperienceDataToStorage);
    });
}

function renderExperienceEntry(entry) {
    const entryId = entry.entryId || Date.now();
    const html = `
        <div class="experience-entry" data-entry-id="${entryId}">
            <div class="entry-header">
                <h3>Experience Entry</h3>
                <button type="button" class="remove-btn" onclick="removeExperienceEntry(${entryId})">✕ Remove</button>
            </div>
            
            <div class="form-grid">
                <div class="input-group full-width">
                    <label for="jobTitle_${entryId}">Job Title *</label>
                    <input type="text" class="jobTitle-field" data-entry-id="${entryId}" value="${entry.jobTitle || ''}" placeholder="e.g., Software Engineer, Product Manager" required>
                </div>

                <div class="input-group">
                    <label for="company_${entryId}">Company *</label>
                    <input type="text" class="company-field" data-entry-id="${entryId}" value="${entry.company || ''}" placeholder="Company name" required>
                </div>

                <div class="input-group">
                    <label for="location_${entryId}">Location</label>
                    <input type="text" class="location-field" data-entry-id="${entryId}" value="${entry.location || ''}" placeholder="City, Country">
                </div>

                <div class="input-group">
                    <label for="startDate_${entryId}">Start Date *</label>
                    <input type="date" class="startDate-field" data-entry-id="${entryId}" value="${formatDateForInput(entry.startDate)}" required>
                </div>

                <div class="input-group">
                    <label for="endDate_${entryId}">End Date</label>
                    <input type="date" class="endDate-field" data-entry-id="${entryId}" value="${formatDateForInput(entry.endDate)}" ${entry.currentlyWorking ? 'disabled' : ''}>
                </div>

                <div class="input-group full-width checkbox-group">
                    <label>
                        <input type="checkbox" class="currentlyWorking-field" data-entry-id="${entryId}" ${entry.currentlyWorking ? 'checked' : ''} onchange="toggleEndDate(${entryId})">
                        <span>Currently Working Here</span>
                    </label>
                </div>

                <div class="input-group full-width">
                    <label for="description_${entryId}">Job Description</label>
                    <textarea class="description-field" data-entry-id="${entryId}" placeholder="Describe your responsibilities and achievements...">${entry.description || ''}</textarea>
                </div>
            </div>
        </div>
    `;

    document.getElementById("experienceEntries").insertAdjacentHTML("beforeend", html);
    const newEntry = document.querySelector(`[data-entry-id="${entryId}"]`);
    newEntry.querySelectorAll("input, textarea, select").forEach(field => {
        field.addEventListener("input", saveExperienceDataToStorage);
        field.addEventListener("change", saveExperienceDataToStorage);
    });
}

function removeExperienceEntry(entryId) {
    const element = document.querySelector(`.experience-entry[data-entry-id="${entryId}"]`);
    if (element) {
        element.remove();
        saveExperienceDataToStorage();
    }
}

function toggleEndDate(entryId) {
    const endDateField = document.querySelector(`.endDate-field[data-entry-id="${entryId}"]`);
    const currentlyWorkingField = document.querySelector(`.currentlyWorking-field[data-entry-id="${entryId}"]`);
    
    if (currentlyWorkingField.checked) {
        endDateField.disabled = true;
        endDateField.value = "";
    } else {
        endDateField.disabled = false;
    }
    saveExperienceDataToStorage();
}

function setupAutoSaveListeners() {
    const entryElements = document.querySelectorAll(".experience-entry");
    entryElements.forEach(element => {
        element.querySelectorAll("input, textarea, select").forEach(field => {
            field.addEventListener("input", saveExperienceDataToStorage);
            field.addEventListener("change", saveExperienceDataToStorage);
        });
    });
}

function saveExperienceDataToStorage() {
    const entries = [];
    const entryElements = document.querySelectorAll(".experience-entry");
    
    entryElements.forEach(element => {
        const entryId = element.dataset.entryId;
        const entry = {
            entryId: entryId,
            jobTitle: element.querySelector(`.jobTitle-field[data-entry-id="${entryId}"]`).value,
            company: element.querySelector(`.company-field[data-entry-id="${entryId}"]`).value,
            location: element.querySelector(`.location-field[data-entry-id="${entryId}"]`).value,
            startDate: element.querySelector(`.startDate-field[data-entry-id="${entryId}"]`).value,
            endDate: element.querySelector(`.endDate-field[data-entry-id="${entryId}"]`).value,
            currentlyWorking: element.querySelector(`.currentlyWorking-field[data-entry-id="${entryId}"]`).checked,
            description: element.querySelector(`.description-field[data-entry-id="${entryId}"]`).value
        };
        entries.push(entry);
    });
    
    localStorage.setItem("experienceFormData", JSON.stringify(entries));
}

function validateJobTitle(jobTitle) {
    const trimmed = jobTitle.trim();
    if (trimmed.length < 2) {
        return { valid: false, message: "Job title must be at least 2 characters." };
    }
    if (trimmed.length > 100) {
        return { valid: false, message: "Job title must not exceed 100 characters." };
    }
    if (!/^[a-zA-Z0-9\s,.\-/'&()]+$/.test(trimmed)) {
        return { valid: false, message: "Job title contains invalid characters." };
    }
    return { valid: true };
}

function validateCompany(company) {
    const trimmed = company.trim();
    if (trimmed.length < 2) {
        return { valid: false, message: "Company name must be at least 2 characters." };
    }
    if (trimmed.length > 150) {
        return { valid: false, message: "Company name must not exceed 150 characters." };
    }
    if (!/^[a-zA-Z0-9\s,.\-/'&()]+$/.test(trimmed)) {
        return { valid: false, message: "Company name contains invalid characters." };
    }
    return { valid: true };
}

function validateDate(date) {
    if (!date) {
        return { valid: false, message: "Date is required." };
    }
    const selectedDate = new Date(date);
    const today = new Date();
    if (selectedDate > today) {
        return { valid: false, message: "Date cannot be in the future." };
    }
    return { valid: true };
}

function validateDateRange(startDate, endDate, currentlyWorking) {
    if (currentlyWorking) return { valid: true };
    
    if (!endDate) {
        return { valid: false, message: "End date is required if not currently working." };
    }
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start > end) {
        return { valid: false, message: "End date must be after start date." };
    }
    return { valid: true };
}

function validateAllExperienceEntries() {
    const entryElements = document.querySelectorAll(".experience-entry");
    
    if (entryElements.length === 0) {
        alert("Please add at least one experience entry.");
        return false;
    }

    for (let element of entryElements) {
        const entryId = element.dataset.entryId;
        const jobTitle = element.querySelector(`.jobTitle-field[data-entry-id="${entryId}"]`).value.trim();
        const company = element.querySelector(`.company-field[data-entry-id="${entryId}"]`).value.trim();
        const startDate = element.querySelector(`.startDate-field[data-entry-id="${entryId}"]`).value;
        const endDate = element.querySelector(`.endDate-field[data-entry-id="${entryId}"]`).value;
        const currentlyWorking = element.querySelector(`.currentlyWorking-field[data-entry-id="${entryId}"]`).checked;

        let validation = validateJobTitle(jobTitle);
        if (!validation.valid) {
            alert(validation.message);
            return false;
        }

        validation = validateCompany(company);
        if (!validation.valid) {
            alert(validation.message);
            return false;
        }

        validation = validateDate(startDate);
        if (!validation.valid) {
            alert("Start date: " + validation.message);
            return false;
        }

        if (!currentlyWorking) {
            validation = validateDate(endDate);
            if (!validation.valid) {
                alert("End date: " + validation.message);
                return false;
            }
        }

        validation = validateDateRange(startDate, endDate, currentlyWorking);
        if (!validation.valid) {
            alert(validation.message);
            return false;
        }
    }

    return true;
}

async function saveExperience() {
    if (!validateAllExperienceEntries()) {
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
    const entryElements = document.querySelectorAll(".experience-entry");
    
    entryElements.forEach(element => {
        const entryId = element.dataset.entryId;
        const entry = {
            jobTitle: element.querySelector(`.jobTitle-field[data-entry-id="${entryId}"]`).value.trim(),
            company: element.querySelector(`.company-field[data-entry-id="${entryId}"]`).value.trim(),
            location: element.querySelector(`.location-field[data-entry-id="${entryId}"]`).value.trim(),
            startDate: element.querySelector(`.startDate-field[data-entry-id="${entryId}"]`).value,
            endDate: element.querySelector(`.endDate-field[data-entry-id="${entryId}"]`).value,
            currentlyWorking: element.querySelector(`.currentlyWorking-field[data-entry-id="${entryId}"]`).checked,
            description: element.querySelector(`.description-field[data-entry-id="${entryId}"]`).value.trim()
        };
        entries.push(entry);
    });

    try {
        const res = await fetch("/api/resume/experience", {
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
            alert(result.message || "Experience information saved successfully.");
        } else {
            if (res.status === 401) {
                localStorage.clear();
                window.location.href = "/login/login.html";
                return;
            }
            alert(result.message || "Error saving experience data");
        }
    } catch (error) {
        console.error("Error saving experience data:", error);
        alert("Something went wrong while saving experience information.");
    }
}

function previewExperience() {
    if (!validateAllExperienceEntries()) {
        return;
    }

    const entries = [];
    const entryElements = document.querySelectorAll(".experience-entry");
    
    entryElements.forEach(element => {
        const entryId = element.dataset.entryId;
        const entry = {
            jobTitle: element.querySelector(`.jobTitle-field[data-entry-id="${entryId}"]`).value.trim(),
            company: element.querySelector(`.company-field[data-entry-id="${entryId}"]`).value.trim(),
            location: element.querySelector(`.location-field[data-entry-id="${entryId}"]`).value.trim(),
            startDate: element.querySelector(`.startDate-field[data-entry-id="${entryId}"]`).value,
            endDate: element.querySelector(`.endDate-field[data-entry-id="${entryId}"]`).value,
            currentlyWorking: element.querySelector(`.currentlyWorking-field[data-entry-id="${entryId}"]`).checked,
            description: element.querySelector(`.description-field[data-entry-id="${entryId}"]`).value.trim()
        };
        entries.push(entry);
    });

    localStorage.setItem("experiencePreview", JSON.stringify(entries));
    window.location.href = "/resume-create/experience/experiencePreview.html";
}

function nextPage() {
    if (!validateAllExperienceEntries()) {
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";
    
    const nextUrl = isEditMode ? 
        "/resume-create/skills/skills.html?mode=edit" : 
        "/resume-create/skills/skills.html";
    
    window.location.href = nextUrl;
}

function goBack() {
    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";
    
    const backUrl = isEditMode ? 
        "/resume-create/education/education.html?mode=edit" : 
        "/resume-create/education/education.html";
    
    window.location.href = backUrl;
}
