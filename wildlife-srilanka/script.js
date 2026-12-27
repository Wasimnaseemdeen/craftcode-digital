
// Update copyright year
document.getElementById("year").textContent = new Date().getFullYear();

// Close mobile menu after selecting a navigation link
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.querySelectorAll(".navbar nav a");

navLinks.forEach(link => {
    link.addEventListener("click", () => {
        menuToggle.checked = false;
    });
});

// Reveal sections as visitors scroll
const revealElements = document.querySelectorAll(
    ".intro-section, .wildlife-section, .parks-section, .conservation"
);

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.15
});

revealElements.forEach(element => {
    element.classList.add("reveal");
    revealObserver.observe(element);
});
