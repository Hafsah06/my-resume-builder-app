const signupForm = document.getElementById("signupForm");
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

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validateUsername(username) {
    const usernameRegex = /^(?=.{3,20}$)[a-zA-Z0-9_]+$/;
    return usernameRegex.test(username);
}

function validatePassword(password) {
    const passwordRegex =
        /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=<>?/{}~[\]\\|:;"',.]).{8,}$/;
    return passwordRegex.test(password);
}

signupForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!username || !email || !password) {
        showMessage("Please fill in all fields.", "error");
        return;
    }

    if (!validateUsername(username)) {
        showMessage(
            "Username must be 3 to 20 characters and contain only letters, numbers, or underscores.",
            "error"
        );
        return;
    }

    if (!validateEmail(email)) {
        showMessage("Please enter a valid email address.", "error");
        return;
    }

    if (!validatePassword(password)) {
        showMessage(
            "Password must be at least 8 characters long and include 1 uppercase letter, 1 number, and 1 special character.",
            "error"
        );
        return;
    }

    try {
        const response = await fetch("/api/auth/signup", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username,
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            showMessage(data.message || "Signup failed.", "error");
            return;
        }

        localStorage.setItem("token", data.token);
        localStorage.setItem("sessionId", data.sessionId);
        localStorage.setItem("username", data.user.username);
        localStorage.setItem("email", data.user.email);
        localStorage.setItem("userId", data.user.id);

        showMessage("Signup successful. Redirecting...", "success");

        setTimeout(() => {
            window.location.href = "/dashboard/dashboard.html";
        }, 1000);
    } catch (error) {
        console.error("Signup error:", error);
        showMessage("Something went wrong. Please try again.", "error");
    }
});