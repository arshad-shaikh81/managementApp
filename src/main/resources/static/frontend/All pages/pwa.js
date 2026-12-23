if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js");

// Opening animation: sirf installed app me, har baar app khulne par ek hi baar
(function () {
    const installed = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    if (!installed || location.pathname === "/") return;

    // Page badalne par animation wahi se aage chalti hai, beech me katti nahi
    const start = Number(sessionStorage.getItem("splashStart")) || Date.now();
    const elapsed = Date.now() - start;
    if (elapsed >= 1800) return;
    sessionStorage.setItem("splashStart", start);

    const font = document.createElement("link");
    font.rel = "stylesheet";
    font.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@500;700&display=swap";
    document.head.appendChild(font);

    const splash = document.createElement("div");
    splash.innerHTML = '<img src="/icon-512.png" alt=""><p>Asalib <span>Park</span><small>RESIDENT PORTAL</small></p>';
    splash.style.cssText = "position:fixed;inset:0;z-index:99999;background:#fff;display:flex;" +
        "flex-direction:column;align-items:center;justify-content:center";

    const logo = splash.querySelector("img");
    logo.style.cssText = "width:68vw;max-width:320px;aspect-ratio:1;border-radius:18%";

    const name = splash.querySelector("p");
    name.style.cssText = "margin:20px 0 0;text-align:center;color:#0f1b33;" +
        "font:700 30px Poppins,'Segoe UI',system-ui,sans-serif;letter-spacing:-0.5px";
    name.querySelector("span").style.cssText = "background:linear-gradient(100deg,#2563eb,#0ea5e9);" +
        "-webkit-background-clip:text;background-clip:text;color:transparent";
    name.querySelector("small").style.cssText = "display:block;margin-top:4px;color:#64748b;" +
        "font-size:11px;font-weight:500;letter-spacing:3px";

    document.documentElement.appendChild(splash);

    // Android splash wale size se shuru hokar logo chhota hota hai
    logo.animate(
        [{ transform: "scale(1)" }, { transform: "scale(.5)" }],
        { duration: 700, easing: "ease-in-out", fill: "both" }
    );
    name.style.marginTop = "-40px";
    name.animate(
        [{ transform: "translateY(20px)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }],
        { duration: 500, delay: 400, fill: "both" }
    );
    splash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 1400, fill: "forwards" })
        .onfinish = () => splash.remove();

    splash.getAnimations({ subtree: true }).forEach((a) => (a.currentTime = elapsed));
})();

;if (localStorage.getItem('token')) localStorage.setItem('hasLoggedIn', '1');