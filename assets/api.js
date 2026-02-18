/**
 * NexLearn — API Connector
 * Connects your HTML frontend to the Flask + MySQL backend
 */

const API_BASE = "https://mysql-bdor.onrender.com/api";

// ── Token & User Storage ──────────────────────────────────────
const Auth = {
    getToken() { return localStorage.getItem("nl_token"); },
    setToken(t) { localStorage.setItem("nl_token", t); },
    removeToken() { localStorage.removeItem("nl_token"); },
    getUser() { return JSON.parse(localStorage.getItem("nl_user") || "null"); },
    setUser(u) { localStorage.setItem("nl_user", JSON.stringify(u)); },
    removeUser() { localStorage.removeItem("nl_user"); },
    isLoggedIn() { return !!this.getToken(); },
    logout() {
        this.removeToken();
        this.removeUser();
        sessionStorage.removeItem("nlUser");
        window.location.href = "index.html";
    }
};

// ── Base Fetch ────────────────────────────────────────────────
async function apiFetch(endpoint, options = {}) {
    const token = Auth.getToken();
    const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {})
    };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    try {
        const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });

        let data = {};
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
            data = await res.json();
        } else {
            // Handle non-JSON (e.g. 404 or 500 HTML error pages)
            throw { status: res.status, message: `Server error (${res.status}). Please try again later.` };
        }

        if (!res.ok) throw { status: res.status, message: data.error || "Something went wrong." };
        return data;
    } catch (err) {
        if (err.status) throw err;
        console.error("Fetch error:", err);
        throw { status: 0, message: "Cannot reach server. Please check your connection." };
    }
}

// ── Auth API ──────────────────────────────────────────────────
const AuthAPI = {
    async register({ first_name, last_name, email, password }) {
        const data = await apiFetch("/auth/register", {
            method: "POST",
            body: JSON.stringify({ first_name, last_name, email, password })
        });
        Auth.setToken(data.token);
        Auth.setUser(data.user);
        return data;
    },

    async login({ email, password }) {
        const data = await apiFetch("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password })
        });
        Auth.setToken(data.token);
        Auth.setUser(data.user);
        return data;
    },

    async getMe() {
        const data = await apiFetch("/auth/me");
        Auth.setUser(data.user);
        return data.user;
    },

    async updateProfile(payload) {
        const data = await apiFetch("/auth/profile", {
            method: "PUT",
            body: JSON.stringify(payload)
        });
        Auth.setUser(data.user);
        return data.user;
    }
};

// ── Courses API ───────────────────────────────────────────────
const CoursesAPI = {
    async list({ category = "", search = "", sort = "popular", page = 1 } = {}) {
        const q = new URLSearchParams({ category, search, sort, page }).toString();
        return apiFetch(`/courses/?${q}`);
    },
    async enroll(courseId) {
        return apiFetch(`/courses/${courseId}/enroll`, { method: "POST" });
    },
    async updateProgress(courseId, payload) {
        return apiFetch(`/courses/${courseId}/progress`, {
            method: "PUT",
            body: JSON.stringify(payload)
        });
    },
    async myEnrollments() {
        return apiFetch("/courses/my/enrolled");
    }
};

// ── Dashboard API ─────────────────────────────────────────────
const DashboardAPI = {
    async stats() {
        return apiFetch("/dashboard/stats");
    }
};

// ── Contact API ───────────────────────────────────────────────
const ContactAPI = {
    async send(payload) {
        return apiFetch("/contact/", {
            method: "POST",
            body: JSON.stringify(payload)
        });
    }
};

// ── Require Login Guard ───────────────────────────────────────
function requireAuth() {
    if (!Auth.isLoggedIn()) {
        window.location.href = "login.html";
        return false;
    }
    return true;
}

// ── Wire Login Form ───────────────────────────────────────────
function wireLoginForm() {
    const form = document.getElementById("login-form");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = document.getElementById("login-btn");
        btn.disabled = true;
        btn.textContent = "Logging in...";
        try {
            await AuthAPI.login({
                email: document.getElementById("email").value.trim(),
                password: document.getElementById("password").value
            });
            showToast("Welcome back! Redirecting...", "success");
            setTimeout(() => { window.location.href = "dashboard.html"; }, 800);
        } catch (err) {
            showToast(err.message, "error");
            btn.disabled = false;
            btn.textContent = "Log In";
        }
    });
}

// ── Wire Signup Form ──────────────────────────────────────────
function wireSignupForm() {
    const form = document.getElementById("signup-form");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = document.getElementById("signup-btn");
        btn.disabled = true;
        btn.textContent = "Creating account...";
        try {
            await AuthAPI.register({
                first_name: document.getElementById("fname").value.trim(),
                last_name: document.getElementById("lname").value.trim(),
                email: document.getElementById("email").value.trim(),
                password: document.getElementById("password").value
            });
            showToast("Account created! Welcome to NexLearn 🎉", "success");
            setTimeout(() => { window.location.href = "dashboard.html"; }, 800);
        } catch (err) {
            showToast(err.message, "error");
            btn.disabled = false;
            btn.textContent = "Create Free Account →";
        }
    });
}

// ── Wire Contact Form ─────────────────────────────────────────
function wireContactForm() {
    window.submitContact = async function () {
        try {
            await ContactAPI.send({
                first_name: document.getElementById("c-fname").value.trim(),
                last_name: document.getElementById("c-lname")?.value.trim() || "",
                email: document.getElementById("c-email").value.trim(),
                company: document.getElementById("c-company")?.value.trim() || "",
                topic: document.querySelector(".topic-chip.active")?.textContent || "General",
                message: document.getElementById("c-message").value.trim()
            });
            showToast("Message sent! We'll reply within 24h ✓", "success");
            document.getElementById("c-fname").value = "";
            document.getElementById("c-email").value = "";
            document.getElementById("c-message").value = "";
        } catch (err) {
            showToast(err.message, "error");
        }
    };
}

// ── Load Dashboard Data ───────────────────────────────────────
async function loadDashboardData() {
    if (!Auth.isLoggedIn()) return;
    try {
        const stats = await DashboardAPI.stats();
        const user = Auth.getUser();

        // Update greeting
        const greetEl = document.getElementById("greeting-text");
        if (greetEl && user) {
            const hour = new Date().getHours();
            const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
            greetEl.textContent = `${greet}, ${user.first_name} 👋`;
        }

        // Update stat cards
        const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
        set("stat-enrolled", stats.courses_enrolled);
        set("stat-hours", stats.total_hours + "h");
        set("stat-certs", stats.certificates_earned);

        // Update sidebar name & avatar
        if (user) {
            const nameEl = document.getElementById("sidebar-name");
            const avatarEl = document.getElementById("avatar");
            if (nameEl) nameEl.textContent = user.full_name;
            if (avatarEl) avatarEl.textContent = user.first_name?.charAt(0).toUpperCase();
        }

    } catch (err) {
        console.warn("Dashboard error:", err.message);
    }
}

// ── Auto-init based on page ───────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
    const page = window.location.pathname.split("/").pop();

    if (page === "contact.html") wireContactForm();
    if (page === "dashboard.html") {
        requireAuth();
        loadDashboardData();
    }

    window.logout = () => Auth.logout();
});