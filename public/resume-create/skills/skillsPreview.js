document.addEventListener("DOMContentLoaded", async function () {
    await protectPage();
    
    const previewData = JSON.parse(localStorage.getItem("skillsPreview"));

    if (!previewData || previewData.length === 0) {
        alert("No skills data found. Please fill the form first.");
        window.location.href = "/resume-create/skills/skills.html";
        return;
    }

    const previewList = document.getElementById("skillsPreviewList");
    
    previewData.forEach((entry, index) => {
        const entryHtml = `
            <div class="skills-preview-entry">
                <div class="skill-header">
                    <span class="skill-name">${entry.skillName || "-"}</span>
                    <span class="skill-badge ${entry.proficiency}">${capitalize(entry.proficiency) || "-"}</span>
                </div>
            </div>
        `;
        previewList.insertAdjacentHTML("beforeend", entryHtml);
    });
});

function capitalize(str) {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function goBackToForm() {
    window.location.href = "/resume-create/skills/skills.html";
}

function goNext() {
    window.location.href = "/resume-create/skills/skills.html";
}
