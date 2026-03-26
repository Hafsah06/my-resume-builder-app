document.addEventListener("DOMContentLoaded", async function () {
    await protectPage();

    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";
    
    if (isEditMode) {
        await loadEducationFromDatabase();
    } else {
        loadEducationFromStorage();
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

async function loadEducationFromDatabase() {
    const token = localStorage.getItem("token");
    const sessionId = localStorage.getItem("sessionId");

    console.log("[EDIT MODE] Loading Education - Token:", !!token, "SessionId:", !!sessionId);

    if (!token || !sessionId) {
        console.error("[EDIT MODE] Missing authentication credentials");
        loadEducationFromStorage();
        return;
    }

    try {
        console.log("[EDIT MODE] Fetching from /api/resume/education");
        const res = await fetch("/api/resume/education", {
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
            loadEducationFromStorage();
            return;
        }

        const result = await res.json();
        console.log("[EDIT MODE] API response:", result);
        const entries = result.data || [];

        if (entries.length > 0) {
            console.log("[EDIT MODE] Rendering", entries.length, "entries");
            entries.forEach(entry => {
                renderEducationEntry(entry);
            });
        } else {
            console.log("[EDIT MODE] No entries found, adding empty form");
            addEducationEntry();
        }
    } catch (error) {
        console.error("[EDIT MODE] Fetch error:", error);
        console.log("[EDIT MODE] Falling back to localStorage");
        loadEducationFromStorage();
    }
}

function loadEducationFromStorage() {
    const savedData = localStorage.getItem("educationFormData");
    if (savedData) {
        try {
            const entries = JSON.parse(savedData);
            if (entries.length > 0) {
                entries.forEach(entry => {
                    renderEducationEntry(entry);
                });
            } else {
                addEducationEntry();
            }
        } catch (error) {
            console.error("Error loading saved data:", error);
            addEducationEntry();
        }
    } else {
        addEducationEntry();
    }
}

function addEducationEntry() {
    const entryId = Date.now();
    const html = `
        <div class="education-entry" data-entry-id="${entryId}">
            <div class="entry-header">
                <h3>Education Entry</h3>
                <button type="button" class="remove-btn" onclick="removeEducationEntry(${entryId})">✕ Remove</button>
            </div>
            
            <div class="form-grid">
                <div class="input-group full-width">
                    <label for="degree_${entryId}">Degree *</label>
                    <select class="degree-field" data-entry-id="${entryId}" required>
                        <option value="" disabled selected>Select your degree</option>
                        <option value="ssc">SSC</option>
                        <option value="hssc">HSSC</option>
                        <option value="bachelors">Bachelors</option>
                        <option value="masters">Masters</option>
                        <option value="phd">PhD</option>
                    </select>
                </div>

                <div class="input-group full-width">
                    <label for="institution_${entryId}">Institution *</label>
                    <input type="text" class="institution-field" data-entry-id="${entryId}" placeholder="University/College name" required>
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
                        <input type="checkbox" class="ongoing-field" data-entry-id="${entryId}" onchange="toggleEndDate(${entryId})">
                        <span>Currently Studying / Ongoing</span>
                    </label>
                </div>

                <div class="input-group full-width">
                    <label for="marks_${entryId}">Marks / CGPA *</label>
                    <input type="text" class="marks-field" data-entry-id="${entryId}" placeholder="e.g., 3.8 or 85%" required>
                </div>
            </div>
        </div>
    `;

    document.getElementById("educationEntries").insertAdjacentHTML("beforeend", html);

    const newEntry = document.querySelector(`[data-entry-id="${entryId}"]`);
    newEntry.querySelectorAll("input, select, textarea").forEach(field => {
        field.addEventListener("input", saveEducationDataToStorage);
        field.addEventListener("change", saveEducationDataToStorage);
    });
}

function renderEducationEntry(entry) {
    const entryId = entry.entryId || Date.now();
    const html = `
        <div class="education-entry" data-entry-id="${entryId}">
            <div class="entry-header">
                <h3>Education Entry</h3>
            <button type="button" class="remove-btn" onclick="removeEducationEntry(${entryId})">✕ Remove</button>
        </div>
        
        <div class="form-grid">
                <div class="input-group full-width">
                    <label for="degree_${entryId}">Degree *</label>
                    <select class="degree-field" data-entry-id="${entryId}" required>
                        <option value="" disabled selected>Select your degree</option>
                        <option value="ssc" ${entry.degree === 'ssc' ? 'selected' : ''}>SSC</option>
                        <option value="hssc" ${entry.degree === 'hssc' ? 'selected' : ''}>HSSC</option>
                        <option value="bachelors" ${entry.degree === 'bachelors' ? 'selected' : ''}>Bachelors</option>
                        <option value="masters" ${entry.degree === 'masters' ? 'selected' : ''}>Masters</option>
                        <option value="phd" ${entry.degree === 'phd' ? 'selected' : ''}>PhD</option>
                    </select>
                </div>

                <div class="input-group full-width">
                    <label for="institution_${entryId}">Institution *</label>
                    <input type="text" class="institution-field" data-entry-id="${entryId}" value="${entry.institution || ''}" placeholder="University/College name" required>
                </div>

                <div class="input-group">
                    <label for="startDate_${entryId}">Start Date *</label>
                    <input type="date" class="startDate-field" data-entry-id="${entryId}" value="${formatDateForInput(entry.startDate)}" required>
                </div>

                <div class="input-group">
                    <label for="endDate_${entryId}">End Date</label>
                    <input type="date" class="endDate-field" data-entry-id="${entryId}" value="${formatDateForInput(entry.endDate)}" ${entry.ongoing ? 'disabled' : ''}>
                </div>

                <div class="input-group full-width checkbox-group">
                    <label>
                        <input type="checkbox" class="ongoing-field" data-entry-id="${entryId}" ${entry.ongoing ? 'checked' : ''} onchange="toggleEndDate(${entryId})">
                        <span>Currently Studying / Ongoing</span>
                    </label>
                </div>

                <div class="input-group full-width">
                    <label for="marks_${entryId}">Marks / CGPA *</label>
                    <input type="text" class="marks-field" data-entry-id="${entryId}" value="${entry.marks || ''}" placeholder="e.g., 3.8 or 85%" required>
                </div>
            </div>
        </div>
    `;

    document.getElementById("educationEntries").insertAdjacentHTML("beforeend", html);

    const newEntry = document.querySelector(`[data-entry-id="${entryId}"]`);
    newEntry.querySelectorAll("input, select, textarea").forEach(field => {
        field.addEventListener("input", saveEducationDataToStorage);
        field.addEventListener("change", saveEducationDataToStorage);
    });
}

function removeEducationEntry(entryId) {
    const entry = document.querySelector(`[data-entry-id="${entryId}"]`);
    if (entry) {
        entry.remove();
        saveEducationDataToStorage();
    }
}

function toggleEndDate(entryId) {
    const ongoing = document.querySelector(`.ongoing-field[data-entry-id="${entryId}"]`).checked;
    const endDateField = document.querySelector(`.endDate-field[data-entry-id="${entryId}"]`);
    
    if (ongoing) {
        endDateField.disabled = true;
        endDateField.value = "";
    } else {
        endDateField.disabled = false;
    }
    saveEducationDataToStorage();
}

function setupAutoSaveListeners() {
    document.addEventListener("input", function(e) {
        if (e.target.classList.contains("degree-field") || 
            e.target.classList.contains("institution-field") ||
            e.target.classList.contains("startDate-field") ||
            e.target.classList.contains("endDate-field") ||
            e.target.classList.contains("marks-field")) {
            saveEducationDataToStorage();
        }
    });
}

function saveEducationDataToStorage() {
    const entries = [];
    const entryElements = document.querySelectorAll(".education-entry");
    
    entryElements.forEach(element => {
        const entryId = element.dataset.entryId;
        const entry = {
            entryId: entryId,
            degree: element.querySelector(`.degree-field[data-entry-id="${entryId}"]`).value,
            institution: element.querySelector(`.institution-field[data-entry-id="${entryId}"]`).value,
            startDate: element.querySelector(`.startDate-field[data-entry-id="${entryId}"]`).value,
            endDate: element.querySelector(`.endDate-field[data-entry-id="${entryId}"]`).value,
            ongoing: element.querySelector(`.ongoing-field[data-entry-id="${entryId}"]`).checked,
            marks: element.querySelector(`.marks-field[data-entry-id="${entryId}"]`).value
        };
        entries.push(entry);
    });
    
    localStorage.setItem("educationFormData", JSON.stringify(entries));
}

function validateDegree(degree) {
    if (!degree || degree === "") {
        return { valid: false, message: "Please select a degree." };
    }
    return { valid: true };
}

function validateInstitution(institution) {
    const trimmed = institution.trim();
    if (trimmed.length < 2) {
        return { valid: false, message: "Institution name must be at least 2 characters." };
    }
    if (trimmed.length > 150) {
        return { valid: false, message: "Institution name must not exceed 150 characters." };
    }
    if (!/^[a-zA-Z0-9\s,.\-/'&()]+$/.test(trimmed)) {
        return { valid: false, message: "Institution name contains invalid characters." };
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

function validateDateRange(startDate, endDate, ongoing) {
    if (ongoing) return { valid: true };
    
    if (!endDate) {
        return { valid: false, message: "End date is required if not ongoing." };
    }
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start > end) {
        return { valid: false, message: "End date must be after start date." };
    }
    return { valid: true };
}

function validateMarks(marks) {
    const trimmed = marks.trim();
    if (!trimmed) {
        return { valid: false, message: "Marks/CGPA is required." };
    }
    if (!/^[\d.]+(\s*[-\/]\s*[\d.]+)?(\s*out of\s*[\d.]+)?$/i.test(trimmed)) {
        return { valid: false, message: "Enter a valid marks format (e.g., 85.5, 3.8/4.0, 85 out of 100)." };
    }
    return { valid: true };
}

function validateAllEducationEntries() {
    const entryElements = document.querySelectorAll(".education-entry");
    
    if (entryElements.length === 0) {
        alert("Please add at least one education entry.");
        return false;
    }

    for (let element of entryElements) {
        const entryId = element.dataset.entryId;
        const degree = element.querySelector(`.degree-field[data-entry-id="${entryId}"]`).value;
        const institution = element.querySelector(`.institution-field[data-entry-id="${entryId}"]`).value.trim();
        const startDate = element.querySelector(`.startDate-field[data-entry-id="${entryId}"]`).value;
        const endDate = element.querySelector(`.endDate-field[data-entry-id="${entryId}"]`).value;
        const ongoing = element.querySelector(`.ongoing-field[data-entry-id="${entryId}"]`).checked;
        const marks = element.querySelector(`.marks-field[data-entry-id="${entryId}"]`).value.trim();

        let validation = validateDegree(degree);
        if (!validation.valid) {
            alert(validation.message);
            return false;
        }

        validation = validateInstitution(institution);
        if (!validation.valid) {
            alert(validation.message);
            return false;
        }

        validation = validateDate(startDate);
        if (!validation.valid) {
            alert("Start date: " + validation.message);
            return false;
        }

        if (!ongoing) {
            validation = validateDate(endDate);
            if (!validation.valid) {
                alert("End date: " + validation.message);
                return false;
            }
        }

        validation = validateDateRange(startDate, endDate, ongoing);
        if (!validation.valid) {
            alert(validation.message);
            return false;
        }

        validation = validateMarks(marks);
        if (!validation.valid) {
            alert(validation.message);
            return false;
        }
    }

    return true;
}

async function saveEducation() {
    if (!validateAllEducationEntries()) {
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
    const entryElements = document.querySelectorAll(".education-entry");
    
    entryElements.forEach(element => {
        const entryId = element.dataset.entryId;
        const entry = {
            degree: element.querySelector(`.degree-field[data-entry-id="${entryId}"]`).value,
            institution: element.querySelector(`.institution-field[data-entry-id="${entryId}"]`).value.trim(),
            startDate: element.querySelector(`.startDate-field[data-entry-id="${entryId}"]`).value,
            endDate: element.querySelector(`.endDate-field[data-entry-id="${entryId}"]`).value,
            ongoing: element.querySelector(`.ongoing-field[data-entry-id="${entryId}"]`).checked,
            marks: element.querySelector(`.marks-field[data-entry-id="${entryId}"]`).value.trim()
        };
        entries.push(entry);
    });

    try {
        const res = await fetch("/api/resume/education", {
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
            alert(result.message || "Education information saved successfully.");
        } else {
            if (res.status === 401) {
                localStorage.clear();
                window.location.href = "/login/login.html";
                return;
            }
            alert(result.message || "Error saving education data");
        }
    } catch (error) {
        console.error("Error saving education data:", error);
        alert("Something went wrong while saving education information.");
    }
}

function previewEducation() {
    if (!validateAllEducationEntries()) {
        return;
    }

    const entries = [];
    const entryElements = document.querySelectorAll(".education-entry");
    
    entryElements.forEach(element => {
        const entryId = element.dataset.entryId;
        const entry = {
            degree: element.querySelector(`.degree-field[data-entry-id="${entryId}"]`).value,
            institution: element.querySelector(`.institution-field[data-entry-id="${entryId}"]`).value.trim(),
            startDate: element.querySelector(`.startDate-field[data-entry-id="${entryId}"]`).value,
            endDate: element.querySelector(`.endDate-field[data-entry-id="${entryId}"]`).value,
            ongoing: element.querySelector(`.ongoing-field[data-entry-id="${entryId}"]`).checked,
            marks: element.querySelector(`.marks-field[data-entry-id="${entryId}"]`).value.trim()
        };
        entries.push(entry);
    });

    localStorage.setItem("educationPreview", JSON.stringify(entries));
    window.location.href = "/resume-create/education/educationPreview.html";
}

function nextPage() {
    if (!validateAllEducationEntries()) {
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";
    
    const nextUrl = isEditMode ? 
        "/resume-create/experience/experience.html?mode=edit" : 
        "/resume-create/experience/experience.html";
    
    window.location.href = nextUrl;
}

function goBack() {
    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";
    
    const backUrl = isEditMode ? 
        "/resume-create/personal-info/personalInfo.html?mode=edit" : 
        "/resume-create/personal-info/personalInfo.html";
    
    window.location.href = backUrl;
}