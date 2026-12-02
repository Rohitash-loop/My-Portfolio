"use strict";

const navigationLinks = [...document.querySelectorAll(".nav-links a")];
const sections = [...document.querySelectorAll("main > section[id]")];
const progressBar = document.getElementById("readingProgress");
const backToTop = document.getElementById("backToTop");
const commandPalette = document.getElementById("commandPalette");
const themeToggle = document.getElementById("themeToggle");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function updateScrollUI() {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
    progressBar.style.width = `${Math.min(progress, 100)}%`;
    backToTop.classList.toggle("is-visible", window.scrollY > 500);
}

window.addEventListener("scroll", updateScrollUI, { passive: true });
window.addEventListener("resize", updateScrollUI);
updateScrollUI();

backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
});

const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navigationLinks.forEach((link) => {
            const active = link.hash === `#${entry.target.id}`;
            link.classList.toggle("active", active);
            if (active) link.setAttribute("aria-current", "page");
            else link.removeAttribute("aria-current");
        });
    });
}, { rootMargin: "-25% 0px -65% 0px" });

sections.forEach((section) => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
    });
}, { threshold: 0.12 });

if (!reduceMotion) {
    document.querySelectorAll(".section-title, .card, .education-card, .skill-category, .project-card, .timeline-item")
        .forEach((element) => {
            element.classList.add("reveal");
            revealObserver.observe(element);
        });
}

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && commandPalette.open) {
        commandPalette.close();
        return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        commandPalette.showModal();
    }
});

document.getElementById("closePalette").addEventListener("click", () => commandPalette.close());
commandPalette.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => commandPalette.close());
});
commandPalette.addEventListener("click", (event) => {
    if (event.target === commandPalette) commandPalette.close();
});

const filterButtons = [...document.querySelectorAll(".filter-button")];
const projectCards = [...document.querySelectorAll(".project-card")];
const emptyProjects = document.getElementById("emptyProjects");

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const filter = button.dataset.filter;
        let visibleCount = 0;
        filterButtons.forEach((item) => {
            const active = item === button;
            item.classList.toggle("is-active", active);
            item.setAttribute("aria-pressed", String(active));
        });
        projectCards.forEach((card) => {
            const visible = filter === "all" || card.dataset.category === filter;
            card.hidden = !visible;
            if (visible) visibleCount += 1;
        });
        emptyProjects.hidden = visibleCount > 0;
    });
});

const roles = ["Data Analyst", "Software Developer", "Computer Science Researcher"];
const typedRole = document.getElementById("typedRole");
let roleIndex = 0;

if (!reduceMotion) {
    window.setInterval(() => {
        roleIndex = (roleIndex + 1) % roles.length;
        typedRole.textContent = roles[roleIndex];
    }, 2200);
}

const savedTheme = localStorage.getItem("portfolio-theme");
if (savedTheme === "dark") document.body.dataset.theme = "dark";
themeToggle.textContent = document.body.dataset.theme === "dark" ? "Light" : "Dark";
themeToggle.setAttribute("aria-label", `Switch to ${document.body.dataset.theme === "dark" ? "light" : "dark"} theme`);

themeToggle.addEventListener("click", () => {
    const isDark = document.body.dataset.theme !== "dark";
    if (isDark) document.body.dataset.theme = "dark";
    else delete document.body.dataset.theme;
    localStorage.setItem("portfolio-theme", isDark ? "dark" : "light");
    themeToggle.textContent = isDark ? "Light" : "Dark";
    themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
});

document.querySelectorAll("[data-mailto-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const formData = new FormData(form);
        const subject = form.classList.contains("feedback-form") ? "Portfolio feedback" : formData.get("subject");
        const lines = [...formData.entries()]
            .filter(([key]) => key !== "subject")
            .map(([key, value]) => `${key}: ${value}`);
        const mailto = `mailto:rohitashchawla18@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
        window.location.href = mailto;
    });
});

if (window.matchMedia("(pointer: fine)").matches && !reduceMotion) {
    const cursor = document.createElement("span");
    cursor.className = "custom-cursor";
    cursor.setAttribute("aria-hidden", "true");
    document.body.append(cursor);
    document.body.classList.add("has-custom-cursor");
    window.addEventListener("pointermove", (event) => {
        cursor.style.left = `${event.clientX}px`;
        cursor.style.top = `${event.clientY}px`;
    }, { passive: true });
    document.querySelectorAll("a, button").forEach((element) => {
        element.addEventListener("pointerenter", () => cursor.classList.add("is-hovering"));
        element.addEventListener("pointerleave", () => cursor.classList.remove("is-hovering"));
    });
}
