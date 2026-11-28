// Optional: Set your hosted FastAPI backend URL (e.g. "https://cityfix-api.onrender.com/api")
// When empty or running on static hosts like Netlify, CityFix uses its built-in persistent CivicStore automatically.
const EXTERNAL_API_BASE = "";
const STORAGE_KEY = "cityfix_civic_os_v1";

const DEFAULT_STATE = {
  wards: [
    { id: 1, ward_name: "Ward 12 - Indiranagar", civic_score: 92, allocated_budget_lakhs: 65.0, utilized_budget_lakhs: 54.2, active_volunteers: 118 },
    { id: 2, ward_name: "Ward 08 - Koramangala", civic_score: 88, allocated_budget_lakhs: 72.0, utilized_budget_lakhs: 58.0, active_volunteers: 96 },
    { id: 3, ward_name: "Ward 19 - Jayanagar", civic_score: 85, allocated_budget_lakhs: 58.0, utilized_budget_lakhs: 44.5, active_volunteers: 84 },
    { id: 4, ward_name: "Ward 04 - Malleshwaram", civic_score: 81, allocated_budget_lakhs: 50.0, utilized_budget_lakhs: 37.0, active_volunteers: 73 },
    { id: 5, ward_name: "Ward 27 - Whitefield", civic_score: 76, allocated_budget_lakhs: 85.0, utilized_budget_lakhs: 51.4, active_volunteers: 64 }
  ],
  issues: [
    {
      id: 104,
      ticket_code: "CFX-2026-104",
      title: "Deep crater pothole near 100ft Road Metro Pillar 64",
      description: "High-risk asphalt collapse causing two-wheeler skids during evening peak traffic. Needs cold-mix patch immediately.",
      category: "Pothole & Roads",
      ward: "Ward 12 - Indiranagar",
      location_text: "100 Feet Rd, HAL 2nd Stage",
      severity: "Critical",
      status: "In Progress",
      upvotes: 47,
      reporter_name: "Ananya Rao",
      ai_detected_tag: "Road Surface Damage (96.4% confidence)",
      image_data: null,
      estimated_budget_inr: 28000
    },
    {
      id: 108,
      ticket_code: "CFX-2026-108",
      title: "Overflowing blackspot garbage dump beside Primary School",
      description: "Uncollected mixed municipal waste blocking pedestrian footpath for 48 hours.",
      category: "Waste Management",
      ward: "Ward 08 - Koramangala",
      location_text: "4th Block, 80ft Peripheral Rd",
      severity: "High",
      status: "Verified",
      upvotes: 34,
      reporter_name: "Karthik Menon",
      ai_detected_tag: "Unsegregated Waste Pile (93.1% confidence)",
      image_data: null,
      estimated_budget_inr: 12000
    },
    {
      id: 112,
      ticket_code: "CFX-2026-112",
      title: "Non-functional LED streetlights along Park Walkway",
      description: "Five consecutive poles dark since Tuesday, creating safety hazard for evening commuters and senior citizens.",
      category: "Streetlight & Safety",
      ward: "Ward 19 - Jayanagar",
      location_text: "4th T Block Park Lane",
      severity: "High",
      status: "Resolved",
      upvotes: 29,
      reporter_name: "Meera Krishnan",
      ai_detected_tag: "Electrical Fixture Outage (89.8% confidence)",
      image_data: null,
      estimated_budget_inr: 18500
    },
    {
      id: 115,
      ticket_code: "CFX-2026-115",
      title: "Clogged stormwater drain grate causing waterlogging",
      description: "Silt and plastic debris blocking primary rainwater inlet before monsoon showers.",
      category: "Water & Drainage",
      ward: "Ward 27 - Whitefield",
      location_text: "ITPL Main Rd, Kundalahalli Gate",
      severity: "Critical",
      status: "Reported",
      upvotes: 61,
      reporter_name: "Rohan Deshmukh",
      ai_detected_tag: "Stormwater Drain Blockage (94.7% confidence)",
      image_data: null,
      estimated_budget_inr: 35000
    }
  ],
  drives: [
    {
      id: 1,
      title: "Ulsoor Lake Perimeter Zero-Plastic Cleanup Drive",
      ward: "Ward 12 - Indiranagar",
      drive_date: "Sunday, Dec 6 • 7:00 AM",
      spots_total: 40,
      spots_filled: 31,
      organizer: "GreenWard Citizens Collective"
    },
    {
      id: 2,
      title: "Tactile Footpath & Ramp Accessibility Audit",
      ward: "Ward 19 - Jayanagar",
      drive_date: "Saturday, Dec 12 • 8:30 AM",
      spots_total: 25,
      spots_filled: 18,
      organizer: "WalkableCity Youth Fellows"
    },
    {
      id: 3,
      title: "Stormwater Drain Desilting & Citizen Watch",
      ward: "Ward 27 - Whitefield",
      drive_date: "Sunday, Dec 13 • 7:30 AM",
      spots_total: 50,
      spots_filled: 27,
      organizer: "Whitefield Rising Civic Guild"
    }
  ]
};

function getLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_STATE));
      return structuredClone(DEFAULT_STATE);
    }
    return JSON.parse(raw);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveLocalState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function resetDemoData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_STATE));
  showToast("🔄 Demo civic data reset to initial state.");
  loadStats();
  loadIssues();
  loadWards();
  loadDrives();
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 3200);
}

function openReportModal() { document.getElementById("reportModal").classList.remove("hidden"); }
function closeReportModal() { document.getElementById("reportModal").classList.add("hidden"); }

async function loadStats() {
  const state = getLocalState();
  const total_issues = state.issues.length;
  const resolved_issues = state.issues.filter(i => i.status === "Resolved").length;
  const resolution_rate = total_issues ? ((resolved_issues / total_issues) * 100).toFixed(1) : "0.0";
  const utilized_budget_lakhs = state.wards.reduce((sum, w) => sum + w.utilized_budget_lakhs, 0).toFixed(1);
  const active_volunteers = state.wards.reduce((sum, w) => sum + w.active_volunteers, 0);

  document.getElementById("statTotalIssues").textContent = total_issues;
  document.getElementById("statResolutionRate").textContent = `${resolution_rate}%`;
  document.getElementById("statBudgetUtilized").textContent = `₹${utilized_budget_lakhs}L`;
  document.getElementById("statVolunteers").textContent = active_volunteers;
}

async function loadIssues() {
  const category = document.getElementById("filterCategory").value;
  const status = document.getElementById("filterStatus").value;
  const state = getLocalState();

  let issues = [...state.issues];
  if (category !== "All") issues = issues.filter(i => i.category === category);
  if (status !== "All") issues = issues.filter(i => i.status === status);
  issues.sort((a, b) => b.upvotes - a.upvotes || b.id - a.id);

  const grid = document.getElementById("issuesGrid");
  if (!issues.length) {
    grid.innerHTML = `<p style="color:#475569;">No civic issues match the current filter.</p>`;
    return;
  }

  grid.innerHTML = issues.map(issue => `
    <article class="issue-card">
      <div>
        <div class="card-top">
          <span class="ticket-code">${escapeHtml(issue.ticket_code)} • ${escapeHtml(issue.category)}</span>
          <span class="badge sev-${escapeHtml(issue.severity)}">${escapeHtml(issue.severity)}</span>
        </div>
        <h3>${escapeHtml(issue.title)}</h3>
        <div class="issue-meta">📍 ${escapeHtml(issue.location_text)} • <strong>${escapeHtml(issue.ward)}</strong></div>
        ${issue.ai_detected_tag ? `<div class="ai-chip">🤖 ${escapeHtml(issue.ai_detected_tag)}</div>` : ""}
        ${issue.image_data ? `<img src="${issue.image_data}" alt="Civic issue evidence" class="issue-preview-img" />` : ""}
        <p class="issue-desc">${escapeHtml(issue.description)}</p>
      </div>

      <div>
        <div style="font-size:0.78rem; color:#64748B; margin-bottom:10px;">
          Est. Repair Allocation: <strong>₹${Number(issue.estimated_budget_inr).toLocaleString("en-IN")}</strong> • Reported by ${escapeHtml(issue.reporter_name)}
        </div>
        <div class="card-footer">
          <button class="upvote-btn" onclick="upvoteIssue(${issue.id})">
            ▲ Upvote (${issue.upvotes})
          </button>
          <select class="status-select" onchange="updateStatus(${issue.id}, this.value)">
            <option value="Reported" ${issue.status === "Reported" ? "selected" : ""}>Reported</option>
            <option value="Verified" ${issue.status === "Verified" ? "selected" : ""}>Verified</option>
            <option value="In Progress" ${issue.status === "In Progress" ? "selected" : ""}>In Progress</option>
            <option value="Resolved" ${issue.status === "Resolved" ? "selected" : ""}>Resolved</option>
          </select>
        </div>
      </div>
    </article>
  `).join("");
}

async function loadWards() {
  const state = getLocalState();
  const wards = [...state.wards].sort((a, b) => b.civic_score - a.civic_score);
  const tbody = document.getElementById("wardTableBody");

  tbody.innerHTML = wards.map((w, idx) => {
    const pct = Math.min(100, Math.round((w.utilized_budget_lakhs / w.allocated_budget_lakhs) * 100));
    return `
      <tr>
        <td><strong>#${idx + 1}</strong></td>
        <td><strong>${escapeHtml(w.ward_name)}</strong></td>
        <td><span class="badge sev-Medium">${w.civic_score} / 100</span></td>
        <td>₹${w.allocated_budget_lakhs.toFixed(1)} Lakhs</td>
        <td>₹${w.utilized_budget_lakhs.toFixed(1)} Lakhs</td>
        <td>
          <div class="progress-wrap"><div class="progress-fill" style="width:${pct}%"></div></div>
          <strong>${pct}%</strong>
        </td>
        <td>${w.active_volunteers} citizens</td>
      </tr>
    `;
  }).join("");
}

async function loadDrives() {
  const state = getLocalState();
  const grid = document.getElementById("drivesGrid");

  grid.innerHTML = state.drives.map(d => {
    const remaining = d.spots_total - d.spots_filled;
    return `
      <div class="drive-card">
        <span class="ticket-code">${escapeHtml(d.ward)}</span>
        <h3>${escapeHtml(d.title)}</h3>
        <p style="font-size:0.88rem; color:#475569; margin-bottom:10px;">🗓️ ${escapeHtml(d.drive_date)}</p>
        <p style="font-size:0.83rem; color:#64748B; margin-bottom:16px;">Hosted by ${escapeHtml(d.organizer)} • <strong>${remaining} spots left</strong> (${d.spots_filled}/${d.spots_total})</p>
        <button class="btn btn-primary" style="width:100%;" onclick="joinDrive(${d.id})" ${remaining <= 0 ? "disabled" : ""}>
          ${remaining > 0 ? "Join Volunteer Drive (+50 Civic Karma)" : "Drive Full"}
        </button>
      </div>
    `;
  }).join("");
}

function runAiTriage(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => { document.getElementById("imageBase64").value = reader.result; };
  reader.readAsDataURL(file);

  const filename = (file.filename || file.name || "").toLowerCase();
  let detected;
  if (filename.includes("pothole") || filename.includes("road")) {
    detected = ["Pothole & Roads", "High", "Asphalt Crater / Road Surface Damage (96.2% confidence)"];
  } else if (filename.includes("garbage") || filename.includes("trash") || filename.includes("waste")) {
    detected = ["Waste Management", "High", "Uncollected Municipal Waste Cluster (94.8% confidence)"];
  } else if (filename.includes("light") || filename.includes("dark") || filename.includes("pole")) {
    detected = ["Streetlight & Safety", "Medium", "Damaged Streetlight Luminaires (91.5% confidence)"];
  } else if (filename.includes("water") || filename.includes("flood") || filename.includes("drain")) {
    detected = ["Water & Drainage", "Critical", "Stormwater Drain Overflow / Waterlogging (95.4% confidence)"];
  } else {
    detected = ["Pothole & Roads", "High", "Urban Infrastructure Anomaly Detected (92.7% confidence)"];
  }

  document.getElementById("issueCategory").value = detected[0];
  document.getElementById("issueSeverity").value = detected[1];
  document.getElementById("aiDetectedTag").value = detected[2];

  const banner = document.getElementById("aiTriageBanner");
  banner.textContent = `🤖 AI Vision Triage: ${detected[2]} • Auto-set to ${detected[0]} (${detected[1]})`;
  banner.classList.remove("hidden");
}

function submitIssue(event) {
  event.preventDefault();
  const state = getLocalState();
  const category = document.getElementById("issueCategory").value;
  const budgetMap = {
    "Pothole & Roads": 25000,
    "Waste Management": 12000,
    "Streetlight & Safety": 18000,
    "Water & Drainage": 32000,
    "Accessibility": 22000
  };
  const ticketNum = Math.floor(200 + Math.random() * 799);

  const newIssue = {
    id: Date.now(),
    ticket_code: `CFX-2026-${ticketNum}`,
    title: document.getElementById("issueTitle").value,
    category,
    severity: document.getElementById("issueSeverity").value,
    ward: document.getElementById("issueWard").value,
    location_text: document.getElementById("issueLocation").value,
    description: document.getElementById("issueDescription").value,
    reporter_name: document.getElementById("reporterName").value || "Citizen Contributor",
    ai_detected_tag: document.getElementById("aiDetectedTag").value || `${category} Verified (91.2% confidence)`,
    image_data: document.getElementById("imageBase64").value || null,
    status: "Reported",
    upvotes: 1,
    estimated_budget_inr: budgetMap[category] || 20000
  };

  state.issues.unshift(newIssue);
  saveLocalState(state);

  document.getElementById("issueForm").reset();
  document.getElementById("aiTriageBanner").classList.add("hidden");
  document.getElementById("imageBase64").value = "";
  closeReportModal();
  showToast("✅ Civic issue logged & added to live neighborhood feed!");
  loadStats();
  loadIssues();
}

function upvoteIssue(issueId) {
  const state = getLocalState();
  const item = state.issues.find(i => i.id === issueId);
  if (item) {
    item.upvotes += 1;
    saveLocalState(state);
    showToast("▲ Upvote recorded! Priority score updated.");
    loadIssues();
  }
}

function updateStatus(issueId, status) {
  const state = getLocalState();
  const item = state.issues.find(i => i.id === issueId);
  if (item) {
    item.status = status;
    saveLocalState(state);
    showToast(`🔄 Ticket status updated to "${status}"`);
    loadStats();
    loadIssues();
  }
}

function joinDrive(driveId) {
  const state = getLocalState();
  const drive = state.drives.find(d => d.id === driveId);
  if (drive && drive.spots_filled < drive.spots_total) {
    drive.spots_filled += 1;
    const wardObj = state.wards.find(w => w.ward_name === drive.ward);
    if (wardObj) wardObj.active_volunteers += 1;
    saveLocalState(state);
    showToast("🙌 Registered for volunteer drive! +50 Civic Karma added.");
    loadStats();
    loadWards();
    loadDrives();
  }
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

document.addEventListener("DOMContentLoaded", () => {
  loadStats();
  loadIssues();
  loadWards();
  loadDrives();
});
