
const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("nav");

menuToggle.addEventListener("click", () => {
    navigation.classList.toggle("active");
});

document.querySelectorAll("#nav a").forEach(link => {
    link.addEventListener("click", () => {
        navigation.classList.remove("active");
    });
});

document.getElementById("year").textContent =
    new Date().getFullYear();
