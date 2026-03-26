document.addEventListener("DOMContentLoaded", async function () {
    await protectPage();
    
    const previewData = JSON.parse(localStorage.getItem("languagesPreview"));

    if (!previewData || previewData.length === 0) {
        alert("No languages data found. Please fill the form first.");
        window.location.href = "/resume-create/languages/languages.html";
        return;
    }

    const previewList = document.getElementById("languagesPreviewList");
    
    previewData.forEach((entry, index) => {
        const entryHtml = `
            <div class="language-preview-entry">
                <div class="language-header">
                    <span class="language-name">${entry.languageName || "-"}</span>
                    <span class="language-badge ${entry.proficiency}">${capitalize(entry.proficiency) || "-"}</span>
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
    window.location.href = "/resume-create/languages/languages.html";
}

function goNext() {
    window.location.href = "/resume-create/languages/languages.html";
}
