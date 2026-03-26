document.addEventListener("DOMContentLoaded", async function () {
    await protectPage();
    
    const previewData = JSON.parse(localStorage.getItem("experiencePreview"));

    if (!previewData || previewData.length === 0) {
        alert("No experience data found. Please fill the form first.");
        window.location.href = "/resume-create/experience/experience.html";
        return;
    }

    const previewList = document.getElementById("experiencePreviewList");
    
    previewData.forEach((entry, index) => {
        const entryHtml = `
            <div class="experience-preview-entry">
                <div class="entry-number">Experience ${index + 1}</div>
                <div class="preview-row">
                    <span class="label">Job Title</span>
                    <span class="value">${entry.jobTitle || "-"}</span>
                </div>

                <div class="preview-row">
                    <span class="label">Company</span>
                    <span class="value">${entry.company || "-"}</span>
                </div>

                <div class="preview-row">
                    <span class="label">Location</span>
                    <span class="value">${entry.location || "-"}</span>
                </div>

                <div class="preview-row">
                    <span class="label">Start Date</span>
                    <span class="value">${formatDate(entry.startDate) || "-"}</span>
                </div>

                <div class="preview-row">
                    <span class="label">End Date</span>
                    <span class="value">${entry.currentlyWorking ? "Currently Working" : (formatDate(entry.endDate) || "-")}</span>
                </div>

                ${entry.description ? `
                <div class="preview-row">
                    <span class="label">Description</span>
                    <span class="value">${entry.description}</span>
                </div>
                ` : ''}
            </div>
        `;
        previewList.insertAdjacentHTML("beforeend", entryHtml);
    });
});

function formatDate(dateString) {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function goBackToForm() {
    window.location.href = "/resume-create/experience/experience.html";
}

function goNext() {
    window.location.href = "/resume-create/experience/experience.html";
}
