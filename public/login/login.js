const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

function showMessage(text, type) {
    message.textContent = text;
    message.className = "message-text";

    if (type === "success") {
        message.classList.add("success-text");
    } else {
        message.classList.add("error-text");
    }
}

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const login = document.getElementById("login").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!login || !password) {
        showMessage("Please fill in all fields.", "error");
        return;
    }

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                login,
                password
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            showMessage(data.message || "Login failed.", "error");
            return;
        }

        localStorage.setItem("token", data.token);
        localStorage.setItem("sessionId", data.sessionId);
        localStorage.setItem("username", data.user.username);
        localStorage.setItem("email", data.user.email);
        localStorage.setItem("userId", data.user.id);

        showMessage("Login successful. Redirecting...", "success");

        setTimeout(() => {
            window.location.href = "/dashboard/dashboard.html";
        }, 1000);
    } catch (error) {
        console.error("Login error:", error);
        showMessage("Something went wrong. Please try again.", "error");
    }
});