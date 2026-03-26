document.addEventListener("DOMContentLoaded", async function () {
    await protectPage();

    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";
    
    if (isEditMode) {
        await loadPersonalInfoFromDatabase();
    } else {
        localStorage.removeItem("personalInfoFormData");
        loadPersonalInfoFromStorage();
    }
    
    setupAutoSaveListeners();
});

async function loadPersonalInfoFromDatabase() {
    const token = localStorage.getItem("token");
    const sessionId = localStorage.getItem("sessionId");

    console.log("[EDIT MODE] Loading Personal Info - Token:", !!token, "SessionId:", !!sessionId);

    if (!token || !sessionId) {
        console.error("[EDIT MODE] Missing authentication credentials");
        showEditModeMessage("Session expired. Loading last saved data...");
        loadPersonalInfoFromStorage();
        return;
    }

    try {
        console.log("[EDIT MODE] Fetching from /api/resume/personal-info");
        const res = await fetch("/api/resume/personal-info", {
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
            showEditModeMessage("Could not load data from server. Showing last saved data instead.");
            loadPersonalInfoFromStorage();
            return;
        }

        const result = await res.json();
        console.log("[EDIT MODE] API response:", result);
        const data = result.data;

        if (data) {
            console.log("[EDIT MODE] Populating form with data");
            document.getElementById("fullName").value = data.fullName || "";
            document.getElementById("phone").value = data.phone || "";
            document.getElementById("email").value = data.email || "";
            document.getElementById("address").value = data.address || "";
            document.getElementById("linkedin").value = data.linkedin || "";
            document.getElementById("github").value = data.github || "";
            
            saveFormDataToStorage();
            console.log("[EDIT MODE] Form populated successfully");
        } else {
            console.warn("[EDIT MODE] No data returned from API");
            loadPersonalInfoFromStorage();
        }
    } catch (error) {
        console.error("[EDIT MODE] Fetch error:", error);
        console.log("[EDIT MODE] Falling back to localStorage");
        showEditModeMessage("Error loading data: " + error.message);
        loadPersonalInfoFromStorage();
    }
}

function showEditModeMessage(message) {
    const existingMessage = document.getElementById("editModeMessage");
    if (existingMessage) {
        existingMessage.remove();
    }
    
    const messageDiv = document.createElement("div");
    messageDiv.id = "editModeMessage";
    messageDiv.style.cssText = "background-color: #fff3cd; border: 1px solid #ffc107; color: #856404; padding: 10px; margin-bottom: 20px; border-radius: 4px;";
    messageDiv.textContent = message;
    
    const formContainer = document.querySelector(".personal-info-container");
    if (formContainer) {
        formContainer.insertBefore(messageDiv, formContainer.firstChild);
    }
}

function loadPersonalInfoFromStorage() {
    const savedData = localStorage.getItem("personalInfoFormData");
    if (savedData) {
        try {
            const data = JSON.parse(savedData);
            document.getElementById("fullName").value = data.fullName || "";
            document.getElementById("phone").value = data.phone || "";
            document.getElementById("email").value = data.email || "";
            document.getElementById("address").value = data.address || "";
            document.getElementById("linkedin").value = data.linkedin || "";
            document.getElementById("github").value = data.github || "";
        } catch (error) {
            console.error("Error loading saved data:", error);
        }
    }
}

function setupAutoSaveListeners() {
    const formFields = ["fullName", "phone", "email", "address", "linkedin", "github"];
    formFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener("input", saveFormDataToStorage);
        }
    });
}

function saveFormDataToStorage() {
    const formData = {
        fullName: document.getElementById("fullName").value,
        phone: document.getElementById("phone").value,
        email: document.getElementById("email").value,
        address: document.getElementById("address").value,
        linkedin: document.getElementById("linkedin").value,
        github: document.getElementById("github").value
    };
    localStorage.setItem("personalInfoFormData", JSON.stringify(formData));
}

function validateFullName(fullName) {
    const trimmed = fullName.trim();
    if (trimmed.length < 2) {
        return { valid: false, message: "Full name must be at least 2 characters." };
    }
    if (trimmed.length > 100) {
        return { valid: false, message: "Full name must not exceed 100 characters." };
    }
    if (!/^[a-zA-Z\s'-]+$/.test(trimmed)) {
        return { valid: false, message: "Full name can only contain letters, spaces, hyphens, and apostrophes." };
    }
    return { valid: true };
}

function validatePhone(phone) {
    const trimmed = phone.trim();
    if (!trimmed) {
        return { valid: false, message: "Phone number is required." };
    }
    if (!/^\+?[0-9\s\-\(\)]{10,}$/.test(trimmed)) {
        return { valid: false, message: "Phone number must be at least 10 digits (format: +1-234-567-8900 or 1234567890)." };
    }
    return { valid: true };
}

function validateEmail(email) {
    const trimmed = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
        return { valid: false, message: "Please enter a valid email address." };
    }
    return { valid: true };
}

function validateAddress(address) {
    const trimmed = address.trim();
    if (trimmed.length < 5) {
        return { valid: false, message: "Address must be at least 5 characters." };
    }
    if (trimmed.length > 200) {
        return { valid: false, message: "Address must not exceed 200 characters." };
    }
    return { valid: true };
}

function validateLinkedIn(linkedin) {
    const trimmed = linkedin.trim();
    if (trimmed && !trimmed.startsWith("https://")) {
        return { valid: false, message: "LinkedIn URL must start with https://" };
    }
    return { valid: true };
}

function validateGitHub(github) {
    const trimmed = github.trim();
    if (trimmed && !trimmed.startsWith("https://")) {
        return { valid: false, message: "GitHub URL must start with https://" };
    }
    return { valid: true };
}

function validateProfileImage(imageFile) {
    if (!imageFile) {
        return { valid: true }; // Optional field
    }
    
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (imageFile.size > maxSize) {
        return { valid: false, message: "Profile picture must be less than 5MB." };
    }
    
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!allowedTypes.includes(imageFile.type)) {
        return { valid: false, message: "Profile picture must be JPEG, PNG, GIF, or WebP format." };
    }
    
    return { valid: true };
}

async function savePersonalInfo() {
    const token = localStorage.getItem("token");
    const sessionId = localStorage.getItem("sessionId");

    if (!token || !sessionId) {
        alert("You are not logged in. Please login again.");
        window.location.href = "/login/login.html";
        return;
    }

    const fullName = document.getElementById("fullName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const address = document.getElementById("address").value.trim();
    const linkedin = document.getElementById("linkedin").value.trim();
    const github = document.getElementById("github").value.trim();
    const imageFile = document.getElementById("profileImage").files[0];

    // Validate all fields
    let fullNameValidation = validateFullName(fullName);
    if (!fullNameValidation.valid) {
        alert(fullNameValidation.message);
        return;
    }

    let phoneValidation = validatePhone(phone);
    if (!phoneValidation.valid) {
        alert(phoneValidation.message);
        return;
    }

    let emailValidation = validateEmail(email);
    if (!emailValidation.valid) {
        alert(emailValidation.message);
        return;
    }

    let addressValidation = validateAddress(address);
    if (!addressValidation.valid) {
        alert(addressValidation.message);
        return;
    }

    if (linkedin) {
        let linkedInValidation = validateLinkedIn(linkedin);
        if (!linkedInValidation.valid) {
            alert(linkedInValidation.message);
            return;
        }
    }

    if (github) {
        let githubValidation = validateGitHub(github);
        if (!githubValidation.valid) {
            alert(githubValidation.message);
            return;
        }
    }

    let imageValidation = validateProfileImage(imageFile);
    if (!imageValidation.valid) {
        alert(imageValidation.message);
        return;
    }

    const formData = new FormData();
    formData.append("fullName", fullName);
    formData.append("phone", phone);
    formData.append("email", email);
    formData.append("address", address);
    formData.append("linkedin", linkedin);
    formData.append("github", github);

    if (imageFile) {
        formData.append("profileImage", imageFile);
    }

    try {
        const res = await fetch("/api/resume/personal-info", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "X-Session-Id": sessionId
            },
            body: formData
        });

        const result = await res.json();

        if (!res.ok || !result.success) {
            if (res.status === 401) {
                alert("Session expired or unauthorized. Please login again.");
                localStorage.clear();
                window.location.href = "/login/login.html";
                return;
            }

            alert(result.message || "Error saving data");
            return;
        }

        savePreviewDataLocally();

        alert(result.message || "Personal information saved successfully");
    } catch (error) {
        console.error("Save personal info error:", error);
        alert("Something went wrong while saving personal information.");
    }
}

function savePreviewDataLocally() {
    const imageFile = document.getElementById("profileImage").files[0];

    const previewData = {
        fullName: document.getElementById("fullName").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        email: document.getElementById("email").value.trim(),
        address: document.getElementById("address").value.trim(),
        linkedin: document.getElementById("linkedin").value.trim(),
        github: document.getElementById("github").value.trim(),
        profileImageName: imageFile ? imageFile.name : ""
    };

    localStorage.setItem("personalInfoPreview", JSON.stringify(previewData));
}

function previewPersonalInfo() {
    const fullName = document.getElementById("fullName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const address = document.getElementById("address").value.trim();
    const linkedin = document.getElementById("linkedin").value.trim();
    const github = document.getElementById("github").value.trim();
    const imageFile = document.getElementById("profileImage").files[0];

    let fullNameValidation = validateFullName(fullName);
    if (!fullNameValidation.valid) {
        alert(fullNameValidation.message);
        return;
    }

    let phoneValidation = validatePhone(phone);
    if (!phoneValidation.valid) {
        alert(phoneValidation.message);
        return;
    }

    let emailValidation = validateEmail(email);
    if (!emailValidation.valid) {
        alert(emailValidation.message);
        return;
    }

    let addressValidation = validateAddress(address);
    if (!addressValidation.valid) {
        alert(addressValidation.message);
        return;
    }

    if (linkedin) {
        let linkedInValidation = validateLinkedIn(linkedin);
        if (!linkedInValidation.valid) {
            alert(linkedInValidation.message);
            return;
        }
    }

    if (github) {
        let githubValidation = validateGitHub(github);
        if (!githubValidation.valid) {
            alert(githubValidation.message);
            return;
        }
    }

    let imageValidation = validateProfileImage(imageFile);
    if (!imageValidation.valid) {
        alert(imageValidation.message);
        return;
    }

    const previewData = {
        fullName,
        phone,
        email,
        address,
        linkedin,
        github,
        profileImageName: imageFile ? imageFile.name : ""
    };

    localStorage.setItem("personalInfoPreview", JSON.stringify(previewData));
    window.location.href = "/resume-create/personal-info/personalInfoPreview.html";
}

function goBack() {
    window.location.href = "/dashboard/dashboard.html";
}

function nextPage() {
    const fullName = document.getElementById("fullName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const address = document.getElementById("address").value.trim();
    const imageFile = document.getElementById("profileImage").files[0];

    let fullNameValidation = validateFullName(fullName);
    if (!fullNameValidation.valid) {
        alert(fullNameValidation.message);
        return;
    }

    let phoneValidation = validatePhone(phone);
    if (!phoneValidation.valid) {
        alert(phoneValidation.message);
        return;
    }

    let emailValidation = validateEmail(email);
    if (!emailValidation.valid) {
        alert(emailValidation.message);
        return;
    }

    let addressValidation = validateAddress(address);
    if (!addressValidation.valid) {
        alert(addressValidation.message);
        return;
    }

    let imageValidation = validateProfileImage(imageFile);
    if (!imageValidation.valid) {
        alert(imageValidation.message);
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const isEditMode = params.get("mode") === "edit";
    
    const nextUrl = isEditMode ? 
        "/resume-create/education/education.html?mode=edit" : 
        "/resume-create/education/education.html";
    
    window.location.href = nextUrl;
}