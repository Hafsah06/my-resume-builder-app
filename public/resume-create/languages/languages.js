document.addEventListener("DOMContentLoaded", async function () {
    await protectPage();
    
    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";
    
    if (isEditMode) {
        await loadLanguagesFromDatabase();
    } else {
        loadLanguagesFromStorage();
    }
    
    setupAutoSaveListeners();
});

async function loadLanguagesFromDatabase() {
    const token = localStorage.getItem("token");
    const sessionId = localStorage.getItem("sessionId");

    console.log("[EDIT MODE] Loading Languages - Token:", !!token, "SessionId:", !!sessionId);

    if (!token || !sessionId) {
        console.error("[EDIT MODE] Missing authentication credentials");
        loadLanguagesFromStorage();
        return;
    }

    try {
        console.log("[EDIT MODE] Fetching from /api/resume/languages");
        const res = await fetch("/api/resume/languages", {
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
            loadLanguagesFromStorage();
            return;
        }

        const result = await res.json();
        console.log("[EDIT MODE] API response:", result);
        const entries = result.data || [];

        if (entries.length > 0) {
            console.log("[EDIT MODE] Rendering", entries.length, "entries");
            entries.forEach(entry => {
                renderLanguageEntry(entry);
            });
        } else {
            console.log("[EDIT MODE] No entries found, adding empty form");
            addLanguageEntry();
        }
    } catch (error) {
        console.error("[EDIT MODE] Fetch error:", error);
        console.log("[EDIT MODE] Falling back to localStorage");
        loadLanguagesFromStorage();
    }
}

function loadLanguagesFromStorage() {
    const savedData = localStorage.getItem("languagesFormData");
    if (savedData) {
        try {
            const entries = JSON.parse(savedData);
            if (entries.length > 0) {
                entries.forEach(entry => {
                    renderLanguageEntry(entry);
                });
            } else {
                addLanguageEntry();
            }
        } catch (error) {
            console.error("Error loading saved data:", error);
            addLanguageEntry();
        }
    } else {
        addLanguageEntry();
    }
}

function addLanguageEntry() {
    const entryId = Date.now();
    const html = `
        <div class="language-entry" data-entry-id="${entryId}">
            <div class="entry-header">
                <h3>Language Entry</h3>
                <button type="button" class="remove-btn" onclick="removeLanguageEntry(${entryId})">✕ Remove</button>
            </div>
            
            <div class="form-grid">
                <div class="input-group full-width">
                    <label for="langName_${entryId}">Language Name *</label>
                    <input type="text" class="langName-field" data-entry-id="${entryId}" placeholder="e.g., English, Spanish, Mandarin" required>
                </div>

                <div class="input-group">
                    <label for="proficiency_${entryId}">Proficiency Level *</label>
                    <select class="proficiency-field" data-entry-id="${entryId}" required>
                        <option value="" disabled selected>Select proficiency level</option>
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                        <option value="fluent">Fluent</option>
                        <option value="native">Native</option>
                    </select>
                </div>
            </div>
        </div>
    `;

    document.getElementById("languagesEntries").insertAdjacentHTML("beforeend", html);
    
    const newEntry = document.querySelector(`[data-entry-id="${entryId}"]`);
    newEntry.querySelectorAll("input, select").forEach(field => {
        field.addEventListener("input", saveLanguagesDataToStorage);
        field.addEventListener("change", saveLanguagesDataToStorage);
    });
}

function renderLanguageEntry(entry) {
    const entryId = entry.entryId || Date.now();
    const html = `
        <div class="language-entry" data-entry-id="${entryId}">
            <div class="entry-header">
                <h3>Language Entry</h3>
                <button type="button" class="remove-btn" onclick="removeLanguageEntry(${entryId})">✕ Remove</button>
            </div>
            
            <div class="form-grid">
                <div class="input-group full-width">
                    <label for="langName_${entryId}">Language Name *</label>
                    <input type="text" class="langName-field" data-entry-id="${entryId}" value="${entry.languageName || ''}" placeholder="e.g., English, Spanish, Mandarin" required>
                </div>

                <div class="input-group">
                    <label for="proficiency_${entryId}">Proficiency Level *</label>
                    <select class="proficiency-field" data-entry-id="${entryId}" required>
                        <option value="" disabled selected>Select proficiency level</option>
                        <option value="beginner" ${entry.proficiency === 'beginner' ? 'selected' : ''}>Beginner</option>
                        <option value="intermediate" ${entry.proficiency === 'intermediate' ? 'selected' : ''}>Intermediate</option>
                        <option value="advanced" ${entry.proficiency === 'advanced' ? 'selected' : ''}>Advanced</option>
                        <option value="fluent" ${entry.proficiency === 'fluent' ? 'selected' : ''}>Fluent</option>
                        <option value="native" ${entry.proficiency === 'native' ? 'selected' : ''}>Native</option>
                    </select>
                </div>
            </div>
        </div>
    `;

    document.getElementById("languagesEntries").insertAdjacentHTML("beforeend", html);

    const newEntry = document.querySelector(`[data-entry-id="${entryId}"]`);
    newEntry.querySelectorAll("input, select").forEach(field => {
        field.addEventListener("input", saveLanguagesDataToStorage);
        field.addEventListener("change", saveLanguagesDataToStorage);
    });
}

function removeLanguageEntry(entryId) {
    const element = document.querySelector(`.language-entry[data-entry-id="${entryId}"]`);
    if (element) {
        element.remove();
        saveLanguagesDataToStorage();
    }
}

function setupAutoSaveListeners() {
    const entryElements = document.querySelectorAll(".language-entry");
    entryElements.forEach(element => {
        element.querySelectorAll("input, select").forEach(field => {
            field.addEventListener("input", saveLanguagesDataToStorage);
            field.addEventListener("change", saveLanguagesDataToStorage);
        });
    });
}

function saveLanguagesDataToStorage() {
    const entries = [];
    const entryElements = document.querySelectorAll(".language-entry");
    
    entryElements.forEach(element => {
        const entryId = element.dataset.entryId;
        const entry = {
            entryId: entryId,
            languageName: element.querySelector(`.langName-field[data-entry-id="${entryId}"]`).value,
            proficiency: element.querySelector(`.proficiency-field[data-entry-id="${entryId}"]`).value
        };
        entries.push(entry);
    });
    
    localStorage.setItem("languagesFormData", JSON.stringify(entries));
}

function validateLanguageName(languageName) {
    const trimmed = languageName.trim();
    if (trimmed.length < 2) {
        return { valid: false, message: "Language name must be at least 2 characters." };
    }
    if (trimmed.length > 100) {
        return { valid: false, message: "Language name must not exceed 100 characters." };
    }
    if (!/^[a-zA-Z\s\-&()]+$/.test(trimmed)) {
        return { valid: false, message: "Language name contains invalid characters." };
    }
    return { valid: true };
}

function validateProficiency(proficiency) {
    const validLevels = ["beginner", "intermediate", "advanced", "fluent", "native"];
    if (!proficiency || !validLevels.includes(proficiency)) {
        return { valid: false, message: "Please select a valid proficiency level." };
    }
    return { valid: true };
}

function validateAllLanguageEntries() {
    const entryElements = document.querySelectorAll(".language-entry");
    
    if (entryElements.length === 0) {
        alert("Please add at least one language.");
        return false;
    }

    for (let element of entryElements) {
        const entryId = element.dataset.entryId;
        const languageName = element.querySelector(`.langName-field[data-entry-id="${entryId}"]`).value.trim();
        const proficiency = element.querySelector(`.proficiency-field[data-entry-id="${entryId}"]`).value;

        let validation = validateLanguageName(languageName);
        if (!validation.valid) {
            alert(validation.message);
            return false;
        }

        validation = validateProficiency(proficiency);
        if (!validation.valid) {
            alert(validation.message);
            return false;
        }
    }

    return true;
}

async function saveLanguages() {
    if (!validateAllLanguageEntries()) {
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
    const entryElements = document.querySelectorAll(".language-entry");
    
    entryElements.forEach(element => {
        const entryId = element.dataset.entryId;
        const entry = {
            languageName: element.querySelector(`.langName-field[data-entry-id="${entryId}"]`).value.trim(),
            proficiency: element.querySelector(`.proficiency-field[data-entry-id="${entryId}"]`).value
        };
        entries.push(entry);
    });

    try {
        const res = await fetch("/api/resume/languages", {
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
            alert(result.message || "Languages saved successfully.");
        } else {
            if (res.status === 401) {
                localStorage.clear();
                window.location.href = "/login/login.html";
                return;
            }
            alert(result.message || "Error saving languages");
        }
    } catch (error) {
        console.error("Error saving languages:", error);
        alert("Something went wrong while saving languages.");
    }
}

function previewLanguages() {
    if (!validateAllLanguageEntries()) {
        return;
    }

    const entries = [];
    const entryElements = document.querySelectorAll(".language-entry");
    
    entryElements.forEach(element => {
        const entryId = element.dataset.entryId;
        const entry = {
            languageName: element.querySelector(`.langName-field[data-entry-id="${entryId}"]`).value.trim(),
            proficiency: element.querySelector(`.proficiency-field[data-entry-id="${entryId}"]`).value
        };
        entries.push(entry);
    });

    localStorage.setItem("languagesPreview", JSON.stringify(entries));
    window.location.href = "/resume-create/languages/languagesPreview.html";
}

function nextPage() {
    if (!validateAllLanguageEntries()) {
        return;
    }
    window.location.href = "/dashboard/dashboard.html";
}

function goBack() {
    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";
    
    const backUrl = isEditMode ? 
        "/resume-create/certifications/certifications.html?mode=edit" : 
        "/resume-create/certifications/certifications.html";
    
    window.location.href = backUrl;
}
