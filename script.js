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
        const lang = document.documentElement.lang;
        const t = typeof translations !== "undefined" ? translations[lang] : null;
        iframe.title = (t && t.map_title) || mapFacade.dataset.title;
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


// Küpsiste nõusolek: Google Analytics laetakse ainult pärast „Hyväksy“ vajutamist
const consentBanner = document.querySelector(".consent");
if (consentBanner) {
    const GA_ID = "G-KW1P29FR4W";

    const getConsent = () => {
        try { return localStorage.getItem("consent"); } catch (e) { return null; }
    };

    const removeGaCookies = () => {
        const host = location.hostname;
        document.cookie.split(";").forEach(c => {
            const name = c.split("=")[0].trim();
            if (!name.startsWith("_ga")) return;
            [host, "." + host, "." + host.replace(/^www\./, "")].forEach(domain => {
                document.cookie = `${name}=; Max-Age=0; path=/; domain=${domain}`;
            });
            document.cookie = `${name}=; Max-Age=0; path=/`;
        });
    };

    const setConsent = (value) => {
        try { localStorage.setItem("consent", value); } catch (e) {}
        consentBanner.hidden = true;
        if (value === "granted") {
            window.loadAnalytics && window.loadAnalytics();
        } else {
            window["ga-disable-" + GA_ID] = true;
            removeGaCookies();
        }
    };

    consentBanner.querySelector(".consent-accept").addEventListener("click", () => setConsent("granted"));
    consentBanner.querySelector(".consent-decline").addEventListener("click", () => setConsent("denied"));

    document.querySelectorAll(".consent-open").forEach(btn => {
        btn.addEventListener("click", () => {
            consentBanner.hidden = false;
            consentBanner.querySelector(".consent-accept").focus();
        });
    });

    if (!getConsent()) consentBanner.hidden = false;
}
