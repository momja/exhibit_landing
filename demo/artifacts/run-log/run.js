"use strict";

// Each route follows the streets, bridges and paths on the illustrated map.
const routes = {
  ridge: {
    label: "Ridge trail", km: 6, seconds: 2052,
    start: [246, 253],
    path: "l10-77-19-46 4-31 35-36 23 24 16-6 15-24 30 14 36 16 30 3 13 23 45 16 8 27-58 30-15 57-40 23-43-21-23-32-40 2-5 41Z"
  },
  park: {
    label: "Park loop", km: 3, seconds: 976,
    start: [165, 238],
    path: "l-28 13-33 7-27 15-4 33 24 15 32 20 48 9 27-10 16-30 24-7 12-24-22-16-25 9-23-2-24 15-26-14-10-12Z"
  },
  canal: {
    label: "Canal path", km: 4, seconds: 1324,
    start: [288, 299],
    path: "l56 15C383 215 298 199 261 199S142 198 176 118l13-43-35-13-8 47-36-2C76 189 137 232 192 243S317 231 288 299Z"
  }
};
const map = document.querySelector(".map");
const line = map.querySelector(".line");

function drawRoute(key) {
  const { start, path, label } = routes[key];
  const d = "M" + start.join(" ") + path;
  map.dataset.route = key;
  map.setAttribute("aria-label", label + " route");
  map.querySelector(".shadow").setAttribute("d", d);
  line.setAttribute("d", d);
  // Fit the entire route, with room for the start marker on every side.
  const { x, y, width, height } = line.getBBox();
  const margin = Math.max(width, height) * .16;
  map.querySelector(".track").setAttribute("viewBox",
    [x - margin, y - margin, width + margin * 2, height + margin * 2].join(" "));
  const dot = map.querySelector("circle");
  dot.setAttribute("cx", start[0]);
  dot.setAttribute("cy", start[1]);
  for (const animation of line.getAnimations()) animation.currentTime = 0;
}

if (document.body.classList.contains("widget")) drawRoute("ridge");
else setupLog();

function setupLog() {
  const runs = [
    { day: "Sunday", route: "ridge", ...routes.ridge },
    { day: "Thursday", route: "park", ...routes.park },
    { day: "Tuesday", route: "canal", ...routes.canal }
  ];
  const entry = document.querySelector("#entry");
  const form = entry.querySelector("form");
  const days = Array.from(form.elements.day.options, option => option.value);
  const list = document.querySelector("#runs");
  const distance = document.querySelector("#distance");
  const bars = document.querySelector("#bars");

  function duration(seconds) {
    const minutes = Math.floor(seconds / 60);
    return minutes + ":" + String(seconds % 60).padStart(2, "0");
  }

  function select(run) {
    [...list.children].forEach((item, index) => {
      item.firstElementChild.setAttribute("aria-pressed", run === runs[index]);
    });
    document.querySelector("#length").textContent = run.km + " km";
    document.querySelector("#time").textContent = duration(run.seconds);
    document.querySelector("#pace").textContent = duration(Math.round(run.seconds / run.km)) + "/km";
    drawRoute(run.route);
  }

  function render() {
    const km = runs.reduce((total, run) => total + Math.round(run.km * 100), 0) / 100;
    distance.textContent = km + " km";
    distance.classList.toggle("long", km >= 100 || distance.textContent.length > 7);
    document.querySelector("#count").textContent = runs.length + " runs this week";
    const mileage = days.map(day => runs.reduce((total, run) => run.day === day ? total + run.km : total, 0));
    bars.replaceChildren();
    days.forEach((day, i) => {
      const bar = document.createElement("div");
      bar.textContent = day[0];
      bar.style.setProperty("--height", mileage[i] / Math.max(...mileage));
      bar.classList.toggle("rest", !mileage[i]);
      bars.append(bar);
    });

    list.replaceChildren();
    for (const run of runs) {
      const item = document.createElement("li");
      const choose = document.createElement("button");
      choose.type = "button";
      const day = document.createElement("span");
      day.textContent = run.day.slice(0, 3);
      const km = document.createElement("strong");
      km.textContent = run.km + " km";
      choose.append(day, run.label, km);
      choose.setAttribute("aria-label", run.day + ", " + run.label + ", " + km.textContent);
      choose.onclick = () => select(run);
      item.append(choose);
      list.append(item);
    }
    select(runs[0]);
  }

  document.querySelector("#add").onclick = () => entry.showModal();
  document.querySelector("#cancel").onclick = () => entry.close();
  form.elements.route.onchange = event => {
    const route = routes[event.target.value];
    form.elements.km.value = route.km;
    form.elements.minutes.value = Math.round(route.seconds / 60);
  };
  // Handle Enter and Save without ever submitting the sandboxed form.
  form.querySelector("[type=submit]").onclick = event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const route = data.get("route");
    runs.unshift({
      day: data.get("day"), route, label: routes[route].label,
      km: Number(data.get("km")), seconds: Number(data.get("minutes")) * 60
    });
    entry.close();
    form.reset();
    render();
    list.scrollTop = 0;
  };
  const recap = document.querySelector("#recap");
  document.querySelector("#done").onclick = () => recap.close();
  document.querySelector("#summarize").onclick = () => {
    const longest = runs.reduce((best, run) => run.km > best.km ? run : best);
    const time = runs.reduce((total, run) => total + run.seconds, 0);
    const summary = document.querySelector("#summary");
    const note = document.createElement("small");
    note.textContent = "Sample AI summary";
    summary.replaceChildren(note,
      "You ran " + distance.textContent + " across " + runs.length + " outings this week, spending " +
      Math.round(time / 60) + " minutes on the move. Your longest run was " +
      longest.km + " km on " + longest.day + " along the " + longest.label.toLowerCase() + ".");
    recap.showModal();
  };
  render();
}
