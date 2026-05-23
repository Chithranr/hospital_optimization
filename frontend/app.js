const apiBase = "/api";
const sampleHospitals = [
  { hospital_id: 1, hospital_name: "CMNR Central", location: "Sector 9", total_icu_beds: 18, available_icu_beds: 8, ventilators: 12, doctors_available: 22, emergency_status: "Available", latitude: 17.4426, longitude: 78.3490 },
  { hospital_id: 2, hospital_name: "CMNR East Wing", location: "East Hospital Zone", total_icu_beds: 12, available_icu_beds: 4, ventilators: 8, doctors_available: 16, emergency_status: "Critical", latitude: 17.4526, longitude: 78.3621 },
  { hospital_id: 3, hospital_name: "CMNR South Care", location: "South Block", total_icu_beds: 8, available_icu_beds: 0, ventilators: 6, doctors_available: 10, emergency_status: "Full", latitude: 17.4300, longitude: 78.3410 },
  { hospital_id: 4, hospital_name: "CMNR Quantum Health", location: "Tech Park", total_icu_beds: 14, available_icu_beds: 6, ventilators: 10, doctors_available: 18, emergency_status: "Available", latitude: 17.4601, longitude: 78.3302 }
];

const samplePatients = [
  { patient_id: 1, patient_name: "Nina Roy", severity: "Critical", location: "Sector 12", icu_required: true, assigned_hospital: "CMNR Central" },
  { patient_id: 2, patient_name: "Arun Shetty", severity: "Medium", location: "East Gate", icu_required: true, assigned_hospital: "CMNR Quantum Health" }
];
let hospitalData = [];
let patientData = [];
let map;
let markers = [];
let icuChart;
let loadChart;
let severityChart;
let editingHospitalId = null;

const severityWeight = {
  Low: 0.8,
  Medium: 1.0,
  Critical: 1.2
 };

function animateValue(element, start, end, duration = 900) {
  const range = end - start;
  let current = start;
  const increment = range / (duration / 20);
  const step = () => {
    current += increment;
    element.textContent = Math.round(current);
    if ((increment > 0 && current < end) || (increment < 0 && current > end)) {
      requestAnimationFrame(step);
    } else {
      element.textContent = end;
    }
  };
  step();
}

function getStatusBadge(status) {
  if (status === "Available") return `<span class="badge bg-success">Available</span>`;
  if (status === "Critical") return `<span class="badge bg-warning text-dark">Critical</span>`;
  return `<span class="badge bg-danger">Full</span>`;
}

function computeStatus(hospital) {
  if (hospital.available_icu_beds > 5) return "Available";
  if (hospital.available_icu_beds > 0) return "Critical";
  return "Full";
}

async function fetchHospitals() {
  const response = await fetch(`${apiBase}/hospitals/`);
  if (!response.ok) throw new Error("Hospitals fetch failed");
  const result = await response.json();
  return result.data || [];
}

async function fetchPatients() {
  const response = await fetch(`${apiBase}/patients/`);
  if (!response.ok) throw new Error("Patients fetch failed");
  const result = await response.json();
  return result.data || [];
}

function getAuthToken() {
  return localStorage.getItem('ms_token');
}

function getAuthHeaders() {
  const token = getAuthToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function refreshData() {
  try {
    hospitalData = await fetchHospitals();
  } catch (err) {
    hospitalData = sampleHospitals;
  }
  try {
    patientData = await fetchPatients();
  } catch (err) {
    patientData = samplePatients;
  }
  populateHospitalTable();
  populatePatientTable();
  updateDashboardMetrics();
  updateMap();
  renderCharts();
}

function populateHospitalTable() {
  const tbody = document.querySelector("#hospitalTable tbody");
  tbody.innerHTML = "";
  hospitalData.forEach((hospital) => {
    const status = computeStatus(hospital);
    hospital.emergency_status = status;
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${hospital.hospital_name}</strong></td>
      <td>${hospital.location}</td>
      <td>${hospital.available_icu_beds}/${hospital.total_icu_beds}</td>
      <td>${hospital.ventilators}</td>
      <td>${hospital.doctors_available}</td>
      <td>${getStatusBadge(status)}</td>
      <td><button class="btn btn-sm btn-outline-light" onclick="editHospital(${hospital.hospital_id})">Update</button></td>
    `;
    tbody.appendChild(row);
  });
}

function populatePatientTable() {
  const tbody = document.querySelector("#patientTable tbody");
  tbody.innerHTML = "";
  patientData.forEach((patient) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${patient.patient_name}</td>
      <td><span class="badge bg-info text-dark">${patient.severity}</span></td>
      <td>${patient.location}</td>
      <td>${patient.icu_required ? "Yes" : "No"}</td>
      <td>${patient.assigned_hospital || "Pending"}</td>
    `;
    tbody.appendChild(row);
  });
  document.getElementById("emergencyCount").textContent = `${patientData.length} active`;
}

function updateDashboardMetrics() {
  const totalHospitals = hospitalData.length;
  const totalICU = hospitalData.reduce((sum, item) => sum + item.available_icu_beds, 0);
  const totalDoctors = hospitalData.reduce((sum, item) => sum + item.doctors_available, 0);
  animateValue(document.getElementById("card-hospitals"), 0, totalHospitals);
  animateValue(document.getElementById("card-icu"), 0, totalICU);
  animateValue(document.getElementById("card-patients"), 0, patientData.length);
  animateValue(document.getElementById("card-doctors"), 0, totalDoctors);
}

function renderCharts() {
  const icuLabels = hospitalData.map(h => h.hospital_name);
  const icuData = hospitalData.map(h => h.available_icu_beds);
  const loadData = hospitalData.map(h => (h.total_icu_beds - h.available_icu_beds) / Math.max(h.total_icu_beds, 1) * 100);
  const severityCounts = ["Low", "Medium", "Critical"].map(level => patientData.filter(p => p.severity === level).length);

  if (icuChart) icuChart.destroy();
  if (loadChart) loadChart.destroy();
  if (severityChart) severityChart.destroy();

  const icuCtx = document.getElementById("icuChart");
  icuChart = new Chart(icuCtx, {
    type: "bar",
    data: {
      labels: icuLabels,
      datasets: [{ label: "Available ICU Beds", data: icuData, backgroundColor: "rgba(52, 214, 255, 0.72)" }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        y: { grid: { color: "rgba(255,255,255,0.08)" }, ticks: { color: "#cde9ff" } },
        x: { ticks: { color: "#cde9ff" }, grid: { display: false } }
      }
    }
  });

  const loadCtx = document.getElementById("loadChart");
  loadChart = new Chart(loadCtx, {
    type: "line",
    data: {
      labels: icuLabels,
      datasets: [{ label: "Load %", data: loadData, borderColor: "#34d6ff", backgroundColor: "rgba(52,214,255,0.18)", fill: true, tension: 0.35, pointRadius: 4 }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        y: { max: 100, min: 0, grid: { color: "rgba(255,255,255,0.08)" }, ticks: { color: "#cde9ff" } },
        x: { ticks: { color: "#cde9ff" }, grid: { display: false } }
      }
    }
  });

  const severityCtx = document.getElementById("severityChart");
  severityChart = new Chart(severityCtx, {
    type: "doughnut",
    data: {
      labels: ["Low", "Medium", "Critical"],
      datasets: [{ data: severityCounts, backgroundColor: ["#37d5ff", "#f8ca3b", "#ff5f70"] }]
    },
    options: { plugins: { legend: { position: "bottom", labels: { color: "#cde9ff" } } } }
  });
}

function initializeMap() {
  map = L.map("heatmap", { zoomControl: false, scrollWheelZoom: false });
  const tileLayer = L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    attribution: "&copy; OpenStreetMap contributors &copy; CARTO"
  });
  tileLayer.addTo(map);
  map.setView([17.445, 78.35], 12);
}

function updateMap() {
  if (!map) initializeMap();
  markers.forEach(marker => marker.remove());
  markers = [];
  hospitalData.forEach(hospital => {
    if (!hospital.latitude || !hospital.longitude) return;
    const color = hospital.emergency_status === "Available" ? "green" : hospital.emergency_status === "Critical" ? "orange" : "red";
    const marker = L.circleMarker([hospital.latitude, hospital.longitude], {
      radius: 10,
      color,
      fillColor: color,
      fillOpacity: 0.85,
      weight: 2
    }).addTo(map);
    marker.bindPopup(`<strong>${hospital.hospital_name}</strong><br>${hospital.location}<br>ICU ${hospital.available_icu_beds}/${hospital.total_icu_beds}<br>Status: ${hospital.emergency_status}`);
    markers.push(marker);
  });
  if (hospitalData.length) {
    const coords = hospitalData.filter(h => h.latitude && h.longitude).map(h => [h.latitude, h.longitude]);
    if (coords.length) map.fitBounds(coords, { padding: [50, 50], maxZoom: 13 });
  }
}

async function submitHospital(event) {
  event.preventDefault();
  const payload = {
    hospital_name: document.getElementById("hospitalName").value,
    location: document.getElementById("hospitalLocation").value,
    total_icu_beds: Number(document.getElementById("hospitalICU").value),
    available_icu_beds: Number(document.getElementById("hospitalICU").value),
    ventilators: Number(document.getElementById("hospitalVent").value),
    doctors_available: Number(document.getElementById("hospitalDoctors").value),
    latitude: Number(document.getElementById("hospitalLat").value),
    longitude: Number(document.getElementById("hospitalLng").value)
  };

    try {
      if (editingHospitalId) {
        await fetch(`${apiBase}/hospitals/${editingHospitalId}`, { method: "PUT", headers: getAuthHeaders(), body: JSON.stringify(payload) });
        editingHospitalId = null;
        document.getElementById("hospitalModalLabel").textContent = "Add New Hospital";
      } else {
        await fetch(`${apiBase}/hospitals/`, { method: "POST", headers: getAuthHeaders(), body: JSON.stringify(payload) });
      }
    refreshData();
    const modal = window.bootstrap.Modal.getInstance(document.getElementById("hospitalModal"));
    modal.hide();
  } catch (err) {
    if (editingHospitalId) {
      const hospital = hospitalData.find(h => h.hospital_id === editingHospitalId);
      if (hospital) {
        Object.assign(hospital, payload);
        hospital.emergency_status = computeStatus(hospital);
      }
      editingHospitalId = null;
      document.getElementById("hospitalId").value = "";
      document.getElementById("hospitalModalLabel").textContent = "Add New Hospital";
    } else {
      payload.hospital_id = hospitalData.length + 1;
      payload.emergency_status = computeStatus(payload);
      hospitalData.push(payload);
    }
    populateHospitalTable();
    updateDashboardMetrics();
    updateMap();
  }
}


async function submitPatient(event) {
  event.preventDefault();
  const patient = {
    patient_name: document.getElementById("patientName").value,
    severity: document.getElementById("severityLevel").value,
    location: document.getElementById("patientLocation").value,
    icu_required: document.getElementById("icuRequired").checked
  };
  try {
    const response = await fetch(`${apiBase}/patients/`, { method: "POST", headers: getAuthHeaders(), body: JSON.stringify(patient) });
    const resultObj = await response.json();
    const result = resultObj.data || {};
    patient.assigned_hospital = result.assigned_hospital || result.recommendation?.hospital_name || 'Pending';
    patient.patient_id = result.patient_id || (patientData.length + 1);
    patientData.push(patient);
  } catch (err) {
    patient.patient_id = patientData.length + 1;
    patient.assigned_hospital = "Pending";
    patientData.push(patient);
  }
  populatePatientTable();
}

async function runQuantumAllocation() {
  const patient = {
    patient_name: document.getElementById("patientName").value || "New Emergency",
    severity: document.getElementById("severityLevel").value,
    location: document.getElementById("patientLocation").value || "Unknown",
    icu_required: document.getElementById("icuRequired").checked
  };
  const payload = { patient, hospitals: hospitalData };
  try {
    const response = await fetch(`${apiBase}/optimize-allocation`, { method: "POST", headers: getAuthHeaders(), body: JSON.stringify(payload) });
    const resultObj = await response.json();
    const result = resultObj.data || resultObj;
    displayRecommendation({ hospital: result.hospital_name || result.hospital || 'No hospital', reason: result.reason || result.notes || '', priority: patient.severity });
  } catch (err) {
    const fallback = chooseLocalRecommendation(patient);
    displayRecommendation(fallback);
  }
}

function chooseLocalRecommendation(patient) {
  const best = [...hospitalData].sort((a, b) => {
    const scoreA = (a.available_icu_beds / Math.max(a.total_icu_beds, 1)) * severityWeight[patient.severity] + (a.ventilators * 0.12);
    const scoreB = (b.available_icu_beds / Math.max(b.total_icu_beds, 1)) * severityWeight[patient.severity] + (b.ventilators * 0.12);
    return scoreB - scoreA;
  })[0];
  return {
    hospital: best?.hospital_name || "No hospital",
    reason: "Fallback optimization based on capacity and severity.",
    priority: patient.severity === "Critical" ? "High" : "Medium"
  };
}

function displayRecommendation({ hospital, reason, priority }) {
  document.getElementById("recommendHospital").textContent = hospital;
  document.getElementById("recommendReason").textContent = reason;
  document.getElementById("recommendPriority").textContent = priority;
}

function editHospital(id) {
  const hospital = hospitalData.find(h => h.hospital_id === id);
  if (!hospital) return;
  editingHospitalId = id;
  document.getElementById("hospitalId").value = id;
  document.getElementById("hospitalName").value = hospital.hospital_name;
  document.getElementById("hospitalLocation").value = hospital.location;
  document.getElementById("hospitalICU").value = hospital.available_icu_beds;
  document.getElementById("hospitalVent").value = hospital.ventilators;
  document.getElementById("hospitalDoctors").value = hospital.doctors_available;
  document.getElementById("hospitalLat").value = hospital.latitude;
  document.getElementById("hospitalLng").value = hospital.longitude;
  document.getElementById("hospitalModalLabel").textContent = "Update Hospital";
  const modal = new bootstrap.Modal(document.getElementById("hospitalModal"));
  modal.show();
}

function resetHospitalForm() {
  editingHospitalId = null;
  document.getElementById("hospitalModalLabel").textContent = "Add New Hospital";
  document.getElementById("hospitalForm").reset();
}


function attachListeners() {
  document.getElementById("hospitalForm").addEventListener("submit", submitHospital);
  document.getElementById("patientForm").addEventListener("submit", submitPatient);
  document.getElementById("runQuantum").addEventListener("click", runQuantumAllocation);
  const hospitalModalElement = document.getElementById("hospitalModal");
  hospitalModalElement.addEventListener("hidden.bs.modal", resetHospitalForm);
  const loginForm = document.getElementById('loginForm');
  if (loginForm) loginForm.addEventListener('submit', submitLogin);
  const loginBtn = document.getElementById('loginBtn');
  if (loginBtn) loginBtn.addEventListener('click', () => new bootstrap.Modal(document.getElementById('loginModal')).show());
}

async function submitLogin(event) {
  event.preventDefault();
  const username = document.getElementById('loginUsername').value;
  const password = document.getElementById('loginPassword').value;
  try {
    const res = await fetch(`${apiBase}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
    const body = await res.json();
    if (body && body.success && body.data && body.data.access_token) {
      localStorage.setItem('ms_token', body.data.access_token);
      const modal = window.bootstrap.Modal.getInstance(document.getElementById('loginModal'));
      if (modal) modal.hide();
      refreshData();
      return;
    }
    alert('Login failed: ' + (body.message || 'Invalid credentials'));
  } catch (err) {
    alert('Login error');
  }
}

window.addEventListener("load", () => {
  attachListeners();
  refreshData();
  // show login modal if no token
  if (!getAuthToken()) {
    new bootstrap.Modal(document.getElementById('loginModal')).show();
  }
});
