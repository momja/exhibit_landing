"use strict";

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const theme = $(".theme");
const systemTheme = matchMedia("(prefers-color-scheme: dark)");

function setTheme(dusk) {
  document.documentElement.classList.toggle("dusk", dusk);
  theme.setAttribute("aria-label", dusk ? "Switch to daylight" : "Switch to dusk");
}
if (systemTheme.matches) setTheme(true);
systemTheme.onchange = event => setTheme(event.matches);
theme.onclick = () => setTheme(!document.documentElement.classList.contains("dusk"));

const menu = $(".menu");
const headerLinks = $("#links");
const compact = matchMedia("(max-width: 800px)");

function showMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  headerLinks.classList.toggle("visible", open);
}
menu.addEventListener("click", event => {
  const opening = menu.getAttribute("aria-expanded") === "false";
  showMenu(opening);
  if (opening && event.detail === 0) headerLinks.querySelector("a").focus({ preventScroll: true });
});
// A touch can blur the previous link before the new target receives a
// click. Dismiss only after a selection or a confirmed outside interaction.
function dismissOutside(event) {
  if (headerLinks.classList.contains("visible") &&
      !menu.contains(event.target) && !headerLinks.contains(event.target)) showMenu(false);
}
document.addEventListener("pointerdown", dismissOutside);
document.addEventListener("focusin", dismissOutside);
headerLinks.addEventListener("click", event => {
  if (event.target.closest("a")) showMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && headerLinks.classList.contains("visible")) {
    showMenu(false);
    menu.focus();
  }
});
compact.addEventListener("change", () => showMenu(false));

function toggle(button) {
  const value = button.getAttribute("aria-pressed") !== "true";
  button.setAttribute("aria-pressed", value);
  return value;
}

// The timer is a standalone file. Other samples move into the dialog to retain state.
const slots = all(".slot");
const apps = all(".slot .app");
const dialog = $("dialog");
const hints = [
  "Play a little ambient loop, synthesized in your browser.",
  "Tap a book to mark it as read.",
  "Drag the dot to check elevation.",
  "Tap a day to check off a habit.",
  "Save the HTML file to use this timer offline."
];
let current = 2;
const dots = apps.map((app, index) => {
  const dot = document.createElement("button");
  dot.setAttribute("aria-label", "Show " + app.querySelector("h3").textContent);
  dot.onclick = () => select(index);
  $(".dots").append(dot);
  slots[index].querySelector(".open").onclick = () => openApp(index);
  return dot;
});
function select(index) {
  current = (index + slots.length) % slots.length;
  const middle = Math.floor(slots.length / 2);
  slots.forEach((slot, i) => {
    slot.dataset.place = (i - current + middle + slots.length) % slots.length - middle;
    slot.querySelector(".open").tabIndex = i === current ? 0 : -1;
    dots[i].setAttribute("aria-pressed", i === current);
  });
}
select(current);
$(".controls > button:first-child").onclick = () => select(current - 1);
$(".controls > button:last-child").onclick = () => select(current + 1);
$(".gallery").onkeydown = event => {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  select(current + (event.key === "ArrowLeft" ? -1 : 1));
  slots[current].querySelector(".open").focus({preventScroll: true});
};
let startX;
const fan = $(".fan");
fan.addEventListener("touchstart", event => {
  startX = event.touches.length === 1 ? event.touches[0].clientX : null;
}, { passive: true });
fan.addEventListener("touchend", event => {
  if (startX === null) return;
  const dx = event.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 42) select(current + Math.sign(-dx));
}, { passive: true });

// Tilt just the printed surface so the hit area stays still.
if (matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
  fan.addEventListener("pointermove", event => {
    const slot = event.target.closest(".slot");
    if (!slot) return;
    const rect = slot.getBoundingClientRect();
    slot.style.setProperty("--pitch", (0.5 - (event.clientY - rect.top) / rect.height) * 10 + "deg");
    slot.style.setProperty("--yaw", ((event.clientX - rect.left) / rect.width - 0.5) * 12 + "deg");
  });
}

// A native close event is queued. Restore the previous sheet synchronously
// if another sample is opened before that event is delivered.
let activeSample = null;
function restoreSample() {
  if (activeSample === null) return;
  stopMusic();
  const app = apps[activeSample];
  app.inert = true;
  slots[activeSample].prepend(app);
  $(".sample").replaceChildren();
  $(".extra").replaceChildren();
  activeSample = null;
}
dialog.onclose = () => {
  if (!dialog.open) restoreSample();
};

function openApp(index) {
  restoreSample();
  activeSample = index;
  const app = apps[index];
  $("#sample-title").textContent = app.querySelector("h3").textContent;
  $(".hint").textContent = hints[index];
  const isTimer = app.matches(".focus");
  $("dialog a").hidden = !isTimer;
  if (isTimer) {
    const timer = document.createElement("iframe");
    timer.title = "Focus timer";
    timer.src = $(".portable iframe").src;
    $(".sample").append(timer);
  } else {
    $(".sample").append(app);
    app.inert = false;
    if (app.matches(".trail")) addHikeControls();
  }
  dialog.showModal();
}

// Keep the generated demo on its own route. A regular click opens it in
// context, and the original link still works for new tabs and without JS.
const demo = $("#demo");
function showDemoPage(page) {
  // Only the gallery shell is accessible here. Each app stays sandboxed.
  const inApp = Boolean(page?.querySelector(".panels"));
  $("#demo-title").hidden = inApp;
  $(".gallery-back").hidden = !inApp;
  $(".standalone").href = inApp ? page.URL : $(".gallery-back").href;
}
$(".actions .primary").onclick = event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const frame = document.createElement("iframe");
  frame.name = "jigsmith-gallery";
  frame.src = event.currentTarget.href;
  frame.title = "Interactive Jigsmith gallery";
  demo.querySelector("iframe")?.remove();
  showDemoPage();
  frame.onload = () => showDemoPage(frame.contentDocument);
  demo.append(frame);
  demo.showModal();
};
demo.onclose = () => {
  if (!demo.open) demo.querySelector("iframe")?.remove();
};
for (const modal of [dialog, demo]) {
  function close() {
    modal.close();
    if (modal === dialog) restoreSample();
  }
  modal.querySelector(".dialog-head button").onclick = close;
  modal.onclick = event => {
    if (event.target !== modal) return;
    const box = modal.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) close();
  };
}

const hikes = [
  {
    name: "Alpine Loop", date: "Jun 14", art: "ridge", km: 8.4, time: "2h 35m",
    meters: [122, 176, 160, 195, 244, 310, 284, 358, 476, 456, 520, 483, 505, 423, 436, 503, 477, 561, 642, 619, 638, 527, 551, 389, 412, 369, 323, 337, 265, 302, 262, 206, 222, 166, 201, 159, 122]
  },
  {
    name: "Cedar Ridge", date: "Jun 10", art: "cedar", km: 6.2, time: "1h 50m",
    meters: [180, 186, 225, 220, 227, 220, 234, 268, 292, 284, 309, 293, 312, 315, 330, 317, 350, 331, 324, 275, 265, 226, 200, 205, 191, 200, 190, 180]
  },
  {
    name: "Sunset Pass", date: "Jun 2", art: "sunset", km: 11, time: "3h 45m",
    meters: [308, 343, 335, 372, 434, 541, 690, 715, 664, 693, 637, 610, 539, 470, 430, 495, 477, 567, 618, 679, 643, 687, 768, 845, 808, 817, 770, 712, 649, 670, 563, 490, 479, 428, 368, 379, 312]
  }
];
let hike = 0;
const journal = apps[2];
const cursor = journal.querySelector(".profile input");
let profilePoints;
function markElevation() {
  const { km, meters } = hikes[hike];
  const at = Number(cursor.value);
  const [x, y] = profilePoints[at];
  const marker = journal.querySelector(".profile circle");
  const line = journal.querySelector(".profile line");
  marker.setAttribute("cx", x);
  marker.setAttribute("cy", y);
  line.setAttribute("x1", x);
  line.setAttribute("x2", x);
  line.setAttribute("y1", y);
  const distance = km * at / (meters.length - 1);
  const description = distance.toFixed(1) + " km in, " + meters[at] + " m elevation";
  cursor.setAttribute("aria-valuetext", description);
  return description;
}
function showHike() {
  const { name, date, art, km, time, meters } = hikes[hike];
  const peak = Math.max(...meters);
  const fields = [name, date, km + " km", peak + " m", time];
  journal.querySelector("img").src = "art/" + art + ".svg";
  journal.querySelectorAll(".route > *, .stats b").forEach((node, i) => node.textContent = fields[i]);
  const low = Math.min(...meters);
  profilePoints = meters.map((m, i) => [
    12 + 276 * i / (meters.length - 1),
    45 - 37 * (m - low) / (peak - low)
  ]);
  journal.querySelector(".profile path").setAttribute("d",
    "M-2," + profilePoints[0][1] + " L" + profilePoints.join(" ") + " H302V58H-2Z");
  cursor.max = meters.length - 1;
  cursor.value = meters.indexOf(peak);
  markElevation();
}
showHike();
cursor.oninput = () => $(".hint").textContent = markElevation();

function addHikeControls() {
  $(".extra").append($("#hikes").content.cloneNode(true));
  function changeHike(delta) {
    hike = (hike + delta + hikes.length) % hikes.length;
    $(".extra span").textContent = (hike + 1) + " of " + hikes.length;
    $(".hint").textContent = hints[2];
    showHike();
  }
  $(".extra button:first-child").onclick = () => changeHike(-1);
  $(".extra button:last-child").onclick = () => changeHike(1);
  changeHike(0);
}

for (const [i, book] of all(".library button").entries()) {
  book.setAttribute("aria-pressed", i === 2);
  book.setAttribute("aria-label", "Read " + book.querySelector("span").firstChild.textContent);
  book.onclick = () => toggle(book);
}
const habits = { "Meditate": "1110110", "Move": "1011100", "Read": "1101010" };
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
for (const [habit, checks] of Object.entries(habits)) {
  const label = document.createElement("b");
  const total = document.createElement("small");
  const row = document.createElement("div");
  label.textContent = habit;
  label.append(total);
  row.className = "days";
  function updateTotal() {
    total.textContent = row.querySelectorAll('[aria-pressed="true"]').length + " / 7";
  }
  $(".week").append(label, row);
  days.forEach((day, i) => {
    const button = document.createElement("button");
    button.setAttribute("aria-label", habit + " on " + day);
    button.setAttribute("aria-pressed", checks[i] === "1");
    function render() {
      button.textContent = button.getAttribute("aria-pressed") === "true" ? "✓" : day[0];
    }
    button.onclick = () => { toggle(button); render(); updateTotal(); };
    render();
    row.append(button);
  });
  updateTotal();
}

const play = $(".play");
let audio, beat, waveFrame;
const bars = Array.from({ length: 35 }, (_, i) => {
  const bar = document.createElement("i");
  bar.style.setProperty("--level", .20 + .78 * Math.abs(Math.sin(i * 1.3) * Math.cos(i * .37)));
  $(".wave").append(bar);
  return bar;
});
function showWave(meter) {
  const samples = new Float32Array(meter.fftSize);
  function drawWave() {
    if (reduced.matches) return;
    meter.getFloatTimeDomainData(samples);
    bars.forEach((bar, i) => {
      const amplitude = Math.abs(samples[Math.floor(i * samples.length / bars.length)]);
      bar.style.transform = "scaleY(" + Math.min(1, .16 + 8 * amplitude) + ")";
    });
    waveFrame = requestAnimationFrame(drawWave);
  }
  drawWave();
}
function stopMusic() {
  clearInterval(beat);
  cancelAnimationFrame(waveFrame);
  for (const bar of bars) bar.style.removeProperty("transform");
  audio?.close();
  audio = null;
  play.setAttribute("aria-pressed", false);
}
play.onclick = () => {
  if (audio) return stopMusic();
  if (!window.AudioContext) {
    $(".hint").textContent = "Audio isn’t available in this browser.";
    return;
  }
  audio = new AudioContext();
  const meter = audio.createAnalyser();
  meter.fftSize = 256;
  meter.connect(audio.destination);
  const timbre = audio.createPeriodicWave(new Float32Array(4), new Float32Array([0, 1, .18, .06]));
  showWave(meter);
  play.setAttribute("aria-pressed", true);
  let step = 0;
  function chime() {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    const now = audio.currentTime;
    tone.setPeriodicWave(timbre);
    tone.frequency.value = [196, 293.66, 369.99, 493.88, 164.81, 293.66, 440, 369.99][step++ % 8];
    volume.gain.setValueAtTime(0, now);
    volume.gain.linearRampToValueAtTime(.065, now + .12);
    volume.gain.exponentialRampToValueAtTime(.0001, now + 3.8);
    tone.connect(volume).connect(meter);
    tone.start();
    tone.stop(now + 4);
  }
  chime();
  beat = setInterval(chime, 630);
};

// Feature tour. Only the sample controls change, never device permissions.
const story = $(".story");
const chapters = all(".chapters details");
const scenes = all(".scene");
const stage = $(".stage");
const control = $(".tour-control");
const resumeTour = $(".resume-tour");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

for (const mini of all(".mini")) mini.append($(".slot .trail").cloneNode(true));

// Reserve the full message width so typing never moves the journal.
const bubble = $(".bubble");
const message = bubble.textContent;
bubble.setAttribute("aria-label", message);
bubble.replaceChildren(...Array.from(message, (letter, i) => {
  const character = document.createElement("span");
  character.textContent = letter;
  character.ariaHidden = "true";
  character.style.animationDelay = (1220 + 36 * i) + "ms";
  return character;
}));

const versions = all(".switcher button");
function previewVersion(current) {
  versions.forEach((button, i) => button.setAttribute("aria-pressed", i === Number(current)));
  scenes[1].classList.toggle("previous", !current);
}
versions.forEach((button, index) => {
  button.onclick = () => previewVersion(Boolean(index));
});
const shareOptions = all("[name=share]");
function previewSharing(withData) {
  shareOptions[Number(withData)].checked = true;
  $(".sheet p").textContent = withData
    ? "You and your friend see the same hikes."
    : "Your friend starts with an empty journal.";
}
shareOptions.forEach((radio, index) => {
  radio.onchange = () => previewSharing(Boolean(index));
});

// Show each choice, then return to the original state. A visitor's own
// selection takes precedence until they explicitly resume the tour.
const examples = [
  null,
  on => previewVersion(!on),
  on => { $(".sheet input").checked = on; },
  previewSharing,
  null
];
const duration = 8000;
const rewindAt = duration - 320;
const edited = new Set();
let active = 0;
let automatic = !compact.matches && !reduced.matches;
let paused = false;
let visible = false;
let elapsed = 0;
let lastTime;
let frame;

function advance(now) {
  const before = elapsed;
  elapsed += now - (lastTime ?? now);
  lastTime = now;
  if (before < 1800 && elapsed >= 1800) examples[active]?.(true);
  if (before < 4400 && elapsed >= 4400) examples[active]?.(false);
  if (automatic) {
    if (elapsed >= duration) {
      chapters[(active + 1) % chapters.length].open = true;
      return;
    }
    chapters[active].style.setProperty("--progress", elapsed / duration);
  } else if (before < rewindAt && elapsed >= rewindAt) {
    // Hold the result for a few seconds, then fade the illustration out
    // before replaying it in the same chapter, without shifting the page.
    stage.classList.add("rewinding");
  } else if (elapsed >= duration) {
    stage.classList.remove("rewinding");
    elapsed = 0;
  }
  frame = requestAnimationFrame(advance);
}

function playback() {
  cancelAnimationFrame(frame);
  lastTime = null;
  const playing = visible && !document.hidden && !paused && !reduced.matches && !edited.has(active);
  stage.classList.toggle("running", playing);
  // Switching chapters while paused should show a complete preview, not
  // the transparent first frame of its entrance.
  stage.classList.toggle("still", edited.has(active) || (paused && !elapsed));
  story.classList.toggle("touring", automatic);
  resumeTour.hidden = compact.matches || automatic;
  control.hidden = edited.has(active);
  const label = (paused ? "Play " : "Pause ") + (automatic ? "feature tour" : "animation");
  control.title = label;
  control.setAttribute("aria-label", label);
  control.querySelector("use").setAttribute("href", paused ? "#play" : "#pause");
  if (playing) frame = requestAnimationFrame(advance);
}

function takeOver() {
  automatic = false;
  playback();
}
control.onclick = () => {
  paused = !paused;
  if (paused && (elapsed < 600 || elapsed >= rewindAt)) {
    stage.classList.remove("rewinding");
    elapsed = 0;
  }
  playback();
};
resumeTour.onclick = () => {
  if (!chapters[active].open) chapters[active].open = true;
  automatic = true;
  edited.clear();
  paused = false;
  elapsed = 0;
  examples[active]?.(false);
  stage.classList.remove("rewinding");
  playback();
  control.focus({ preventScroll: true });
};
function keepChoice() {
  edited.add(active);
  stage.classList.remove("rewinding");
  takeOver();
}
function handleInteraction(event) {
  if (event.target.closest(".scene :is(button, label, input)")) keepChoice();
  else if (event.target.closest("summary, a")) takeOver();
}
story.addEventListener("focusin", handleInteraction);
story.addEventListener("pointerdown", handleInteraction);
story.addEventListener("click", handleInteraction);
// The timer is a same-origin document. Its events stop at the frame boundary.
const timerFrame = $(".portable iframe");
function watchTimer() {
  timerFrame.contentDocument?.addEventListener("focusin", keepChoice);
  timerFrame.contentDocument?.addEventListener("pointerdown", keepChoice);
}
timerFrame.addEventListener("load", watchTimer);
watchTimer();
document.addEventListener("visibilitychange", playback);
const observer = new IntersectionObserver(entries => {
  // Moving the stage between accordion panels can queue both an exit and
  // an entry for the same frame. Only the latest observation is current.
  visible = entries[entries.length - 1].intersectionRatio >= .35;
  playback();
}, { threshold: [0, .35] });
observer.observe(stage);

function positionStage() {
  // Keep the preview out of the collapsing details content. On phones it
  // follows the open chapter in both reading and keyboard order.
  const chapter = compact.matches && chapters.find(item => item.open);
  const parent = compact.matches ? $(".chapters") : story;
  const next = chapter ? chapter.nextSibling : null;
  if (next === stage || (parent === stage.parentElement && stage.nextSibling === next)) return;
  if (parent.moveBefore) parent.moveBefore(stage, next);
  else parent.insertBefore(stage, next);
}
compact.onchange = () => {
  positionStage();
  takeOver();
};
reduced.onchange = takeOver;
positionStage();
playback();
chapters.forEach((chapter, index) => {
  chapter.addEventListener("toggle", () => {
    if (!chapter.open) return;
    chapters.forEach(other => {
      if (other !== chapter) other.open = false;
    });
    positionStage();
    if (compact.matches && active !== index) {
      if (chapter.getBoundingClientRect().top < 0 || stage.getBoundingClientRect().bottom > innerHeight) {
        chapter.scrollIntoView({block: "start"});
      }
    }
    active = index;
    elapsed = 0;
    stage.classList.remove("rewinding");
    if (!edited.has(index)) examples[index]?.(false);
    chapter.style.setProperty("--progress", 0);
    scenes.forEach((scene, i) => { scene.hidden = i !== index; });
    playback();
  });
});

const form = $(".join");
const submit = form.querySelector("button");
const reply = $(".join-say");
submit.disabled = false;
form.onsubmit = async event => {
  event.preventDefault();
  const input = form.querySelector("input");
  submit.disabled = true;
  input.readOnly = true;
  reply.textContent = "Sending…";
  try {
    const response = await fetch("https://resend-cf-worker.mjomdal.workers.dev", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email: input.value.trim() }),
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error();
    form.hidden = true;
    reply.textContent = "Check your inbox for a confirmation link.";
  } catch {
    input.readOnly = false;
    submit.disabled = false;
    reply.textContent = "That didn’t send. Try again in a moment.";
  }
};

// Update the sample and list together. The repeating pulses are decorative
// and never change the visitor's forecast or announce the same data twice.
const packing = $(".packing");
const forecasts = all(".forecast button");
const readings = {
  sun: { temperature: "24°C", rain: "5%", label: "Sunny" },
  rain: { temperature: "13°C", rain: "90%", label: "Rainy" }
};

for (const button of forecasts) {
  button.onclick = () => {
    if (button.getAttribute("aria-pressed") === "true") return;
    const forecast = button.dataset.forecast;
    const reading = readings[forecast];
    forecasts.forEach(option => option.setAttribute("aria-pressed", option === button));
    packing.classList.toggle("rain", forecast === "rain");
    for (const field of packing.querySelectorAll("[data-reading]")) {
      field.textContent = reading[field.dataset.reading];
    }
    $(".last-forecast").textContent = reading.label + " · " + reading.temperature + " · " + reading.rain + " rain";
    for (const row of packing.querySelectorAll("[data-weather]")) {
      row.hidden = row.dataset.weather !== forecast;
    }
    for (const pulse of $(".signals").getAnimations()) pulse.currentTime = 0;
  };
}
