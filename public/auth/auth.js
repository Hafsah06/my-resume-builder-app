async function protectPage() {
    const token = localStorage.getItem("token");
    const sessionId = localStorage.getItem("sessionId");

    if (!token || !sessionId) {
        window.location.href = "/login/login.html";
        return null;
    }

    try {
        const res = await fetch("/api/auth/me", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "X-Session-Id": sessionId,
                "Content-Type": "application/json"
            }
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
            localStorage.removeItem("token");
            localStorage.removeItem("sessionId");
            localStorage.removeItem("username");
            localStorage.removeItem("email");
            localStorage.removeItem("userId");
            window.location.href = "/login/login.html";
            return null;
        }

        localStorage.setItem("username", data.user.username || "");
        localStorage.setItem("email", data.user.email || "");
        localStorage.setItem("userId", data.user.userId || data.user.id || "");

        return data.user;
    } catch (error) {
        console.error("protectPage error:", error);
        localStorage.removeItem("token");
        localStorage.removeItem("sessionId");
        localStorage.removeItem("username");
        localStorage.removeItem("email");
        localStorage.removeItem("userId");
        window.location.href = "/login/login.html";
        return null;
    }
}

async function logoutUser() {
    const sessionId = localStorage.getItem("sessionId");

    try {
        if (sessionId) {
            await fetch("/api/auth/logout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ sessionId })
            });
        }
    } catch (error) {
        console.error("logoutUser error:", error);
    } finally {
        localStorage.removeItem("token");
        localStorage.removeItem("sessionId");
        localStorage.removeItem("username");
        localStorage.removeItem("email");
        localStorage.removeItem("userId");

        localStorage.removeItem("personalInfoFormData");
        localStorage.removeItem("educationFormData");
        localStorage.removeItem("educationPreview");
        localStorage.removeItem("experienceFormData");
        localStorage.removeItem("experiencePreview");
        localStorage.removeItem("skillsFormData");
        localStorage.removeItem("skillsPreview");
        localStorage.removeItem("projectsFormData");
        localStorage.removeItem("projectsPreview");
        localStorage.removeItem("certificationsFormData");
        localStorage.removeItem("certificationsPreview");
        localStorage.removeItem("languagesFormData");
        localStorage.removeItem("languagesPreview");
        
        window.location.href = "/login/login.html";
    }
}

window.protectPage = protectPage;
window.logoutUser = logoutUser;
