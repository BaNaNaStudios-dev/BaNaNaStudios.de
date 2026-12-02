"use strict";

/* =====================================================================
   HIER KANNST DU ALLES ÄNDERN
   ===================================================================== */

/* Der Code (Bindestriche und Leerzeichen sind egal beim Eingeben) */
const LEAK_CODE = "31-34-78";

/* Wann das Leak erscheint: Jahr, Monat, Tag, Stunde, Minute (deutsche Zeit) */
const LEAK_ZEIT = { jahr: 2026, monat: 12, tag: 18, stunde: 2, minute: 0 };

/* Was abgespielt wird, wenn die Zeit vorbei ist. Nimm EINE der Möglichkeiten:

   1) YouTube-Video:  nur die ID eintragen. Beispiel: bei
      https://www.youtube.com/watch?v=abc123XYZ00  ist die ID  abc123XYZ00
      (bei Shorts: https://www.youtube.com/shorts/abc123XYZ00 genauso)
   2) Eigene Videodatei: lade sie zu GitHub hoch und trage den Dateinamen
      bei LEAK_VIDEO_DATEI ein, z. B. "leak.mp4"
   Lass beides leer, dann steht nur der Text "Das Leak ist da!". */
const LEAK_YOUTUBE_ID = "";
const LEAK_VIDEO_DATEI = "";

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

function zeigeLeak() {
    if (revealed) return;
    revealed = true;
    gate.hidden = true;
    countdown.hidden = true;
    reveal.hidden = false;

    const player = el("leak-player");
    player.replaceChildren();

    if (LEAK_YOUTUBE_ID) {
        const frame = document.createElement("iframe");
        frame.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(LEAK_YOUTUBE_ID) + "?autoplay=1&rel=0";
        frame.title = "Leak";
        frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        frame.allowFullscreen = true;
        player.append(frame);
    } else if (LEAK_VIDEO_DATEI) {
        const video = document.createElement("video");
        video.src = LEAK_VIDEO_DATEI;
        video.controls = true;
        video.autoplay = true;
        video.playsInline = true;
        player.append(video);
        video.play().catch(() => {});   /* falls der Browser Autoplay mit Ton blockt, bleibt der Play-Knopf */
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
