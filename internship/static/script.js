function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== "") {
        for (const cookie of document.cookie.split(";")) {
            const c = cookie.trim();
            if (c.startsWith(name + "=")) {
                cookieValue = decodeURIComponent(c.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}
// ==================== SHOW / HIDE PASSWORD ====================
document.querySelectorAll(".toggle-password").forEach((btn) => {
    btn.addEventListener("click", () => {
        const input = document.getElementById(btn.dataset.target);
        if (input.type === "password") {
            input.type = "text";
            btn.textContent = "Hide";
        } else {
            input.type = "password";
            btn.textContent = "Show";
        }
    });
});

// ==================== VIEW SWITCHING ====================
const loginView = document.getElementById("loginView");
const registerView = document.getElementById("registerView");

function showView(viewName) {
    if (viewName === "register") {
        loginView.classList.remove("active");
        registerView.classList.add("active");
        window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
        registerView.classList.remove("active");
        loginView.classList.add("active");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
}

document.getElementById("showRegister").addEventListener("click", (e) => {
    e.preventDefault();
    showView("register");
});
document.getElementById("showLoginHeader").addEventListener("click", (e) => {
    e.preventDefault();
    showView("login");
});
document.getElementById("showLoginFooter").addEventListener("click", (e) => {
    e.preventDefault();
    showView("login");
});

// ==================== LOGIN LOGIC ====================
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const loginEmail = document.getElementById("loginEmail");
const remember = document.getElementById("remember");

if (localStorage.getItem("rememberedEmail")) {
    loginEmail.value = localStorage.getItem("rememberedEmail");
    remember.checked = true;
}

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const button = document.getElementById("loginButton");
    const emailVal = loginEmail.value.trim();
    const passwordVal = document.getElementById("loginPassword").value;

    if (!emailVal || !passwordVal) {
        loginMessage.style.color = "red";
        loginMessage.textContent = "Please enter both email and password.";
        return;
    }

    if (remember.checked) {
        localStorage.setItem("rememberedEmail", emailVal);
    } else {
        localStorage.removeItem("rememberedEmail");
    }

    button.disabled = true;
    button.textContent = "Logging in...";

    try {
        const response = await fetch("/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": getCookie("csrftoken")
            },
            body: JSON.stringify({
                email: emailVal,
                password: passwordVal
            })
        });

        const result = await response.json();

        if (response.ok) {
            loginMessage.style.color = "green";
            loginMessage.textContent = result.message || "Login successful!";
            window.location.href = result.redirect || "/student-dashboard";
        } else {
            loginMessage.style.color = "red";
            loginMessage.textContent = result.error || result.message || "Invalid email or password.";
        }
    } catch (error) {
        loginMessage.style.color = "red";
        loginMessage.textContent = "Unable to connect to server. Please try again.";
    } finally {
        button.disabled = false;
        button.textContent = "Login";
    }
});

// ==================== REGISTER LOGIC ====================
const registerForm = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");

function setupOtherToggle(selectId, inputId) {
    const select = document.getElementById(selectId);
    const input = document.getElementById(inputId);
    select.addEventListener("change", () => {
        if (select.value === "Other") {
            input.style.display = "block";
            input.required = true;
            input.focus();
        } else {
            input.style.display = "none";
            input.required = false;
            input.value = "";
        }
    });
}
setupOtherToggle("collegeSelect", "collegeOther");
setupOtherToggle("departmentSelect", "departmentOther");
setupOtherToggle("degreeSelect", "degreeOther");

const yearToSemesters = {
    "1": [1, 2],
    "2": [3, 4],
    "3": [5, 6],
    "4": [7, 8]
};
const yearSelect = document.getElementById("yearOfStudy");
const semesterSelect = document.getElementById("semester");

yearSelect.addEventListener("change", () => {
    semesterSelect.innerHTML = '<option value="">Select Semester</option>';
    const sems = yearToSemesters[yearSelect.value] || [];
    sems.forEach(num => {
        const opt = document.createElement("option");
        opt.value = String(num);
        opt.textContent = "Semester " + num;
        semesterSelect.appendChild(opt);
    });
});

// Strip non-digits live for mobile and roll number
document.getElementById("mobile").addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10);
});
document.getElementById("rollNumber").addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(/\D/g, "").slice(0, 15);
});

const durationSelect = document.getElementById("durationDays");
const customDurationInput = document.getElementById("customDuration");
const durationError = document.getElementById("durationError");
const startDate = document.getElementById("startingDate");
const endDate = document.getElementById("endingDate");

function formatLocalDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

startDate.min = formatLocalDate(new Date());

function getEffectiveDuration() {
    if (durationSelect.value === "Other") {
        const val = Number(customDurationInput.value);
        return val >= 15 && val <= 90 ? val : null;
    }
    return durationSelect.value ? Number(durationSelect.value) : null;
}

function calculateEndDate() {
    const days = getEffectiveDuration();
    if (startDate.value && days) {
        const date = new Date(startDate.value + "T00:00:00");
        date.setDate(date.getDate() + (days - 1));
        endDate.value = formatLocalDate(date);
    } else {
        endDate.value = "";
    }
}

durationSelect.addEventListener("change", () => {
    if (durationSelect.value === "Other") {
        customDurationInput.style.display = "block";
        customDurationInput.required = true;
        customDurationInput.focus();
    } else {
        customDurationInput.style.display = "none";
        customDurationInput.required = false;
        customDurationInput.value = "";
        durationError.style.display = "none";
    }
    calculateEndDate();
});

customDurationInput.addEventListener("input", () => {
    const val = Number(customDurationInput.value);
    durationError.style.display = (val < 15 || val > 90) ? "block" : "none";
    calculateEndDate();
});

startDate.addEventListener("change", calculateEndDate);

registerForm.addEventListener("submit", async function(event) {
    event.preventDefault();
    registerMessage.textContent = "";

    const email = document.getElementById("email").value.trim();
    const mobile = document.getElementById("mobile").value.trim();
    const rollNumber = document.getElementById("rollNumber").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    let valid = true;

    const emailError = document.getElementById("emailError");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        emailError.style.display = "block";
        valid = false;
    } else {
        emailError.style.display = "none";
    }

    const mobileError = document.getElementById("mobileError");
    if (!/^[6-9]\d{9}$/.test(mobile)) {
        mobileError.style.display = "block";
        valid = false;
    } else {
        mobileError.style.display = "none";
    }

    const rollError = document.getElementById("rollNumberError");
    if (!/^\d{1,15}$/.test(rollNumber)) {
        rollError.style.display = "block";
        valid = false;
    } else {
        rollError.style.display = "none";
    }
    const passwordError = document.getElementById("passwordError");
    const strongPasswordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    if (!strongPasswordRegex.test(password)) {
        passwordError.style.display = "block";
        valid = false;
    } else {
        passwordError.style.display = "none";
    }
    const confirmError = document.getElementById("confirmPasswordError");
    if (password !== confirmPassword) {
        confirmError.style.display = "block";
        valid = false;
    } else {
        confirmError.style.display = "none";
    }

    const effectiveDuration = getEffectiveDuration();
    if (!effectiveDuration) {
        if (durationSelect.value === "Other") {
            durationError.style.display = "block";
        }
        valid = false;
    }

    if (!registerForm.checkValidity() || !valid) {
        registerForm.reportValidity();
        registerMessage.style.color = "red";
        registerMessage.textContent = "Please fix the highlighted fields and try again.";
        return;
    }

    const payload = {
        full_name: document.getElementById("fullName").value.trim(),
        email: email,
        mobile: mobile,
        password: password,
        college: document.getElementById("collegeSelect").value === "Other"
            ? document.getElementById("collegeOther").value.trim()
            : document.getElementById("collegeSelect").value,
        department: document.getElementById("departmentSelect").value === "Other"
            ? document.getElementById("departmentOther").value.trim()
            : document.getElementById("departmentSelect").value,
        degree: document.getElementById("degreeSelect").value === "Other"
            ? document.getElementById("degreeOther").value.trim()
            : document.getElementById("degreeSelect").value,
        roll_number: rollNumber,
        year_of_study: yearSelect.value,
        semester: semesterSelect.value,
        domain: document.getElementById("domain").value,
        duration_days: effectiveDuration,
        mode: document.getElementById("mode").value,
        starting_date: startDate.value
    };

    const button = document.getElementById("registerButton");
    button.disabled = true;
    button.textContent = "Registering...";

    try {
        const response = await fetch("/api/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": getCookie("csrftoken")
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (response.ok) {
            registerMessage.style.color = "green";
            registerMessage.textContent = result.message || "Registration successful!";
            registerForm.reset();
            endDate.value = "";
            document.querySelectorAll(".custom-input").forEach(el => el.style.display = "none");
            semesterSelect.innerHTML = '<option value="">Select Year First</option>';
            if (result.redirect) {
                window.location.href = result.redirect;
            }
        } else {
            registerMessage.style.color = "red";
            registerMessage.textContent = result.error || result.message || "Registration failed (email may already be registered).";
        }
    } catch (error) {
        registerMessage.style.color = "red";
        registerMessage.textContent = "Unable to connect to the server. Please try again.";
    } finally {
        button.disabled = false;
        button.textContent = "Create Account & Register";
    }
});