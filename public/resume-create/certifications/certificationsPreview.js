document.addEventListener("DOMContentLoaded", async function () {
    await protectPage();
    
    const previewData = JSON.parse(localStorage.getItem("certificationsPreview"));

    if (!previewData || previewData.length === 0) {
        alert("No certifications data found. Please fill the form first.");
        window.location.href = "/resume-create/certifications/certifications.html";
        return;
    }

    const previewList = document.getElementById("certificationsPreviewList");
    
    previewData.forEach((entry, index) => {
        const dateRange = formatDateRange(entry.issueDate, entry.expirationDate, entry.doesNotExpire);
        
        const credentialHtml = `
            ${entry.credentialId ? `<span class="credential-id">${entry.credentialId}</span>` : ''}
            ${entry.credentialUrl ? `<a href="${entry.credentialUrl}" target="_blank" class="credential-link">View Credential</a>` : ''}
        `;

        const entryHtml = `
            <div class="certification-preview-entry">
                <div class="certification-header">
                    <div>
                        <div class="certification-title">${entry.certificationName || "-"}</div>
                        <div class="certification-organization">${entry.issuingOrganization || "-"}</div>
                    </div>
                </div>
                <div class="certification-dates">${dateRange}</div>
                ${credentialHtml ? `<div class="certification-credential">${credentialHtml}</div>` : ''}
                ${entry.doesNotExpire ? '<span class="expiration-badge">Does Not Expire</span>' : ''}
            </div>
        `;
        previewList.insertAdjacentHTML("beforeend", entryHtml);
    });
});

function formatDateRange(issueDate, expirationDate, doesNotExpire) {
    if (!issueDate) return "No date provided";
    
    const issue = new Date(issueDate);
    const issueStr = issue.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    
    if (doesNotExpire) {
        return `Issued ${issueStr}`;
    }
    
    if (expirationDate) {
        const expiration = new Date(expirationDate);
        const expStr = expiration.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        return `${issueStr} - ${expStr}`;
    }
    
    return `Issued ${issueStr}`;
}

function goBackToForm() {
    window.location.href = "/resume-create/certifications/certifications.html";
}

function goNext() {
    window.location.href = "/resume-create/certifications/certifications.html";
}
