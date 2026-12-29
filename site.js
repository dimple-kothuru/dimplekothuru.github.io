// Nose cone comparison (Projects page): draws both shapes and compares their geometry.
const slider = document.getElementById("fineness");
if (slider) {
  const STEPS = 400;
  const R = 0.5; // body radius, in body diameters

  // Radius of each shape at distance x from the tip, for a cone of length L
  const shapes = {
    ogive(x, L) {
      const rho = (R * R + L * L) / (2 * R);
      return Math.sqrt(rho * rho - (L - x) * (L - x)) + R - rho;
    },
    karman(x, L) {
      const t = Math.acos(1 - (2 * x) / L);
      return (R / Math.sqrt(Math.PI)) * Math.sqrt(Math.max(0, t - Math.sin(2 * t) / 2));
    }
  };

  function points(shape, L) {
    const list = [];
    for (let i = 0; i <= STEPS; i++) {
      const x = L * (i / STEPS) * (i / STEPS); // closer together near the tip
      list.push([x, Math.max(0, shape(x, L))]);
    }
    return list;
  }

  function measure(list) {
    let volume = 0, area = 0;
    for (let i = 1; i < list.length; i++) {
      const [x0, a] = list[i - 1], [x1, b] = list[i];
      volume += (Math.PI * (x1 - x0) * (a * a + a * b + b * b)) / 3;
      area += Math.PI * (a + b) * Math.hypot(x1 - x0, b - a);
    }
    return { volume, area };
  }

  function path(list, L) {
    const SIZE = 130, BASE = 850, MID = 80; // drawing scale, base position, centreline
    const at = ([x, y], side) => `${(BASE - (L - x) * SIZE).toFixed(1)} ${(MID + side * y * SIZE).toFixed(1)}`;
    return "M" + list.map(p => at(p, -1)).join("L") + "H900V" + (MID + R * SIZE) +
      "L" + [...list].reverse().map(p => at(p, 1)).join("L") + "Z";
  }

  // Upper half only, stretched to fill the drawing so small differences show
  function half(list, L) {
    return "M" + list.map(([x, y]) => `${((x / L) * 850).toFixed(1)} ${(248 - (y / R) * 240).toFixed(1)}`).join("L");
  }

  function draw() {
    const L = Number(slider.value);
    const ogive = points(shapes.ogive, L), karman = points(shapes.karman, L);
    document.getElementById("ogive").setAttribute("d", path(ogive, L));
    document.getElementById("karman").setAttribute("d", path(karman, L));
    document.getElementById("ogive-half").setAttribute("d", half(ogive, L) + "V248Z");
    document.getElementById("karman-half").setAttribute("d", half(karman, L));
    document.getElementById("ratio").textContent = L.toFixed(1) + " to 1";
    const o = measure(ogive), k = measure(karman);
    const less = key => ((1 - k[key] / o[key]) * 100).toFixed(1);
    document.getElementById("result").textContent =
      `At ${L.toFixed(1)} to 1, the von Kármán shape has ${less("volume")}% less volume and ${less("area")}% less surface area than the ogive.`;
  }

  slider.addEventListener("input", draw);
  draw();
}

// Photos: a photo appears by itself once its file is uploaded to the repository.
for (const photo of document.querySelectorAll(".photo")) {
  const show = () => photo.parentElement.classList.add("has-photo");
  if (photo.complete && photo.naturalWidth) show();
  else photo.addEventListener("load", show);
}

// Links such as projects.html#nose-cones open that item.
function openLinked() {
  const item = location.hash && document.getElementById(location.hash.slice(1));
  if (item && item.matches("details")) {
    item.open = true;
    item.scrollIntoView({ behavior: "instant" });
  }
}
addEventListener("hashchange", openLinked);
openLinked();

// "Open all" button (Experience page)
const toggle = document.getElementById("toggle-all");
if (toggle) {
  const items = [...document.querySelectorAll("details.item")];
  const label = () => { toggle.textContent = items.every(i => i.open) ? "Close all" : "Open all"; };
  toggle.addEventListener("click", () => {
    const open = !items.every(i => i.open);
    for (const i of items) i.open = open;
  });
  for (const i of items) i.addEventListener("toggle", label);
}

// "By organisation / By category" switch (Experience page)
const viewSwitch = document.getElementById("view-switch");
if (viewSwitch) {
  const list = document.getElementById("experience-list");
  // Order of the boxes in the organisation view. Any organisation not listed goes last.
  const ORDER = ["Monash Uncrewed", "Monash High Powered", "CBN Academy", "Spark Engineering", "Lumin Keys", "Melbourne Robocats"];
  const place = name => {
    const i = ORDER.findIndex(start => name.startsWith(start));
    return i < 0 ? ORDER.length : i;
  };
  const buttons = [...viewSwitch.querySelectorAll("button")];
  const roles = [...list.querySelectorAll(".item")].map(item => {
    const sub = item.querySelector(".sub");
    return {
      item, sub,
      start: item.dataset.start,
      dates: item.querySelector(".date").textContent, // such as "Mar 2025 to Feb 2026"
      category: item.closest(".group").querySelector("h2").textContent,
      organisation: sub.textContent
    };
  });

  // Years covered by a set of roles, such as "2025 to 2026" or "2026 to present"
  function years(members) {
    const from = Math.min(...members.map(role => Number(role.start.slice(0, 4))));
    if (members.some(role => role.dates.endsWith("present"))) return `${from} to present`;
    const to = Math.max(...members.map(role => Number(role.dates.slice(-4))));
    return from === to ? String(from) : `${from} to ${to}`;
  }

  function show(view) {
    const other = view === "category" ? "organisation" : "category";
    const groups = new Map();
    for (const role of roles) {
      if (!groups.has(role[view])) groups.set(role[view], []);
      groups.get(role[view]).push(role);
    }
    const ordered = [...groups];
    if (view === "organisation") ordered.sort(([a], [b]) => place(a) - place(b));
    list.replaceChildren(...ordered.map(([name, members]) => {
      const group = document.createElement("div");
      const heading = document.createElement("div");
      const title = document.createElement("h2");
      const items = document.createElement("div");
      group.className = "group";
      heading.className = "heading";
      title.textContent = name;
      heading.append(title);
      if (view === "organisation") {
        const subtitle = document.createElement("p");
        subtitle.className = "years";
        subtitle.textContent = years(members);
        heading.append(subtitle);
        items.className = "timeline";
      }
      members.sort((a, b) => b.start.localeCompare(a.start)); // newest first
      for (const role of members) {
        role.sub.textContent = role[other]; // the heading already shows the rest
        if (view === "organisation") {
          const stop = document.createElement("div"); // holds the circle and line
          stop.className = "stop";
          stop.append(role.item);
          items.append(stop);
        } else {
          items.append(role.item);
        }
      }
      group.append(heading, items);
      return group;
    }));
    for (const b of buttons) b.setAttribute("aria-pressed", b.dataset.view === view);
  }

  for (const b of buttons) b.addEventListener("click", () => show(b.dataset.view));
  show("organisation"); // the view the page opens in
  viewSwitch.hidden = false;
}
