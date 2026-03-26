document.addEventListener("DOMContentLoaded", async function () {
    await protectPage();
    
    const previewData = JSON.parse(localStorage.getItem("educationPreview"));

    if (!previewData || previewData.length === 0) {
        alert("No education data found. Please fill the form first.");
        window.location.href = "/resume-create/education/education.html";
        return;
    }

    const previewList = document.getElementById("educationPreviewList");
    
    previewData.forEach((entry, index) => {
        const entryHtml = `
            <div class="education-preview-entry">
                <div class="entry-number">Education ${index + 1}</div>
                <div class="preview-row">
                    <span class="label">Degree</span>
                    <span class="value">${capitalize(entry.degree) || "-"}</span>
                </div>

                <div class="preview-row">
                    <span class="label">Institution</span>
                    <span class="value">${entry.institution || "-"}</span>
                </div>

                <div class="preview-row">
                    <span class="label">Start Date</span>
                    <span class="value">${formatDate(entry.startDate) || "-"}</span>
                </div>

                <div class="preview-row">
                    <span class="label">End Date</span>
                    <span class="value">${entry.ongoing ? "Currently Studying" : (formatDate(entry.endDate) || "-")}</span>
                </div>

                <div class="preview-row">
                    <span class="label">Marks / CGPA</span>
                    <span class="value">${entry.marks || "-"}</span>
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

function formatDate(dateString) {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function goBackToForm() {
    window.location.href = "/resume-create/education/education.html";
}

function goNext() {
    window.location.href = "/resume-create/education/education.html";
}
