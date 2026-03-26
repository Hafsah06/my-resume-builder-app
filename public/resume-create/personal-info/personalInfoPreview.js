document.addEventListener("DOMContentLoaded", async function () {
    await protectPage();
    
    const previewData = JSON.parse(localStorage.getItem("personalInfoPreview"));

    if (!previewData) {
        alert("No preview data found. Please fill the form first.");
        window.location.href = "/resume-create/personal-info/personalInfo.html";
        return;
    }

    document.getElementById("previewFullName").textContent = previewData.fullName || "-";
    document.getElementById("previewPhone").textContent = previewData.phone || "-";
    document.getElementById("previewEmail").textContent = previewData.email || "-";
    document.getElementById("previewAddress").textContent = previewData.address || "-";
    document.getElementById("previewLinkedin").textContent = previewData.linkedin || "-";
    document.getElementById("previewGithub").textContent = previewData.github || "-";
    document.getElementById("previewProfileImage").textContent = previewData.profileImageName || "No image selected";
});

function goBackToForm() {
    window.location.href = "/resume-create/personal-info/personalInfo.html";
}

function goNext() {
    window.location.href = "/resume-create/education/education.html";
}