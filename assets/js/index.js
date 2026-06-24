// ─── DOM References ───────────────────────────────────────────────────────────
const apodExplain       = document.getElementById("apod-explanation");
const apodImage         = document.getElementById("apod-image");
const apodTitle         = document.getElementById("apod-title");
const apodMediaType     = document.getElementById("apod-media-type");
const dateInfo          = document.getElementById("apod-date-info");
const apodDateDetail    = document.getElementById("apod-date-detail");
const picDate           = document.getElementById("apod-date");
const apodLoading       = document.getElementById("apod-loading");
const apodCopyright     = document.getElementById("apod-copyright");
const apodDateInput     = document.getElementById("apod-date-input");
const loadDateBtn       = document.getElementById("load-date-btn");
const todayApodBtn      = document.getElementById("today-apod-btn");

const myLaunches        = document.getElementById("myLaunches");
const myPlanets         = document.getElementById("myPlanets");
const inSpace           = document.getElementById("inSpace");

const launchesSection       = document.getElementById("launches");
const todayInSpaceSection   = document.getElementById("today-in-space");
const planetsSection        = document.getElementById("planets");

const featuredLaunchEl  = document.getElementById("featured-launch");
const launchesGrid      = document.getElementById("launches-grid");
const launchesCountEl   = document.getElementById("launches-count");
const launchesCountMob  = document.getElementById("launches-count-mobile");

const sidebarToggle     = document.getElementById("sidebar-toggle");
const sidebar           = document.getElementById("sidebar");

// ─── Sidebar Toggle (mobile) ─────────────────────────────────────────────────
if (sidebarToggle && sidebar) {
  sidebarToggle.addEventListener("click", () => {
    sidebar.classList.toggle("-translate-x-full");
  });
}

// ─── Nav Tab Switching ────────────────────────────────────────────────────────
const navLinks = [inSpace, myLaunches, myPlanets];
const sections = [todayInSpaceSection, launchesSection, planetsSection];

function activateTab(activeLink, activeSection) {
  navLinks.forEach(link => {
    link.classList.remove("bg-blue-500/10", "text-blue-400");
    link.classList.add("text-slate-300");
  });
  sections.forEach(sec => sec.classList.add("hidden"));

  activeLink.classList.add("bg-blue-500/10", "text-blue-400");
  activeLink.classList.remove("text-slate-300");
  activeSection.classList.remove("hidden");
}

inSpace.addEventListener("click",    () => activateTab(inSpace,    todayInSpaceSection));
myLaunches.addEventListener("click", () => activateTab(myLaunches, launchesSection));
myPlanets.addEventListener("click",  () => activateTab(myPlanets,  planetsSection));

// ─── APOD ─────────────────────────────────────────────────────────────────────
const NASA_KEY = "6z8aUjfF4lip0oMdkagM3ivfBM5f0Mktb29Gyurh";

// Set date input max to today
const todayStr = new Date().toISOString().split("T")[0];
if (apodDateInput) apodDateInput.max = todayStr;

async function getApod(date = "") {
  const url = date
    ? `https://api.nasa.gov/planetary/apod?api_key=${NASA_KEY}&date=${date}`
    : `https://api.nasa.gov/planetary/apod?api_key=${NASA_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`APOD fetch failed: ${res.status}`);
  return res.json();
}

async function renderApod(date = "") {
  try {
    apodLoading?.classList.remove("hidden");
    apodImage?.classList.add("hidden");

    const data = await getApod(date);

    if (apodTitle)      apodTitle.textContent     = data.title || "No Title";
    if (apodExplain)    apodExplain.textContent    = data.explanation || "";
    if (apodMediaType)  apodMediaType.textContent  = data.media_type === "video" ? "Video" : "Image";
    if (dateInfo)       dateInfo.textContent       = data.date;
    if (apodDateDetail) apodDateDetail.innerHTML   = `<i class="far fa-calendar mr-2"></i>${data.date}`;
    if (picDate)        picDate.textContent        = `Astronomy Picture of the Day — ${data.date}`;
    if (apodCopyright)  apodCopyright.innerHTML    = data.copyright
                                                      ? `&copy; ${data.copyright.trim()}`
                                                      : "&copy; NASA";

    if (data.media_type === "video") {
      // Show embedded video iframe instead of image
      const container = document.getElementById("apod-image-container");
      if (container) {
        let iframe = container.querySelector("iframe");
        if (!iframe) {
          iframe = document.createElement("iframe");
          iframe.className = "w-full h-full";
          iframe.setAttribute("frameborder", "0");
          iframe.setAttribute("allowfullscreen", "true");
          container.prepend(iframe);
        }
        iframe.src = data.url;
        apodImage?.classList.add("hidden");
      }
    } else {
      // Remove any iframe if present
      const container = document.getElementById("apod-image-container");
      const iframe = container?.querySelector("iframe");
      if (iframe) iframe.remove();

      if (apodImage) {
        apodImage.src = data.hdurl || data.url;
        apodImage.classList.remove("hidden");
      }
    }
  } catch (err) {
    console.error("APOD error:", err);
  } finally {
    apodLoading?.classList.add("hidden");
  }
}

// Load today on startup
renderApod();

// Date picker load button
loadDateBtn?.addEventListener("click", () => {
  const val = apodDateInput?.value;
  if (val) renderApod(val);
});

// "Today" button
todayApodBtn?.addEventListener("click", () => {
  if (apodDateInput) apodDateInput.value = todayStr;
  renderApod();
});

// ─── Launches ────────────────────────────────────────────────────────────────
function statusBadge(status) {
  const map = {
    "Go":      { bg: "bg-green-500/90",  label: "Go"  },
    "TBC":     { bg: "bg-yellow-500/90", label: "TBC" },
    "TBD":     { bg: "bg-blue-500/90",   label: "TBD" },
    "Success": { bg: "bg-green-500/90",  label: "Done"},
    "Failure": { bg: "bg-red-500/90",    label: "Fail"},
  };
  const s = map[status] || { bg: "bg-slate-500/90", label: status || "?" };
  return `<span class="px-3 py-1 ${s.bg} text-white backdrop-blur-sm rounded-full text-xs font-semibold">${s.label}</span>`;
}

function formatLaunchDate(isoString) {
  if (!isoString) return "TBD";
  const d = new Date(isoString);
  return isNaN(d) ? isoString : d.toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "2-digit", minute: "2-digit", timeZoneName: "short"
  });
}

function daysUntil(isoString) {
  if (!isoString) return null;
  const diff = new Date(isoString) - Date.now();
  if (isNaN(diff) || diff < 0) return null;
  return Math.ceil(diff / 86400000);
}

function renderFeaturedLaunch(launch) {
  if (!featuredLaunchEl) return;
  const name      = launch.name || "Unknown Mission";
  const agency    = launch.launch_service_provider?.name || "Unknown Agency";
  const rocket    = launch.rocket?.configuration?.name || "Unknown Rocket";
  const location  = launch.pad?.location?.name || "Unknown Location";
  const country   = launch.pad?.location?.country_code || "";
  const status    = launch.status?.abbrev || "TBD";
  const net       = launch.net;
  const desc      = launch.mission?.description || launch.name || "";
  const imageUrl  = launch.image?.image_url || "";

  const dateStr   = net ? new Date(net).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "TBD";
  const timeStr   = net ? new Date(net).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZoneName: "short" }) : "TBD";
  const days      = daysUntil(net);

  featuredLaunchEl.innerHTML = `
    <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">
      <div class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
        <div class="flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-3 mb-4">
              <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2">
                <i class="fas fa-star"></i> Featured Launch
              </span>
              ${statusBadge(status)}
            </div>
            <h3 class="text-3xl font-bold mb-3 leading-tight">${name}</h3>
            <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">
              <div class="flex items-center gap-2"><i class="fas fa-building"></i><span>${agency}</span></div>
              <div class="flex items-center gap-2"><i class="fas fa-rocket"></i><span>${rocket}</span></div>
            </div>
            ${days !== null ? `
            <div class="inline-flex items-center gap-3 px-6 py-3 bg-linear-to-r from-blue-500/20 to-purple-500/20 rounded-xl mb-6">
              <i class="fas fa-clock text-2xl text-blue-400"></i>
              <div>
                <p class="text-2xl font-bold text-blue-400">${days}</p>
                <p class="text-xs text-slate-400">${days === 1 ? "Day" : "Days"} Until Launch</p>
              </div>
            </div>` : ""}
            <div class="grid xl:grid-cols-2 gap-4 mb-6">
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-calendar"></i> Launch Date</p>
                <p class="font-semibold">${dateStr}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-clock"></i> Launch Time</p>
                <p class="font-semibold">${timeStr}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-map-marker-alt"></i> Location</p>
                <p class="font-semibold text-sm">${location}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-globe"></i> Country</p>
                <p class="font-semibold">${country}</p>
              </div>
            </div>
            ${desc ? `<p class="text-slate-300 leading-relaxed mb-6">${desc}</p>` : ""}
          </div>
          <div class="flex flex-col md:flex-row gap-3">
            <button class="flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2">
              <i class="fas fa-info-circle"></i> View Full Details
            </button>
            <div class="icons self-end md:self-center flex gap-2">
              <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors"><i class="far fa-heart"></i></button>
              <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors"><i class="fas fa-bell"></i></button>
            </div>
          </div>
        </div>
        <div class="relative">
          <div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50 flex items-center justify-center">
            ${imageUrl
              ? `<img src="${imageUrl}" alt="${name}" class="w-full h-full object-cover" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">`
              : ""}
            <div class="${imageUrl ? "hidden" : "flex"} items-center justify-center w-full h-full min-h-[400px] bg-slate-800">
              <i class="fas fa-rocket text-9xl text-slate-700/50"></i>
            </div>
            <div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent pointer-events-none"></div>
          </div>
        </div>
      </div>
    </div>`;
}

function renderLaunchCard(launch) {
  const name     = launch.name || "Unknown Mission";
  const agency   = launch.launch_service_provider?.name || "Unknown";
  const rocket   = launch.rocket?.configuration?.name || "Unknown";
  const pad      = launch.pad?.name || "Unknown";
  const status   = launch.status?.abbrev || "TBD";
  const net      = launch.net;
  const imageUrl = launch.image?.image_url || "";

  const dateStr  = net
    ? new Date(net).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "TBD";
  const timeStr  = net
    ? new Date(net).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZoneName: "short" })
    : "TBD";

  return `
    <div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer">
      <div class="relative h-48 bg-slate-900/50 flex items-center justify-center overflow-hidden">
        ${imageUrl
          ? `<img src="${imageUrl}" alt="${name}" class="w-full h-full object-cover" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">`
          : ""}
        <div class="${imageUrl ? "hidden" : "flex"} items-center justify-center w-full h-full">
          <i class="fas fa-rocket text-5xl text-slate-700"></i>
        </div>
        <div class="absolute top-3 right-3">${statusBadge(status)}</div>
      </div>
      <div class="p-5">
        <div class="mb-3">
          <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">${name}</h4>
          <p class="text-sm text-slate-400 flex items-center gap-2"><i class="fas fa-building text-xs"></i>${agency}</p>
        </div>
        <div class="space-y-2 mb-4">
          <div class="flex items-center gap-2 text-sm"><i class="fas fa-calendar text-slate-500 w-4"></i><span class="text-slate-300">${dateStr}</span></div>
          <div class="flex items-center gap-2 text-sm"><i class="fas fa-clock text-slate-500 w-4"></i><span class="text-slate-300">${timeStr}</span></div>
          <div class="flex items-center gap-2 text-sm"><i class="fas fa-rocket text-slate-500 w-4"></i><span class="text-slate-300">${rocket}</span></div>
          <div class="flex items-center gap-2 text-sm"><i class="fas fa-map-marker-alt text-slate-500 w-4"></i><span class="text-slate-300 line-clamp-1">${pad}</span></div>
        </div>
        <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
          <button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">Details</button>
          <button class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"><i class="far fa-heart"></i></button>
        </div>
      </div>
    </div>`;
}

async function getLaunches() {
  try {
    const res = await fetch("https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10");
    if (!res.ok) throw new Error(`Launches fetch failed: ${res.status}`);
    const data = await res.json();
    const launches = data.results || [];

    // Update header counts
    const count = launches.length;
    if (launchesCountEl)  launchesCountEl.textContent  = `${count} Launches`;
    if (launchesCountMob) launchesCountMob.textContent = `${count}`;

    // Render featured (first launch)
    if (launches.length > 0) renderFeaturedLaunch(launches[0]);

    // Render remaining cards
    if (launchesGrid) {
      launchesGrid.innerHTML = launches.slice(1).map(renderLaunchCard).join("");
    }
  } catch (err) {
    console.error("Launches error:", err);
    if (launchesGrid) {
      launchesGrid.innerHTML = `<p class="text-slate-400 col-span-3 text-center py-8">Failed to load launches. Please try again later.</p>`;
    }
  }
}
getLaunches();

// ─── Planets ──────────────────────────────────────────────────────────────────
let allPlanets = [];

// Static fallback planet data (used if API fails or is slow)
const PLANET_FALLBACK = {
  mercury: {
    name: "Mercury", description: "The smallest planet and closest to the Sun. Mercury has extreme temperatures, scorching hot during the day and freezing at night, due to its lack of a substantial atmosphere.",
    semimajorAxis: "57.9M km", meanRadius: "2,439 km", mass: "3.3 × 10²³ kg", density: "5.43 g/cm³",
    orbitalPeriod: "87.97 days", rotationPeriod: "58.6 days", moons: "0", gravity: "3.7 m/s²",
    discoveredBy: "Known since antiquity", discoveryDate: "Ancient", bodyType: "Planet", volume: "6.08 × 10¹⁰ km³",
    perihelion: "46.0M km", aphelion: "69.8M km", eccentricity: "0.206", inclination: "7.00°", axialTilt: "0.03°",
    avgTemp: "167°C", escapeVelocity: "4.3 km/s", image: "./assets/images/mercury.png",
    facts: ["Closest planet to the Sun", "No moons or rings", "A year is only 88 Earth days", "Surface covered in craters"]
  },
  venus: {
    name: "Venus", description: "Venus is the second planet from the Sun and is Earth's closest planetary neighbour. It is the hottest planet in our solar system, with surface temperatures hot enough to melt lead.",
    semimajorAxis: "108.2M km", meanRadius: "6,051 km", mass: "4.87 × 10²⁴ kg", density: "5.24 g/cm³",
    orbitalPeriod: "224.7 days", rotationPeriod: "243 days", moons: "0", gravity: "8.87 m/s²",
    discoveredBy: "Known since antiquity", discoveryDate: "Ancient", bodyType: "Planet", volume: "9.28 × 10¹¹ km³",
    perihelion: "107.5M km", aphelion: "108.9M km", eccentricity: "0.007", inclination: "3.39°", axialTilt: "177.4°",
    avgTemp: "464°C", escapeVelocity: "10.4 km/s", image: "./assets/images/venus.png",
    facts: ["Hottest planet in the solar system", "Rotates backwards compared to most planets", "A day on Venus is longer than its year", "Dense toxic atmosphere of CO₂"]
  },
  earth: {
    name: "Earth", description: "Earth is the third planet from the Sun and the only astronomical object known to harbour life. About 29% of Earth's surface is land and the remaining 71% is covered with water.",
    semimajorAxis: "149.6M km", meanRadius: "6,371 km", mass: "5.97 × 10²⁴ kg", density: "5.51 g/cm³",
    orbitalPeriod: "365.25 days", rotationPeriod: "24 hours", moons: "1", gravity: "9.8 m/s²",
    discoveredBy: "Known since antiquity", discoveryDate: "Ancient", bodyType: "Planet", volume: "1.08 × 10¹² km³",
    perihelion: "147.1M km", aphelion: "152.1M km", eccentricity: "0.0167", inclination: "0.00°", axialTilt: "23.44°",
    avgTemp: "15°C", escapeVelocity: "11.2 km/s", image: "./assets/images/earth.png",
    facts: ["Only known planet with liquid water", "Atmosphere contains 78% nitrogen", "Magnetic field protects from solar wind", "Formed 4.54 billion years ago"]
  },
  mars: {
    name: "Mars", description: "Mars is the fourth planet from the Sun and the second-smallest planet in the Solar System. Known as the Red Planet due to the reddish appearance of its surface from iron oxide.",
    semimajorAxis: "227.9M km", meanRadius: "3,389 km", mass: "6.39 × 10²³ kg", density: "3.93 g/cm³",
    orbitalPeriod: "686.97 days", rotationPeriod: "24.6 hours", moons: "2", gravity: "3.72 m/s²",
    discoveredBy: "Known since antiquity", discoveryDate: "Ancient", bodyType: "Planet", volume: "1.63 × 10¹¹ km³",
    perihelion: "206.7M km", aphelion: "249.2M km", eccentricity: "0.093", inclination: "1.85°", axialTilt: "25.19°",
    avgTemp: "-65°C", escapeVelocity: "5.0 km/s", image: "./assets/images/mars.png",
    facts: ["Home to Olympus Mons, the tallest volcano in the solar system", "Has two small moons: Phobos and Deimos", "A Martian day is 24 hours 37 minutes", "Thin atmosphere of mostly CO₂"]
  },
  jupiter: {
    name: "Jupiter", description: "Jupiter is the fifth planet from the Sun and the largest in the Solar System. A gas giant with a mass more than two and a half times that of all the other planets combined.",
    semimajorAxis: "778.5M km", meanRadius: "69,911 km", mass: "1.90 × 10²⁷ kg", density: "1.33 g/cm³",
    orbitalPeriod: "11.86 years", rotationPeriod: "9.9 hours", moons: "95", gravity: "24.8 m/s²",
    discoveredBy: "Known since antiquity", discoveryDate: "Ancient", bodyType: "Gas Giant", volume: "1.43 × 10¹⁵ km³",
    perihelion: "740.6M km", aphelion: "816.4M km", eccentricity: "0.049", inclination: "1.30°", axialTilt: "3.12°",
    avgTemp: "-108°C", escapeVelocity: "59.5 km/s", image: "./assets/images/jupiter.png",
    facts: ["Largest planet in the solar system", "The Great Red Spot is a storm lasting over 350 years", "Has at least 95 known moons", "Strong magnetic field — 14× stronger than Earth's"]
  },
  saturn: {
    name: "Saturn", description: "Saturn is the sixth planet from the Sun and the second-largest in the Solar System, after Jupiter. It is a gas giant with an average radius about nine and a half times that of Earth.",
    semimajorAxis: "1.43B km", meanRadius: "58,232 km", mass: "5.68 × 10²⁶ kg", density: "0.69 g/cm³",
    orbitalPeriod: "29.46 years", rotationPeriod: "10.7 hours", moons: "146", gravity: "10.4 m/s²",
    discoveredBy: "Known since antiquity", discoveryDate: "Ancient", bodyType: "Gas Giant", volume: "8.27 × 10¹⁴ km³",
    perihelion: "1.35B km", aphelion: "1.51B km", eccentricity: "0.057", inclination: "2.49°", axialTilt: "26.73°",
    avgTemp: "-138°C", escapeVelocity: "35.5 km/s", image: "./assets/images/saturn.png",
    facts: ["Its rings are made of ice and rock", "Least dense planet — it could float on water", "Has 146 known moons including Titan with a thick atmosphere", "Winds reach up to 1,800 km/h"]
  },
  uranus: {
    name: "Uranus", description: "Uranus is the seventh planet from the Sun. It has the third-largest planetary radius and fourth-largest planetary mass in the Solar System. Uranus is an ice giant.",
    semimajorAxis: "2.87B km", meanRadius: "25,362 km", mass: "8.68 × 10²⁵ kg", density: "1.27 g/cm³",
    orbitalPeriod: "84.01 years", rotationPeriod: "17.2 hours", moons: "28", gravity: "8.69 m/s²",
    discoveredBy: "William Herschel", discoveryDate: "March 13, 1781", bodyType: "Ice Giant", volume: "6.83 × 10¹³ km³",
    perihelion: "2.74B km", aphelion: "3.01B km", eccentricity: "0.046", inclination: "0.77°", axialTilt: "97.77°",
    avgTemp: "-195°C", escapeVelocity: "21.3 km/s", image: "./assets/images/uranus.png",
    facts: ["Rotates on its side — axial tilt is nearly 98°", "Has 13 known rings", "Coldest planetary atmosphere in the solar system", "Named after the Greek god of the sky"]
  },
  neptune: {
    name: "Neptune", description: "Neptune is the eighth and farthest-known Solar planet from the Sun. In the Solar System, it is the fourth-largest planet by diameter and the third-most-massive planet.",
    semimajorAxis: "4.50B km", meanRadius: "24,622 km", mass: "1.02 × 10²⁶ kg", density: "1.64 g/cm³",
    orbitalPeriod: "164.8 years", rotationPeriod: "16.1 hours", moons: "16", gravity: "11.2 m/s²",
    discoveredBy: "Urbain Le Verrier", discoveryDate: "September 23, 1846", bodyType: "Ice Giant", volume: "6.25 × 10¹³ km³",
    perihelion: "4.46B km", aphelion: "4.54B km", eccentricity: "0.010", inclination: "1.77°", axialTilt: "28.32°",
    avgTemp: "-200°C", escapeVelocity: "23.5 km/s", image: "./assets/images/neptune.png",
    facts: ["Strongest winds in the solar system — over 2,100 km/h", "Has a storm called the Great Dark Spot", "Takes 165 Earth years to orbit the Sun", "Only planet found through mathematical prediction"]
  }
};

function renderPlanetDetail(id) {
  const p = PLANET_FALLBACK[id.toLowerCase()];
  if (!p) return;

  const setEl = (elId, val) => { const el = document.getElementById(elId); if (el) el.textContent = val; };

  const img = document.getElementById("planet-detail-image");
  if (img) { img.src = p.image; img.alt = p.name; }

  setEl("planet-detail-name",       p.name);
  setEl("planet-detail-description",p.description);
  setEl("planet-distance",          p.semimajorAxis);
  setEl("planet-radius",            p.meanRadius);
  setEl("planet-mass",              p.mass);
  setEl("planet-density",           p.density);
  setEl("planet-orbital-period",    p.orbitalPeriod);
  setEl("planet-rotation",          p.rotationPeriod);
  setEl("planet-moons",             p.moons);
  setEl("planet-gravity",           p.gravity);
  setEl("planet-discoverer",        p.discoveredBy);
  setEl("planet-discovery-date",    p.discoveryDate);
  setEl("planet-body-type",         p.bodyType);
  setEl("planet-volume",            p.volume);
  setEl("planet-perihelion",        p.perihelion);
  setEl("planet-aphelion",          p.aphelion);
  setEl("planet-eccentricity",      p.eccentricity);
  setEl("planet-inclination",       p.inclination);
  setEl("planet-axial-tilt",        p.axialTilt);
  setEl("planet-temp",              p.avgTemp);
  setEl("planet-escape",            p.escapeVelocity);

  const factsEl = document.getElementById("planet-facts");
  if (factsEl && p.facts) {
    factsEl.innerHTML = p.facts.map(f => `
      <li class="flex items-start">
        <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
        <span class="text-slate-300">${f}</span>
      </li>`).join("");
  }
}

// Wire up planet card clicks
document.querySelectorAll(".planet-card").forEach(card => {
  card.addEventListener("click", () => {
    // Highlight selected card
    document.querySelectorAll(".planet-card").forEach(c => {
      c.style.borderColor = "#334155";
      c.style.boxShadow = "";
    });
    const color = getComputedStyle(card).getPropertyValue("--planet-color").trim();
    card.style.borderColor = color + "80";
    card.style.boxShadow = `0 0 16px 2px ${color}30`;

    const planetId = card.getAttribute("data-planet-id");
    renderPlanetDetail(planetId);
  });
});

// Default: show Earth on load
renderPlanetDetail("earth");
// Highlight Earth card by default
const earthCard = document.querySelector('[data-planet-id="earth"]');
if (earthCard) {
  earthCard.style.borderColor = "#3b82f680";
  earthCard.style.boxShadow = "0 0 16px 2px #3b82f630";
}

// Optional: also try live API and update if available
async function getPlanets() {
  try {
    const res = await fetch("https://solar-system-opendata-proxy.vercel.app/api/planets");
    if (!res.ok) return;
    allPlanets = await res.json();
    console.log("Planet API loaded:", allPlanets);
  } catch (err) {
    console.log("Planet API unavailable, using fallback data.");
  }
}
getPlanets();