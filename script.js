const menuButton = document.querySelector(".menu-toggle");
const menu = document.querySelector(".nav-links");
const backToTop = document.querySelector(".back-to-top");
const hero = document.querySelector(".hero");

const anchorLinks = document.querySelectorAll('.nav-links a[href^="#"], .logo-container a[href^="#"]');

function closeMenu() {
    menu.classList.remove("active");
    menuButton.setAttribute("aria-expanded", "false");
}

function scrollToElement(element) {
    if (!element) return;

    const headerHeight = document.querySelector("header").offsetHeight;

    window.scrollTo({
        top: element === document.body ? 0 : element.offsetTop - headerHeight + 1,
        behavior: "smooth"
    });
}

window.addEventListener("scroll", () => {
    backToTop.classList.toggle("show", window.scrollY > hero.offsetHeight * .8);
}, { passive: true });

anchorLinks.forEach(link => {
    link.addEventListener("click", (e) => {
        e.preventDefault();
        closeMenu();

        const target = document.getElementById(link.getAttribute("href").substring(1));
        scrollToElement(target);
    });
});

// Broneerimislink (väline) sulgeb lihtsalt menüü
menu.querySelectorAll('a:not([href^="#"])').forEach(link => {
    link.addEventListener("click", closeMenu);
});

backToTop.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
});

menuButton.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = menu.classList.toggle("active");
    menuButton.setAttribute("aria-expanded", String(open));
});

document.addEventListener("click", (e) => {
    if (!menu.contains(e.target) && !menuButton.contains(e.target)) {
        closeMenu();
    }
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
});

// Kaart laetakse alles klõpsu peale (Google Maps on ~470 KB JavaScripti)
const mapFacade = document.querySelector(".map-facade");
if (mapFacade) {
    mapFacade.querySelector(".map-load").addEventListener("click", () => {
        const iframe = document.createElement("iframe");
        iframe.className = "map";
        iframe.src = mapFacade.dataset.src;
        iframe.title = mapFacade.dataset.title;
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = "no-referrer-when-downgrade";
        mapFacade.replaceWith(iframe);
        iframe.focus();
    });
}

// Safari ei joonista triibulist pealkirja pärast fondi laadimist uuesti,
// mistõttu tähed võivad jääda lõigatuks. Sunnime ühe ümberjoonistamise.
const fadeTitle = document.querySelector(".fade-title");
if (fadeTitle && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
        fadeTitle.style.webkitBackgroundClip = "border-box";
        requestAnimationFrame(() => {
            fadeTitle.style.webkitBackgroundClip = "";
        });
    });
}
