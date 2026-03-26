document.addEventListener("DOMContentLoaded", async function () {
    await protectPage();
    
    const previewData = JSON.parse(localStorage.getItem("projectsPreview"));

    if (!previewData || previewData.length === 0) {
        alert("No projects data found. Please fill the form first.");
        window.location.href = "/resume-create/projects/projects.html";
        return;
    }

    const previewList = document.getElementById("projectsPreviewList");
    
    previewData.forEach((entry, index) => {
        const dateRange = formatDateRange(entry.startDate, entry.endDate, entry.inProgress);
        
        const linksHtml = `
            ${entry.projectLink ? `<a href="${entry.projectLink}" target="_blank" class="project-link">🔗 Live Project</a>` : ''}
            ${entry.githubLink ? `<a href="${entry.githubLink}" target="_blank" class="project-link">GitHub</a>` : ''}
        `;

        const entryHtml = `
            <div class="project-preview-entry">
                <div class="project-header">
                    <div class="project-title">${entry.projectName || "-"}</div>
                    ${entry.inProgress ? '<span class="project-status">In Progress</span>' : ''}
                </div>
                <div class="project-description">${entry.description || "-"}</div>
                <div class="project-technologies">
                    ${entry.technologiesUsed.split(',').map(tech => `<span class="tech-badge">${tech.trim()}</span>`).join('')}
                </div>
                ${linksHtml ? `<div class="project-links">${linksHtml}</div>` : ''}
                <div class="project-dates">${dateRange}</div>
            </div>
        `;
        previewList.insertAdjacentHTML("beforeend", entryHtml);
    });
});

function formatDateRange(startDate, endDate, inProgress) {
    if (!startDate) return "No date provided";
    
    const start = new Date(startDate);
    const startStr = start.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    
    if (inProgress) {
        return `${startStr} - Present`;
    }
    
    if (endDate) {
        const end = new Date(endDate);
        const endStr = end.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        return `${startStr} - ${endStr}`;
    }
    
    return startStr;
}

function goBackToForm() {
    window.location.href = "/resume-create/projects/projects.html";
}

function goNext() {
    window.location.href = "/resume-create/projects/projects.html";
}
