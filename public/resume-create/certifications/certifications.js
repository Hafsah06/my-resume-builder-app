document.addEventListener("DOMContentLoaded", async function () {
    await protectPage();
    
    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";
    
    if (isEditMode) {
        await loadCertificationsFromDatabase();
    } else {
        loadCertificationsFromStorage();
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

async function loadCertificationsFromDatabase() {
    const token = localStorage.getItem("token");
    const sessionId = localStorage.getItem("sessionId");

    console.log("[EDIT MODE] Loading Certifications - Token:", !!token, "SessionId:", !!sessionId);

    if (!token || !sessionId) {
        console.error("[EDIT MODE] Missing authentication credentials");
        loadCertificationsFromStorage();
        return;
    }

    try {
        console.log("[EDIT MODE] Fetching from /api/resume/certifications");
        const res = await fetch("/api/resume/certifications", {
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
            loadCertificationsFromStorage();
            return;
        }

        const result = await res.json();
        console.log("[EDIT MODE] API response:", result);
        const entries = result.data || [];

        if (entries.length > 0) {
            console.log("[EDIT MODE] Rendering", entries.length, "entries");
            entries.forEach(entry => {
                renderCertificationEntry(entry);
            });
        } else {
            console.log("[EDIT MODE] No entries found, adding empty form");
            addCertificationEntry();
        }
    } catch (error) {
        console.error("[EDIT MODE] Fetch error:", error);
        console.log("[EDIT MODE] Falling back to localStorage");
        loadCertificationsFromStorage();
    }
}

function loadCertificationsFromStorage() {
    const savedData = localStorage.getItem("certificationsFormData");
    if (savedData) {
        try {
            const entries = JSON.parse(savedData);
            if (entries.length > 0) {
                entries.forEach(entry => {
                    renderCertificationEntry(entry);
                });
            } else {
                addCertificationEntry();
            }
        } catch (error) {
            console.error("Error loading saved data:", error);
            addCertificationEntry();
        }
    } else {
        addCertificationEntry();
    }
}

function addCertificationEntry() {
    const entryId = Date.now();
    const html = `
        <div class="certification-entry" data-entry-id="${entryId}">
            <div class="entry-header">
                <h3>Certification Entry</h3>
                <button type="button" class="remove-btn" onclick="removeCertificationEntry(${entryId})">✕ Remove</button>
            </div>
            
            <div class="form-grid">
                <div class="input-group full-width">
                    <label for="certName_${entryId}">Certification Name *</label>
                    <input type="text" class="certName-field" data-entry-id="${entryId}" placeholder="e.g., AWS Certified Solutions Architect" required>
                </div>

                <div class="input-group full-width">
                    <label for="organization_${entryId}">Issuing Organization *</label>
                    <input type="text" class="organization-field" data-entry-id="${entryId}" placeholder="e.g., Amazon Web Services" required>
                </div>

                <div class="input-group">
                    <label for="issueDate_${entryId}">Issue Date *</label>
                    <input type="date" class="issueDate-field" data-entry-id="${entryId}" required>
                </div>

                <div class="input-group">
                    <label for="expirationDate_${entryId}">Expiration Date</label>
                    <input type="date" class="expirationDate-field" data-entry-id="${entryId}">
                </div>

                <div class="input-group full-width">
                    <div class="checkbox-group">
                        <input type="checkbox" class="doesNotExpire-field" data-entry-id="${entryId}" id="doesNotExpire_${entryId}">
                        <label for="doesNotExpire_${entryId}">This certification does not expire</label>
                    </div>
                </div>

                <div class="input-group full-width">
                    <label for="credentialId_${entryId}">Credential ID</label>
                    <input type="text" class="credentialId-field" data-entry-id="${entryId}" placeholder="e.g., 1234567890">
                </div>

                <div class="input-group full-width">
                    <label for="credentialUrl_${entryId}">Credential URL</label>
                    <input type="url" class="credentialUrl-field" data-entry-id="${entryId}" placeholder="https://...">
                </div>
            </div>
        </div>
    `;

    document.getElementById("certificationsEntries").insertAdjacentHTML("beforeend", html);

    const newEntry = document.querySelector(`[data-entry-id="${entryId}"]`);
    newEntry.querySelectorAll("input").forEach(field => {
        field.addEventListener("input", saveCertificationsDataToStorage);
        field.addEventListener("change", saveCertificationsDataToStorage);
    });

    const doesNotExpireCheckbox = newEntry.querySelector(`.doesNotExpire-field[data-entry-id="${entryId}"]`);
    const expirationDateField = newEntry.querySelector(`.expirationDate-field[data-entry-id="${entryId}"]`);
    doesNotExpireCheckbox.addEventListener("change", function() {
        expirationDateField.disabled = this.checked;
        expirationDateField.value = '';
        saveCertificationsDataToStorage();
    });
}

function renderCertificationEntry(entry) {
    const entryId = entry.entryId || Date.now();
    const doesNotExpire = entry.doesNotExpire || false;
    const html = `
        <div class="certification-entry" data-entry-id="${entryId}">
            <div class="entry-header">
                <h3>Certification Entry</h3>
                <button type="button" class="remove-btn" onclick="removeCertificationEntry(${entryId})">✕ Remove</button>
            </div>
            
            <div class="form-grid">
                <div class="input-group full-width">
                    <label for="certName_${entryId}">Certification Name *</label>
                    <input type="text" class="certName-field" data-entry-id="${entryId}" value="${entry.certificationName || ''}" placeholder="e.g., AWS Certified Solutions Architect" required>
                </div>

                <div class="input-group full-width">
                    <label for="organization_${entryId}">Issuing Organization *</label>
                    <input type="text" class="organization-field" data-entry-id="${entryId}" value="${entry.issuingOrganization || ''}" placeholder="e.g., Amazon Web Services" required>
                </div>

                <div class="input-group">
                    <label for="issueDate_${entryId}">Issue Date *</label>
                    <input type="date" class="issueDate-field" data-entry-id="${entryId}" value="${formatDateForInput(entry.issueDate)}" required>
                </div>

                <div class="input-group">
                    <label for="expirationDate_${entryId}">Expiration Date</label>
                    <input type="date" class="expirationDate-field" data-entry-id="${entryId}" value="${formatDateForInput(entry.expirationDate)}" ${doesNotExpire ? 'disabled' : ''}>
                </div>

                <div class="input-group full-width">
                    <div class="checkbox-group">
                        <input type="checkbox" class="doesNotExpire-field" data-entry-id="${entryId}" id="doesNotExpire_${entryId}" ${doesNotExpire ? 'checked' : ''}>
                        <label for="doesNotExpire_${entryId}">This certification does not expire</label>
                    </div>
                </div>

                <div class="input-group full-width">
                    <label for="credentialId_${entryId}">Credential ID</label>
                    <input type="text" class="credentialId-field" data-entry-id="${entryId}" value="${entry.credentialId || ''}" placeholder="e.g., 1234567890">
                </div>

                <div class="input-group full-width">
                    <label for="credentialUrl_${entryId}">Credential URL</label>
                    <input type="url" class="credentialUrl-field" data-entry-id="${entryId}" value="${entry.credentialUrl || ''}" placeholder="https://...">
                </div>
            </div>
        </div>
    `;

    document.getElementById("certificationsEntries").insertAdjacentHTML("beforeend", html);
    
    const newEntry = document.querySelector(`[data-entry-id="${entryId}"]`);
    newEntry.querySelectorAll("input").forEach(field => {
        field.addEventListener("input", saveCertificationsDataToStorage);
        field.addEventListener("change", saveCertificationsDataToStorage);
    });

    const doesNotExpireCheckbox = newEntry.querySelector(`.doesNotExpire-field[data-entry-id="${entryId}"]`);
    const expirationDateField = newEntry.querySelector(`.expirationDate-field[data-entry-id="${entryId}"]`);
    doesNotExpireCheckbox.addEventListener("change", function() {
        expirationDateField.disabled = this.checked;
        expirationDateField.value = '';
        saveCertificationsDataToStorage();
    });
}

function removeCertificationEntry(entryId) {
    const element = document.querySelector(`.certification-entry[data-entry-id="${entryId}"]`);
    if (element) {
        element.remove();
        saveCertificationsDataToStorage();
    }
}

function setupAutoSaveListeners() {
    const entryElements = document.querySelectorAll(".certification-entry");
    entryElements.forEach(element => {
        element.querySelectorAll("input").forEach(field => {
            field.addEventListener("input", saveCertificationsDataToStorage);
            field.addEventListener("change", saveCertificationsDataToStorage);
        });
    });
}

function saveCertificationsDataToStorage() {
    const entries = [];
    const entryElements = document.querySelectorAll(".certification-entry");
    
    entryElements.forEach(element => {
        const entryId = element.dataset.entryId;
        const entry = {
            entryId: entryId,
            certificationName: element.querySelector(`.certName-field[data-entry-id="${entryId}"]`).value,
            issuingOrganization: element.querySelector(`.organization-field[data-entry-id="${entryId}"]`).value,
            issueDate: element.querySelector(`.issueDate-field[data-entry-id="${entryId}"]`).value,
            expirationDate: element.querySelector(`.expirationDate-field[data-entry-id="${entryId}"]`).value,
            doesNotExpire: element.querySelector(`.doesNotExpire-field[data-entry-id="${entryId}"]`).checked,
            credentialId: element.querySelector(`.credentialId-field[data-entry-id="${entryId}"]`).value,
            credentialUrl: element.querySelector(`.credentialUrl-field[data-entry-id="${entryId}"]`).value
        };
        entries.push(entry);
    });
    
    localStorage.setItem("certificationsFormData", JSON.stringify(entries));
}

function validateCertificationName(certName) {
    const trimmed = certName.trim();
    if (trimmed.length < 2) {
        return { valid: false, message: "Certification name must be at least 2 characters." };
    }
    if (trimmed.length > 200) {
        return { valid: false, message: "Certification name must not exceed 200 characters." };
    }
    if (!/^[a-zA-Z0-9\s,.\-/#&+()]+$/.test(trimmed)) {
        return { valid: false, message: "Certification name contains invalid characters." };
    }
    return { valid: true };
}

function validateOrganization(organization) {
    const trimmed = organization.trim();
    if (trimmed.length < 2) {
        return { valid: false, message: "Organization name must be at least 2 characters." };
    }
    if (trimmed.length > 150) {
        return { valid: false, message: "Organization name must not exceed 150 characters." };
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

function validateDateRange(issueDate, expirationDate, doesNotExpire) {
    if (!issueDate) {
        return { valid: false, message: "Issue date is required." };
    }
    
    const issue = new Date(issueDate);
    const today = new Date();
    
    if (issue > today) {
        return { valid: false, message: "Issue date cannot be in the future." };
    }
    
    if (!doesNotExpire && expirationDate) {
        const expiration = new Date(expirationDate);
        if (expiration < issue) {
            return { valid: false, message: "Expiration date must be after issue date." };
        }
    }
    
    return { valid: true };
}

function validateAllCertificationEntries() {
    const entryElements = document.querySelectorAll(".certification-entry");
    
    if (entryElements.length === 0) {
        alert("Please add at least one certification.");
        return false;
    }

    for (let element of entryElements) {
        const entryId = element.dataset.entryId;
        const certName = element.querySelector(`.certName-field[data-entry-id="${entryId}"]`).value.trim();
        const organization = element.querySelector(`.organization-field[data-entry-id="${entryId}"]`).value.trim();
        const issueDate = element.querySelector(`.issueDate-field[data-entry-id="${entryId}"]`).value;
        const expirationDate = element.querySelector(`.expirationDate-field[data-entry-id="${entryId}"]`).value;
        const doesNotExpire = element.querySelector(`.doesNotExpire-field[data-entry-id="${entryId}"]`).checked;
        const credentialUrl = element.querySelector(`.credentialUrl-field[data-entry-id="${entryId}"]`).value;

        let validation = validateCertificationName(certName);
        if (!validation.valid) {
            alert(validation.message);
            return false;
        }

        validation = validateOrganization(organization);
        if (!validation.valid) {
            alert(validation.message);
            return false;
        }

        validation = validateDateRange(issueDate, expirationDate, doesNotExpire);
        if (!validation.valid) {
            alert(validation.message);
            return false;
        }

        if (credentialUrl) {
            validation = validateURL(credentialUrl);
            if (!validation.valid) {
                alert(validation.message);
                return false;
            }
        }
    }

    return true;
}

async function saveCertifications() {
    if (!validateAllCertificationEntries()) {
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
    const entryElements = document.querySelectorAll(".certification-entry");
    
    entryElements.forEach(element => {
        const entryId = element.dataset.entryId;
        const entry = {
            certificationName: element.querySelector(`.certName-field[data-entry-id="${entryId}"]`).value.trim(),
            issuingOrganization: element.querySelector(`.organization-field[data-entry-id="${entryId}"]`).value.trim(),
            issueDate: element.querySelector(`.issueDate-field[data-entry-id="${entryId}"]`).value,
            expirationDate: element.querySelector(`.expirationDate-field[data-entry-id="${entryId}"]`).value,
            doesNotExpire: element.querySelector(`.doesNotExpire-field[data-entry-id="${entryId}"]`).checked,
            credentialId: element.querySelector(`.credentialId-field[data-entry-id="${entryId}"]`).value.trim(),
            credentialUrl: element.querySelector(`.credentialUrl-field[data-entry-id="${entryId}"]`).value.trim()
        };
        entries.push(entry);
    });

    try {
        const res = await fetch("/api/resume/certifications", {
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
            alert(result.message || "Certifications saved successfully.");
        } else {
            if (res.status === 401) {
                localStorage.clear();
                window.location.href = "/login/login.html";
                return;
            }
            alert(result.message || "Error saving certifications");
        }
    } catch (error) {
        console.error("Error saving certifications:", error);
        alert("Something went wrong while saving certifications.");
    }
}

function previewCertifications() {
    if (!validateAllCertificationEntries()) {
        return;
    }

    const entries = [];
    const entryElements = document.querySelectorAll(".certification-entry");
    
    entryElements.forEach(element => {
        const entryId = element.dataset.entryId;
        const entry = {
            certificationName: element.querySelector(`.certName-field[data-entry-id="${entryId}"]`).value.trim(),
            issuingOrganization: element.querySelector(`.organization-field[data-entry-id="${entryId}"]`).value.trim(),
            issueDate: element.querySelector(`.issueDate-field[data-entry-id="${entryId}"]`).value,
            expirationDate: element.querySelector(`.expirationDate-field[data-entry-id="${entryId}"]`).value,
            doesNotExpire: element.querySelector(`.doesNotExpire-field[data-entry-id="${entryId}"]`).checked,
            credentialId: element.querySelector(`.credentialId-field[data-entry-id="${entryId}"]`).value.trim(),
            credentialUrl: element.querySelector(`.credentialUrl-field[data-entry-id="${entryId}"]`).value.trim()
        };
        entries.push(entry);
    });

    localStorage.setItem("certificationsPreview", JSON.stringify(entries));
    window.location.href = "/resume-create/certifications/certificationsPreview.html";
}

function nextPage() {
    if (!validateAllCertificationEntries()) {
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";
    
    const nextUrl = isEditMode ? 
        "/resume-create/languages/languages.html?mode=edit" : 
        "/resume-create/languages/languages.html";
    
    window.location.href = nextUrl;
}

function goBack() {

    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";
    
    const backUrl = isEditMode ? 
        "/resume-create/projects/projects.html?mode=edit" : 
        "/resume-create/projects/projects.html";
    
    window.location.href = backUrl;
}
