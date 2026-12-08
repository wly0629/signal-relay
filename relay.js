"use strict";

const get = (id) => document.getElementById(id);
const station = get("station");
const pads = {left: get("pad-left"), right: get("pad-right")};
const keys = {ArrowLeft: "left", ArrowRight: "right"};
const KEY = "signal-relay:board:v1";
const nf = new Intl.NumberFormat("en-US");
const timing = window.relayTiming;

let board = {nextId: 1, entries: []};
let storageOK = true;
let boardDamaged = false;

function parseBoard(raw) {
    let saved;
    try {
        saved = JSON.parse(raw);
    } catch (error) {
        if (error instanceof SyntaxError) return null;
        throw error;
    }
    if (!saved || !Number.isSafeInteger(saved.nextId) || saved.nextId < 1 ||
        !Array.isArray(saved.entries) || saved.entries.length > 5 ||
        saved.entries.some(row => !row || !Number.isSafeInteger(row.id) ||
            row.id < 1 || row.id >= saved.nextId || !Number.isSafeInteger(row.score) || row.score < 0)) {
        return null;
    }
    return saved;
}

let savedBoard = null;
try {
    savedBoard = localStorage.getItem(KEY);
} catch {
    storageOK = false;
}
if (savedBoard !== null) {
    const saved = parseBoard(savedBoard);
    if (saved) board = saved;
    else boardDamaged = true;
}

function renderBoard() {
    const list = get("board");
    list.replaceChildren();
    let note = "Scores stay in this browser.";
    if (!storageOK) note = "Scores stay in this tab only.";
    else if (boardDamaged) note = "Saved scores are damaged. Finish a round to start a new board.";
    get("storage-note").textContent = note;
    if (board.entries.length === 0) {
        const empty = document.createElement("li");
        empty.className = "empty";
        empty.textContent = "First score is yours to set.";
        list.append(empty);
    }
    for (const entry of board.entries) {
        const li = document.createElement("li");
        const name = document.createElement("span");
        const score = document.createElement("strong");
        name.textContent = "Player " + String(entry.id).padStart(2, "0");
        score.textContent = nf.format(entry.score);
        li.append(name, score);
        list.append(li);
    }
}

let phase = "idle";
let cue = null;
let cueEnd = 0;
let nextCue = 0;
let started = 0;
let startAt = 0;
let total = 0;
let hits = 0;
let attempts = 0;
let shown = null;
let frame = 0;
let previousSide = null;
let sameSide = 0;

function setPhase(next) {
    phase = next;
    station.dataset.phase = next;
    get("action").hidden = next === "live" || next === "count";
    const locked = next !== "live";
    for (const button of Object.values(pads)) button.disabled = locked;
    get("mode").textContent = {idle: "Ready", count: "Get ready", live: "Routing", done: "Round complete"}[next];
}

function setClock(ms) {
    get("time-bar").style.setProperty("--remaining", String(ms / timing.roundMs));
    const seconds = Math.ceil(ms / 1000);
    if (seconds !== shown) {
        shown = seconds;
        get("time").firstChild.nodeValue = String(seconds);
    }
}

function centre(text) {
    get("centre").textContent = text;
    get("centre").hidden = !text;
}

function start() {
    if (phase === "live" || phase === "count") return;
    total = hits = attempts = sameSide = 0;
    previousSide = cue = null;
    get("score").textContent = "0";
    station.dataset.cue = station.dataset.route = "none";
    station.dataset.result = "neutral";
    get("standby").hidden = true;
    get("status").textContent = "Hands on the arrow keys.";
    get("hint").textContent = "Circle left · diamond right";
    setClock(timing.roundMs);
    setPhase("count");
    startAt = performance.now() + timing.countdownMs;
    centre("3");
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(tick);
}

function showCue(now) {
    let side = Math.random() < 0.5 ? "left" : "right";
    if (side === previousSide && sameSide >= 3) side = side === "left" ? "right" : "left";
    sameSide = side === previousSide ? sameSide + 1 : 1;
    previousSide = side;
    cue = side;
    cueEnd = now + timing.cueLifetime(now - started);
    attempts += 1;
    station.dataset.cue = side;
    station.dataset.route = "none";
    station.dataset.result = "neutral";
    get("status").textContent = side === "left" ? "Circle" : "Diamond";
}

function settle(choice, now) {
    const hit = choice === cue;
    cue = null;
    station.dataset.cue = "none";
    station.dataset.route = choice ?? "none";
    station.dataset.result = hit ? "hit" : "miss";
    station.style.setProperty("--route-color", hit ? "var(--cyan)" : "var(--wrong)");
    get("status").textContent = hit ? "+100 · Routed" : choice ? "Wrong lane" : "Signal expired";
    if (hit) {
        hits += 1;
        total += 100;
        get("score").textContent = nf.format(total);
    }
    nextCue = now + timing.feedbackMs;
}

function answer(side) {
    if (phase !== "live" || !cue) return;
    const now = performance.now();
    if (now - started >= timing.roundMs) {
        finish();
        return;
    }
    if (now >= cueEnd) settle(null, now);
    else settle(side, now);
}

function finish() {
    if (phase !== "live") return;
    cancelAnimationFrame(frame);
    cue = null;
    setPhase("done");
    setClock(0);
    centre(nf.format(total));
    station.dataset.cue = station.dataset.route = "none";
    station.dataset.result = "neutral";
    const entry = {id: board.nextId++, score: total};
    board.entries = [...board.entries, entry].sort((a, b) => b.score - a.score || a.id - b.id).slice(0, 5);
    if (storageOK) {
        try {
            localStorage.setItem(KEY, JSON.stringify(board));
            boardDamaged = false;
        } catch {
            storageOK = false;
        }
    }
    renderBoard();
    get("status").textContent = "Player " + String(entry.id).padStart(2, "0") + " · " + hits + " of " + attempts + " routed";
    get("hint").textContent = "Enter for the next player";
    get("action").textContent = "Next player";
    get("action").focus({preventScroll: true});
}

function tick(now) {
    if (phase === "count") {
        if (now < startAt) centre(String(Math.ceil((startAt - now) / 1000)));
        else {
            centre("");
            started = now;
            nextCue = now;
            setPhase("live");
        }
    }
    if (phase === "live") {
        const rest = Math.max(0, timing.roundMs - (now - started));
        if (!rest) {
            finish();
            return;
        }
        setClock(rest);
        if (cue && now >= cueEnd) settle(null, now);
        else if (!cue && now >= nextCue) showCue(now);
    }
    frame = requestAnimationFrame(tick);
}

get("action").addEventListener("click", start);
for (const [side, pad] of Object.entries(pads)) pad.addEventListener("click", () => answer(side));
document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Enter" && (phase === "idle" || phase === "done")) {
        event.preventDefault();
        if (!event.repeat) start();
    } else if (phase === "live" && Object.hasOwn(keys, event.key)) {
        event.preventDefault();
        if (!event.repeat) answer(keys[event.key]);
    }
});
if (!timing) {
    get("action").disabled = true;
    get("status").textContent = "Timing file missing. Restore timing.js and reload.";
} else {
    renderBoard();
}
