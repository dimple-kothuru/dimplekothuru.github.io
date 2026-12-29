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
  const items = [...document.querySelectorAll(".item")];
  const label = () => { toggle.textContent = items.every(i => i.open) ? "Close all" : "Open all"; };
  toggle.addEventListener("click", () => {
    const open = !items.every(i => i.open);
    for (const i of items) i.open = open;
  });
  for (const i of items) i.addEventListener("toggle", label);
}
