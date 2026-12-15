"use strict";
const WINTER_AN = true;
const WINTER_ENDE = new Date(2027, 0, 10);   /* 10. Januar 2027 (Monat: 0 = Januar) */

(function () {
    if (!WINTER_AN || Date.now() > WINTER_ENDE.getTime()) return;

    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lang = () => localStorage.getItem("banana-language") === "en" ? "en" : "de";
    const store = {
        get() { try { return localStorage.getItem("banana-snow") !== "off"; } catch (e) { return true; } },
        set(on) { try { localStorage.setItem("banana-snow", on ? "on" : "off"); } catch (e) {} }
    };

   
    const HAT = "data:image/svg+xml," + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 56">' +
        '<path d="M8 44C10 20 24 6 46 4c6 2 8 8 4 14 6 6 8 16 8 26z" fill="#d7263d"/>' +
        '<path d="M4 38c14 8 40 8 58-2 2 6 0 12-4 14-16 6-42 4-54-4z" fill="#fff"/>' +
        '<circle cx="48" cy="6" r="7" fill="#fff"/></svg>');

    const css = `
    .winter-snow { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 90; }

    .winter-lights { position: absolute; left: 0; right: 0; bottom: -17px; height: 24px; pointer-events: none; overflow: hidden; }
    .winter-lights::before { content: ""; position: absolute; left: -2%; right: -2%; top: -14px; height: 22px; border-bottom: 2px solid #1d2a1d; border-radius: 0 0 50% 50% / 0 0 100% 100%; opacity: .8; }
    .winter-bulb { position: absolute; top: 3px; width: 9px; height: 13px; border-radius: 50% 50% 55% 55%; background: var(--c); box-shadow: 0 0 10px 2px var(--c); animation: winter-twinkle 2.4s ease-in-out infinite; animation-delay: var(--d); }
    .winter-bulb::before { content: ""; position: absolute; left: 2px; top: -4px; width: 5px; height: 5px; background: #2b2f26; border-radius: 1px; }
    @keyframes winter-twinkle { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }

    .logo { position: relative; }
    .header .logo::before {
        content: ""; position: absolute; left: -9px; top: -13px; width: 28px; height: 25px; z-index: 2;
        background: url("${HAT}") center / contain no-repeat; transform: rotate(-14deg); pointer-events: none;
    }

    .overview-card, .content-card, .news-card, .leak-card { position: relative; }
    .overview-card::before, .content-card::before, .news-card::before, .leak-card::before {
        content: ""; position: absolute; top: -1px; left: 14px; right: 14px; height: 9px; z-index: 3; pointer-events: none;
        background: #f4fbff; border-radius: 0 0 12px 12px;
        box-shadow: 0 0 6px rgba(255,255,255,.45); opacity: .92;
    }

    .winter-greeting { flex-basis: 100%; text-align: center; color: var(--muted, #9aa); font-weight: 700; margin: 6px 0 0; width: 100%; }

    .winter-toggle {
        position: fixed; left: 16px; bottom: 16px; z-index: 95; width: 42px; height: 42px; border-radius: 50%;
        border: 1px solid var(--border, #333); background: var(--surface, #111); color: #bfe6ff; font-size: 20px; line-height: 1; cursor: pointer; opacity: .85;
    }
    .winter-toggle:hover { opacity: 1; }
    .winter-toggle.off { color: #667; text-decoration: line-through; }

    @media (prefers-reduced-motion: reduce) { .winter-bulb { animation: none; } }
    @media (max-width: 560px) { .header .logo::before { width: 22px; height: 20px; left: -7px; top: -10px; } }
    `;

    /* ---------- Lichterkette ---------- */
    const COLORS = ["#ff4d5e", "#ffd23f", "#4dd5ff", "#7dff6b", "#ff8be6"];
    function buildLights(header) {
        let box = header.querySelector(".winter-lights");
        if (box) box.remove();
        box = document.createElement("div");
        box.className = "winter-lights";
        box.setAttribute("aria-hidden", "true");
        const w = header.clientWidth;
        const count = Math.max(8, Math.floor(w / 46));
        for (let i = 0; i < count; i++) {
            const x = (i + 0.5) / count;
            const sag = Math.sin(x * Math.PI);               
            const bulb = document.createElement("span");
            bulb.className = "winter-bulb";
            bulb.style.left = "calc(" + (x * 100).toFixed(2) + "% - 4px)";
            bulb.style.top = (2 + sag * 3).toFixed(1) + "px";
            bulb.style.setProperty("--c", COLORS[i % COLORS.length]);
            bulb.style.setProperty("--d", ((i * 0.37) % 2.4).toFixed(2) + "s");
            box.append(bulb);
        }
        header.append(box);
    }

    let canvas = null, ctx = null, flakes = [], running = false, last = 0, w = 0, h = 0;

    function sizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth; h = window.innerHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const n = Math.min(110, Math.round(w / (w < 600 ? 14 : 16)));
        while (flakes.length < n) flakes.push(newFlake(true));
        flakes.length = n;
    }

    function newFlake(anywhere) {
        return {
            x: Math.random() * w, y: anywhere ? Math.random() * h : -10,
            r: 1 + Math.random() * 2.6, v: 22 + Math.random() * 44,
            s: Math.random() * Math.PI * 2, a: 0.5 + Math.random() * 0.5
        };
    }

    function frame(t) {
        if (!running) return;
        const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
        last = t;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "#fff";
        for (const f of flakes) {
            f.y += f.v * dt;
            f.s += dt * 1.2;
            f.x += Math.sin(f.s) * 18 * dt;
            if (f.y > h + 8) Object.assign(f, newFlake(false), { x: Math.random() * w });
            ctx.globalAlpha = f.a;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, 6.2832);
            ctx.fill();
        }
        requestAnimationFrame(frame);
    }

    function startSnow() {
        if (reduce || running) return;
        if (!canvas) {
            canvas = document.createElement("canvas");
            canvas.className = "winter-snow";
            canvas.setAttribute("aria-hidden", "true");
            ctx = canvas.getContext("2d");
            document.body.append(canvas);
            window.addEventListener("resize", () => { sizeCanvas(); const hd = document.querySelector(".header"); if (hd) buildLights(hd); });
        }
        canvas.style.display = "block";
        sizeCanvas();
        running = true;
        last = performance.now();
        requestAnimationFrame(frame);
    }

    function stopSnow() {
        running = false;
        if (canvas) canvas.style.display = "none";
    }

    
    function init() {
        const style = document.createElement("style");
        style.textContent = css;
        document.head.append(style);

        const header = document.querySelector(".header");
        if (header) buildLights(header);

        const footer = document.querySelector(".footer");
        if (footer) {
            const p = document.createElement("p");
            p.className = "winter-greeting";
            const text = { de: "🎄 Frohe Weihnachten und einen guten Rutsch! ❄️", en: "🎄 Merry Christmas and a happy new year! ❄️" };
            p.textContent = text[lang()];
            footer.append(p);
            document.getElementById("language-select")?.addEventListener("change", () => setTimeout(() => { p.textContent = text[lang()]; }, 0));
        }

        if (!reduce) {
            const toggle = document.createElement("button");
            toggle.type = "button";
            toggle.className = "winter-toggle";
            toggle.textContent = "❄";
            const sync = on => {
                toggle.classList.toggle("off", !on);
                toggle.setAttribute("aria-pressed", String(on));
                const t = { de: on ? "Schnee ausschalten" : "Schnee einschalten", en: on ? "Turn snow off" : "Turn snow on" };
                toggle.title = toggle.ariaLabel = t[lang()];
            };
            let on = store.get();
            sync(on);
            toggle.addEventListener("click", () => { on = !on; store.set(on); sync(on); on ? startSnow() : stopSnow(); });
            document.body.append(toggle);
            if (on) startSnow();
        }

        document.addEventListener("visibilitychange", () => {
            if (document.hidden) running = false;
            else if (store.get() && !reduce) { running = false; startSnow(); }
        });
    }

    if (document.body) init(); else document.addEventListener("DOMContentLoaded", init);
})();
