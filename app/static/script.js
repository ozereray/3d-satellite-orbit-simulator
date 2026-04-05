// Global Configuration
const SCALE = 0.001;
const EARTH_RADIUS_KM = 6371;
let currentCategory = "ISS";
let currentTimeOffset = 0;
let currentSearchTerm = "";
let lastFetchedData = [];
let satelliteMeshes = [];
let sensorCones = [];

// 1. Scene, Camera & Renderer Setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
camera.position.set(25, 15, 25);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById("canvas-container").appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// 2. Realistic Earth
const textureLoader = new THREE.TextureLoader();
const earthMaterial = new THREE.MeshPhongMaterial({
  map: textureLoader.load(
    "https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg",
  ),
  shininess: 10,
});
const earth = new THREE.Mesh(
  new THREE.SphereGeometry(EARTH_RADIUS_KM * SCALE, 64, 64),
  earthMaterial,
);
scene.add(earth);
scene.add(new THREE.AmbientLight(0xffffff, 0.3));
const sun = new THREE.DirectionalLight(0xffffff, 1.2);
sun.position.set(50, 20, 30);
scene.add(sun);

// 3. Sensor Footprint Helper
function createSensorCone(satPos, earthPos) {
  const direction = new THREE.Vector3().subVectors(earthPos, satPos);
  const distance = direction.length();
  const geometry = new THREE.CylinderGeometry(0, 1.5, distance, 32, 1, true);
  const material = new THREE.MeshBasicMaterial({
    color: 0x00ffff,
    transparent: true,
    opacity: 0.15,
    side: THREE.DoubleSide,
  });
  const cone = new THREE.Mesh(geometry, material);
  cone.position.copy(satPos).add(direction.multiplyScalar(0.5));
  cone.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.clone().normalize(),
  );
  return cone;
}

// 4. Update Engine (Fetch Data)
async function updateSim() {
  try {
    const response = await fetch(
      `/api/constellation?category=${currentCategory}&offset=${currentTimeOffset}`,
    );
    const data = await response.json();
    if (data.status === "success") {
      lastFetchedData = data.satellites;
      renderSatellites();
    }
  } catch (e) {
    console.error("Sim Update Error:", e);
  }
}

// 5. Render Engine (Filter and Draw)
function renderSatellites() {
  satelliteMeshes.forEach((m) => scene.remove(m));
  sensorCones.forEach((c) => scene.remove(c));
  satelliteMeshes = [];
  sensorCones = [];

  let totalAltitude = 0;
  const filtered = lastFetchedData.filter((sat) =>
    sat.name.toLowerCase().includes(currentSearchTerm),
  );

  filtered.forEach((sat, index) => {
    const pos = new THREE.Vector3(
      sat.position.x * SCALE,
      sat.position.z * SCALE,
      -sat.position.y * SCALE,
    );

    const dist = Math.sqrt(
      sat.position.x ** 2 + sat.position.y ** 2 + sat.position.z ** 2,
    );
    totalAltitude += dist - EARTH_RADIUS_KM;

    const satMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 8, 8),
      new THREE.MeshBasicMaterial({
        color: currentCategory === "ISS" ? 0xff0044 : 0x00ffaa,
      }),
    );
    satMesh.position.copy(pos);
    scene.add(satMesh);
    satelliteMeshes.push(satMesh);

    if (
      currentCategory === "ISS" ||
      (filtered.length < 20 && index < 5) ||
      Math.random() > 0.95
    ) {
      const cone = createSensorCone(pos, new THREE.Vector3(0, 0, 0));
      scene.add(cone);
      sensorCones.push(cone);
    }
  });

  document.getElementById("unit-count").innerText = filtered.length;
  document.getElementById("avg-alt").innerText =
    filtered.length > 0
      ? (totalAltitude / filtered.length).toFixed(2) + " km"
      : "---";
}

// UI Listeners
document.getElementById("category-select").addEventListener("change", (e) => {
  currentCategory = e.target.value;
  updateSim();
});

document.getElementById("sat-search").addEventListener("input", (e) => {
  currentSearchTerm = e.target.value.toLowerCase();
  renderSatellites(); // Filter locally without calling API
});

document.getElementById("time-slider").addEventListener("input", (e) => {
  currentTimeOffset = parseInt(e.target.value);
  document.getElementById("offset-val").innerText = currentTimeOffset;
  updateSim();
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  earth.rotation.y += 0.0002;
  controls.update();
  renderer.render(scene, camera);
}

animate();
updateSim();
setInterval(updateSim, 10000); // 10 second refresh is enough with caching
