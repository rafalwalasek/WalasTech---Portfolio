/* =========================
   ACTIVE NAVIGATION
   ========================= */
const sections = document.querySelectorAll("main > section");
const navLinks = document.querySelectorAll(".nav-link");
const header = document.querySelector(".header");

// Aktywna jest ostatnia sekcja, która minęła linię w 1/3 widocznego obszaru
// pod nagłówkiem. Działa niezależnie od wysokości sekcji.
function updateActiveLink() {
    const headerHeight = header.offsetHeight;
    const line = headerHeight + (window.innerHeight - headerHeight) / 3;
    const atBottom = window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
    let current = sections[0];

    sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= line) {
            current = section;
        }
    });
    if (atBottom) {
        current = sections[sections.length - 1];
    }

    navLinks.forEach((link) => {
        const isCurrent = link.getAttribute("href") === `#${current.id}`;

        link.classList.toggle("active", isCurrent);
        if (isCurrent) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

window.addEventListener("scroll", updateActiveLink, { passive: true });
window.addEventListener("resize", updateActiveLink);
window.addEventListener("load", updateActiveLink);
updateActiveLink();

/* =========================
   MOBILE MENU
   ========================= */
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");
function setMenuState(isOpen) {
    menuToggle.classList.toggle("active", isOpen);
    navigation.classList.toggle("active", isOpen);

    menuToggle.setAttribute("aria-expanded", isOpen);
    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Zamknij menu" : "Otwórz menu"
    );
}
menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.classList.contains("active");
    setMenuState(!isOpen);
});
navLinks.forEach((link) => {
    link.addEventListener("click", () => {
        setMenuState(false);
    });
});

// Escape zamyka menu i wraca fokusem na przycisk
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.classList.contains("active")) {
        setMenuState(false);
        menuToggle.focus();
    }
});
// fokus wyszedł poza przycisk i menu – zamykamy, nie przenosząc fokusu
header.addEventListener("focusout", (event) => {
    const next = event.relatedTarget;

    if (next && next !== menuToggle && !navigation.contains(next)) {
        setMenuState(false);
    }
});

/* =========================
   TYPEWRITER
   ========================= */
// jedna rola wpisana raz (ok. 1,5 s), potem kursor przestaje migać
const typedText = document.querySelector("#typed-text");
const typingCursor = document.querySelector(".typing-cursor");
const role = document.querySelector("#role-name").textContent.trim();
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function typeText(letterCount) {
    typedText.textContent = role.substring(0, letterCount);

    if (letterCount < role.length) {
        setTimeout(typeText, 100, letterCount + 1);
    } else {
        typingCursor.classList.add("is-done");
    }
}
typeText(reducedMotion.matches ? role.length : 0);

/* =========================
   FOOTER YEAR
   ========================= */
document.getElementById("current-year").textContent =
    new Date().getFullYear();

