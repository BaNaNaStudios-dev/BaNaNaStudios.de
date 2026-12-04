"use strict";

/* =====================================================================
   HIER KANNST DU ALLES ÄNDERN
   ===================================================================== */

/* Der Code (Bindestriche und Leerzeichen sind egal beim Eingeben) */
const LEAK_CODE = "31-34-78";

/* Wann das Leak erscheint: Jahr, Monat, Tag, Stunde, Minute (deutsche Zeit) */
const LEAK_ZEIT = { jahr: 2026, monat: 12, tag: 18, stunde: 2, minute: 0 };

/* Das Video, das abgespielt wird. Die Datei muss im selben GitHub-Ordner
   liegen wie diese Datei und genau so heißen. Es wird im Vollbild gespielt.
   (Alternativ kannst du bei LEAK_YOUTUBE_ID eine YouTube-ID eintragen, dann
   LEAK_VIDEO_DATEI leer lassen.) */
const LEAK_VIDEO_DATEI = "TRANSMISSION_001_morse.mp4";
const LEAK_YOUTUBE_ID = "";

/* ===================================================================== */

/* 18.12.2026 02:00 in Deutschland (Winterzeit = UTC+1) → in Weltzeit umrechnen.
   Berechnet die deutsche Zeit korrekt, auch bei Sommerzeit. */
function berlinZuTimestamp(z) {
    const wunsch = Date.UTC(z.jahr, z.monat - 1, z.tag, z.stunde, z.minute);
    let ts = wunsch;
    for (let i = 0; i < 2; i++) {
        const teile = new Intl.DateTimeFormat("en-GB", {
            timeZone: "Europe/Berlin", hourCycle: "h23", year: "numeric", month: "2-digit",
            day: "2-digit", hour: "2-digit", minute: "2-digit"
        }).formatToParts(new Date(ts)).reduce((a, p) => (a[p.type] = p.value, a), {});
        const alsUtc = Date.UTC(+teile.year, +teile.month - 1, +teile.day, +teile.hour, +teile.minute);
        ts += wunsch - alsUtc;
    }
    return ts;
}

const ZIEL = berlinZuTimestamp(LEAK_ZEIT);
const SPEICHER = "banana-leak-unlocked";

const el = id => document.getElementById(id);
const gate = el("leak-gate"), countdown = el("leak-countdown"), reveal = el("leak-reveal");
let timer = null, revealed = false;

function normal(s) { return String(s).replace(/[^0-9a-z]/gi, "").toLowerCase(); }

function istFreigeschaltet() {
    try { return localStorage.getItem(SPEICHER) === normal(LEAK_CODE); } catch (e) { return false; }
}

function merken() {
    try { localStorage.setItem(SPEICHER, normal(LEAK_CODE)); } catch (e) {}
}

function zeigeCountdown() {
    gate.hidden = true;
    countdown.hidden = false;
    tick();
    timer = setInterval(tick, 250);
}

function tick() {
    const rest = ZIEL - Date.now();
    if (rest <= 0) {
        clearInterval(timer);
        zeigeLeak();
        return;
    }
    const s = Math.floor(rest / 1000);
    const zwei = n => String(n).padStart(2, "0");
    el("cd-days").textContent = zwei(Math.floor(s / 86400));
    el("cd-hours").textContent = zwei(Math.floor(s % 86400 / 3600));
    el("cd-minutes").textContent = zwei(Math.floor(s % 3600 / 60));
    el("cd-seconds").textContent = zwei(s % 60);
}

let overlay = null, overlayVideo = null;

function schliessen() {
    if (!overlay) return;
    if (overlayVideo && overlayVideo.pause) overlayVideo.pause();
    overlay.remove();
    overlay = null;
    overlayVideo = null;
    document.body.classList.remove("leak-open");
    document.removeEventListener("keydown", beiTaste);
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
}

function beiTaste(event) { if (event.key === "Escape") schliessen(); }

/* Spielt das Video im Vollbild ab, oben rechts ist ein Kreuz zum Schließen */
function spieleVoll() {
    if (overlay || (!LEAK_VIDEO_DATEI && !LEAK_YOUTUBE_ID)) return;
    const en = localStorage.getItem("banana-language") === "en";

    overlay = document.createElement("div");
    overlay.className = "leak-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");

    const kreuz = document.createElement("button");
    kreuz.type = "button";
    kreuz.className = "leak-close";
    kreuz.setAttribute("aria-label", en ? "Close" : "Schließen");
    kreuz.textContent = "\u2715";
    kreuz.addEventListener("click", schliessen);

    if (LEAK_VIDEO_DATEI) {
        const video = document.createElement("video");
        video.src = LEAK_VIDEO_DATEI;
        video.controls = true;
        video.autoplay = true;
        video.playsInline = true;
        video.className = "leak-fullvideo";
        overlayVideo = video;
        overlay.append(video, kreuz);

        /* Ton-Autoplay kann der Browser blockieren: dann großen Play-Knopf zeigen */
        const start = video.play();
        if (start && start.catch) {
            start.catch(() => {
                if (!overlay || overlayVideo !== video) return;   /* inzwischen geschlossen */
                const knopf = document.createElement("button");
                knopf.type = "button";
                knopf.className = "leak-bigplay";
                knopf.setAttribute("aria-label", en ? "Play" : "Abspielen");
                knopf.addEventListener("click", () => { knopf.remove(); video.play().catch(() => {}); });
                overlay.append(knopf);
            });
        }
        video.addEventListener("ended", () => { /* am Ende bleibt das Bild stehen, Kreuz zum Schließen */ });
    } else {
        const frame = document.createElement("iframe");
        frame.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(LEAK_YOUTUBE_ID) + "?autoplay=1&rel=0";
        frame.title = "Leak";
        frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        frame.allowFullscreen = true;
        frame.className = "leak-fullvideo";
        overlay.append(frame, kreuz);
    }

    document.body.append(overlay);
    document.body.classList.add("leak-open");
    document.addEventListener("keydown", beiTaste);
    kreuz.focus();

    /* Echtes Browser-Vollbild, falls erlaubt (sonst deckt das Overlay trotzdem alles ab) */
    if (overlay.requestFullscreen) overlay.requestFullscreen().catch(() => {});
}

/* Wenn der Nutzer das Browser-Vollbild mit Esc verlässt, auch das Overlay schließen */
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && overlay) schliessen(); });

function zeigeLeak() {
    if (revealed) return;
    revealed = true;
    gate.hidden = true;
    countdown.hidden = true;
    reveal.hidden = false;

    const player = el("leak-player");
    player.replaceChildren();

    if (LEAK_VIDEO_DATEI || LEAK_YOUTUBE_ID) {
        const en = localStorage.getItem("banana-language") === "en";
        const nochmal = document.createElement("button");
        nochmal.type = "button";
        nochmal.className = "button primary";
        nochmal.textContent = en ? "Play again" : "Nochmal abspielen";
        nochmal.addEventListener("click", spieleVoll);
        player.append(nochmal);
        player.classList.add("leak-again");
        spieleVoll();
    } else {
        player.hidden = true;
    }
}

gate.addEventListener("submit", event => {
    event.preventDefault();
    const fehler = el("leak-error");
    if (normal(el("leak-code").value) === normal(LEAK_CODE)) {
        fehler.textContent = "";
        merken();
        if (Date.now() >= ZIEL) zeigeLeak(); else zeigeCountdown();
    } else {
        const en = localStorage.getItem("banana-language") === "en";
        fehler.textContent = en ? "Wrong code." : "Falscher Code.";
        el("leak-code").select();
    }
});

if (istFreigeschaltet()) {
    if (Date.now() >= ZIEL) zeigeLeak(); else zeigeCountdown();
}
