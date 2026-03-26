document.addEventListener("DOMContentLoaded", async function () {
    const user = await protectPage();

    if (user) {
        const savedUsername = localStorage.getItem("username");
        const usernameElement = document.getElementById("displayUsername");

        if (usernameElement) {
            usernameElement.textContent = savedUsername || user.username || "User";
        }
    }

    const logoutBtn = document.getElementById("logoutBtn");
    const createResumeBtn = document.getElementById("createResumeBtn");
    const previewResumeBtn = document.getElementById("previewResumeBtn");
    const editResumeBtn = document.getElementById("editResumeBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            logoutUser();
        });
    }

    if (createResumeBtn) {
        createResumeBtn.addEventListener("click", function () {
            window.location.href = "/resume-create/personal-info/personalInfo.html";
        });
    }

    if (previewResumeBtn) {
        previewResumeBtn.addEventListener("click", function () {
            window.location.href = "/resume-preview/previewResume.html";
        });
    }

    if (editResumeBtn) {
        editResumeBtn.addEventListener("click", function () {
            window.location.href = "/resume-create/personal-info/personalInfo.html?mode=edit";
        });
    }
});