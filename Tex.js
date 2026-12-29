// ===== DEFAULT DATA (Saved in localStorage) =====
const USERS = {
  admin: { pass: "admin123", name: "Ajay Rajan", role: "Admin" },
  manager: { pass: "mgr123", name: "Kishore K", role: "Manager" },
  staff: { pass: "staff123", name: "Store Staff", role: "Staff" },
};

const DEFAULT_DATA = {
  fabrics: [
    { id: 1, name: "100% Cotton Single Jersey", colour: "Navy Blue", gsm: "180", qty: 420, unit: "Kg", minQty: 150, price: 320 },
    { id: 2, name: "Cotton Fleece", colour: "Melange Grey", gsm: "300", qty: 85, unit: "Kg", minQty: 120, price: 390 },
    { id: 3, name: "Honeycomb Pique", colour: "White", gsm: "220", qty: 260, unit: "Kg", minQty: 100, price: 350 },
  ],
  garments: [
    { id: 1, name: "Crew Neck T-Shirt", size: "M", colour: "Black", qty: 180, minQty: 100, price: 240 },
    { id: 2, name: "Polo T-Shirt", size: "L", colour: "White", qty: 45, minQty: 80, price: 380 },
  ],
  accessories: [
    { id: 1, name: "Woven Care Label", colour: "White", qty: 5000, unit: "Pcs", minQty: 1000, price: 1.5 },
    { id: 2, name: "Poly Bag 10x12", colour: "Clear", qty: 600, unit: "Pcs", minQty: 1000, price: 2.2 },
  ],
  parties: [
    { id: 1, type: "Supplier", name: "Sri Murugan Yarn Mills", city: "Tiruppur", phone: "9842200011" },
    { id: 2, type: "Customer", name: "UrbanFit Apparel", city: "Coimbatore", phone: "9894012345" },
  ],
  logs: [
    { time: new Date().toLocaleString(), user: "System", action: "Loaded default Tiruppur textile dataset" },
  ],
};

function loadDB() {
  const saved = localStorage.getItem("textrack_db");
  return saved ? JSON.parse(saved) : structuredClone(DEFAULT_DATA);
}

function saveDB() {
  localStorage.setItem("textrack_db", JSON.stringify(db));
  updateAlertBadge();
}

function addLog(action) {
  const user = JSON.parse(localStorage.getItem("textrack_user") || "{}");
  db.logs.unshift({
    time: new Date().toLocaleString(),
    user: user.name || "User",
    action,
  });
  saveDB();
}

let db = loadDB();
let stockChart = null;

// ===== AUTH =====
function fillLogin(u, p) {
  document.getElementById("loginUser").value = u;
  document.getElementById("loginPass").value = p;
}

document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const u = document.getElementById("loginUser").value.trim().toLowerCase();
  const p = document.getElementById("loginPass").value.trim();
  if (USERS[u] && USERS[u].pass === p) {
    localStorage.setItem("textrack_user", JSON.stringify({ username: u, ...USERS[u] }));
    addLog(`Logged in as ${USERS[u].role}`);
    initApp();
  } else {
    alert("Invalid credentials! Use the quick demo buttons below.");
  }
});

function logout() {
  localStorage.removeItem("textrack_user");
  location.reload();
}

function initApp() {
  const user = JSON.parse(localStorage.getItem("textrack_user") || "null");
  if (!user) return;
  document.getElementById("loginScreen").classList.add("d-none");
  document.getElementById("appShell").classList.remove("d-none");
  document.getElementById("sidebarUserName").textContent = user.name;
  document.getElementById("sidebarUserRole").textContent = user.role;
  document.getElementById("currentDate").textContent = new Date().toDateString();
  updateAlertBadge();
  switchView("dashboard");
}

function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("show");
}

// ===== NAVIGATION =====
document.querySelectorAll(".sidebar .nav-link").forEach((btn) => {
  btn.addEventListener("click", () => {
    switchView(btn.dataset.view);
    document.getElementById("sidebar").classList.remove("show");
  });
});

function switchView(view) {
  document.querySelectorAll(".sidebar .nav-link").forEach((b) => {
    b.classList.toggle("active", b.dataset.view === view);
  });
  const titles = {
    dashboard: "Dashboard",
    fabric: "Fabric Inventory",
    garment: "Garment Inventory",
    accessories: "Accessories & Trims",
    stock: "Stock In / Stock Out",
    parties: "Suppliers & Customers",
    invoice: "GST Invoice Generator",
    reports: "Reports & Activity Logs",
  };
  document.getElementById("pageTitle").textContent = titles[view] || "TexTrack";
  const el = document.getElementById("viewContainer");

  if (view === "dashboard") renderDashboard(el);
  if (view === "fabric") renderInventory(el, "fabrics", "Fabric");
  if (view === "garment") renderInventory(el, "garments", "Garment");
  if (view === "accessories") renderInventory(el, "accessories", "Accessory");
  if (view === "stock") renderStockMove(el);
  if (view === "parties") renderParties(el);
  if (view === "invoice") renderInvoice(el);
  if (view === "reports") renderReports(el);
}

function getLowStockItems() {
  return [
    ...db.fabrics.filter((i) => i.qty <= i.minQty).map((i) => ({ ...i, cat: "Fabric" })),
    ...db.garments.filter((i) => i.qty <= i.minQty).map((i) => ({ ...i, cat: "Garment" })),
    ...db.accessories.filter((i) => i.qty <= i.minQty).map((i) => ({ ...i, cat: "Accessory" })),
  ];
}

function updateAlertBadge() {
  const badge = document.getElementById("alertBadge");
  if (badge) badge.textContent = getLowStockItems().length;
}

// ===== VIEWS =====
function renderDashboard(el) {
  const totalFabric = db.fabrics.reduce((s, i) => s + Number(i.qty), 0);
  const totalGarment = db.garments.reduce((s, i) => s + Number(i.qty), 0);
  const totalAcc = db.accessories.reduce((s, i) => s + Number(i.qty), 0);
  const lowCount = getLowStockItems().length;

  el.innerHTML = `
    <div class="row g-3 mb-4">
      <div class="col-6 col-lg-3"><div class="kpi-card"><div class="text-muted small">Fabric Stock (Kg)</div><div class="kpi-value">${totalFabric}</div></div></div>
      <div class="col-6 col-lg-3"><div class="kpi-card"><div class="text-muted small">Garments (Pcs)</div><div class="kpi-value">${totalGarment}</div></div></div>
      <div class="col-6 col-lg-3"><div class="kpi-card"><div class="text-muted small">Accessories (Pcs)</div><div class="kpi-value">${totalAcc}</div></div></div>
      <div class="col-6 col-lg-3"><div class="kpi-card"><div class="text-muted small">Low-Stock Alerts</div><div class="kpi-value text-danger">${lowCount}</div></div></div>
    </div>
    <div class="row g-3">
      <div class="col-lg-7"><div class="card-panel"><h6 class="fw-bold mb-3">Inventory Overview</h6><canvas id="stockChart" height="120"></canvas></div></div>
      <div class="col-lg-5">
        <div class="card-panel h-100">
          <h6 class="fw-bold mb-3">Recent Activity</h6>
          <ul class="list-group list-group-flush small">
            ${db.logs.slice(0, 6).map((l) => `<li class="list-group-item px-0"><strong>${l.user}:</strong> ${l.action}<div class="text-muted">${l.time}</div></li>`).join("")}
          </ul>
        </div>
      </div>
    </div>`;

  if (stockChart) stockChart.destroy();
  stockChart = new Chart(document.getElementById("stockChart"), {
    type: "bar",
    data: {
      labels: ["Fabrics (Kg)", "Garments (Pcs)", "Accessories (Pcs)"],
      datasets: [{
        label: "Available Stock",
        data: [totalFabric, totalGarment, totalAcc],
        backgroundColor: ["#2563eb", "#16a34a", "#f59e0b"],
        borderRadius: 6,
      }],
    },
    options: { responsive: true, plugins: { legend: { display: false } } },
  });
}

function renderInventory(el, key, label) {
  const items = db[key];
  el.innerHTML = `
    <div class="card-panel mb-3">
      <h6 class="fw-bold mb-3">Add New ${label}</h6>
      <form class="row g-2" onsubmit="addItem(event, '${key}', '${label}')">
        <div class="col-md-3"><input class="form-control form-control-sm" name="name" placeholder="Item Name" required></div>
        <div class="col-md-2"><input class="form-control form-control-sm" name="colour" placeholder="Colour" required></div>
        <div class="col-md-2"><input type="number" class="form-control form-control-sm" name="qty" placeholder="Qty" required></div>
        <div class="col-md-2"><input type="number" class="form-control form-control-sm" name="minQty" placeholder="Min Alert Qty" required></div>
        <div class="col-md-2"><input type="number" step="0.01" class="form-control form-control-sm" name="price" placeholder="Rate (₹)" required></div>
        <div class="col-md-1"><button class="btn btn-sm btn-primary w-100">Add</button></div>
      </form>
    </div>
    <div class="card-panel">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0 small">
          <thead class="table-light"><tr><th>Name</th><th>Colour</th><th>Qty</th><th>Rate (₹)</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${items.map((i) => `
              <tr>
                <td class="fw-semibold">${i.name}</td>
                <td>${i.colour || "-"}</td>
                <td>${i.qty}</td>
                <td>₹${i.price}</td>
                <td>${i.qty <= i.minQty ? '<span class="badge bg-danger">Low Stock</span>' : '<span class="badge bg-success">In Stock</span>'}</td>
                <td><button class="btn btn-sm btn-outline-danger" onclick="deleteItem('${key}', ${i.id})"><i class="bi bi-trash"></i></button></td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>`;
}

function addItem(e, key, label) {
  e.preventDefault();
  const f = new FormData(e.target);
  const item = {
    id: Date.now(),
    name: f.get("name"),
    colour: f.get("colour"),
    qty: Number(f.get("qty")),
    minQty: Number(f.get("minQty")),
    price: Number(f.get("price")),
  };
  db[key].push(item);
  addLog(`Added ${label}: ${item.name} (${item.qty})`);
  switchView(key === "fabrics" ? "fabric" : key === "garments" ? "garment" : "accessories");
}

function deleteItem(key, id) {
  db[key] = db[key].filter((i) => i.id !== id);
  addLog(`Deleted item from ${key}`);
  switchView(key === "fabrics" ? "fabric" : key === "garments" ? "garment" : "accessories");
}

function renderStockMove(el) {
  const all = [
    ...db.fabrics.map((i) => ({ key: "fabrics", ...i })),
    ...db.garments.map((i) => ({ key: "garments", ...i })),
    ...db.accessories.map((i) => ({ key: "accessories", ...i })),
  ];
  el.innerHTML = `
    <div class="card-panel" style="max-width:560px">
      <h6 class="fw-bold mb-3">Stock In / Stock Out</h6>
      <form onsubmit="processStockMove(event)">
        <div class="mb-3">
          <label class="form-label small fw-semibold">Select Item</label>
          <select name="itemRef" class="form-select" required>
            ${all.map((i) => `<option value="${i.key}:${i.id}">${i.name} (Current: ${i.qty})</option>`).join("")}
          </select>
        </div>
        <div class="mb-3">
          <label class="form-label small fw-semibold">Movement Type</label>
          <select name="type" class="form-select">
            <option value="IN">Stock IN (+)</option>
            <option value="OUT">Stock OUT (-)</option>
          </select>
        </div>
        <div class="mb-3">
          <label class="form-label small fw-semibold">Quantity</label>
          <input type="number" name="qty" class="form-control" min="1" required />
        </div>
        <button class="btn btn-primary">Update Stock</button>
      </form>
    </div>`;
}

function processStockMove(e) {
  e.preventDefault();
  const f = new FormData(e.target);
  const [key, id] = f.get("itemRef").split(":");
  const type = f.get("type");
  const qty = Number(f.get("qty"));
  const item = db[key].find((i) => i.id == id);
  if (!item) return;
  item.qty = type === "IN" ? item.qty + qty : Math.max(0, item.qty - qty);
  addLog(`Stock ${type}: ${item.name} (${qty})`);
  alert(`Stock updated! New quantity: ${item.qty}`);
  switchView("stock");
}

function renderParties(el) {
  el.innerHTML = `
    <div class="card-panel mb-3">
      <h6 class="fw-bold mb-3">Add Supplier / Customer</h6>
      <form class="row g-2" onsubmit="addParty(event)">
        <div class="col-md-2"><select name="type" class="form-select form-select-sm"><option>Supplier</option><option>Customer</option></select></div>
        <div class="col-md-4"><input name="name" class="form-control form-control-sm" placeholder="Company Name" required></div>
        <div class="col-md-3"><input name="city" class="form-control form-control-sm" placeholder="City" required></div>
        <div class="col-md-2"><input name="phone" class="form-control form-control-sm" placeholder="Phone" required></div>
        <div class="col-md-1"><button class="btn btn-sm btn-primary w-100">Add</button></div>
      </form>
    </div>
    <div class="card-panel">
      <table class="table table-hover small mb-0">
        <thead class="table-light"><tr><th>Type</th><th>Name</th><th>City</th><th>Phone</th></tr></thead>
        <tbody>
          ${db.parties.map((p) => `<tr><td><span class="badge ${p.type === 'Supplier' ? 'bg-info' : 'bg-secondary'}">${p.type}</span></td><td class="fw-semibold">${p.name}</td><td>${p.city}</td><td>${p.phone}</td></tr>`).join("")}
        </tbody>
      </table>
    </div>`;
}

function addParty(e) {
  e.preventDefault();
  const f = new FormData(e.target);
  db.parties.push({ id: Date.now(), type: f.get("type"), name: f.get("name"), city: f.get("city"), phone: f.get("phone") });
  addLog(`Added ${f.get("type")}: ${f.get("name")}`);
  switchView("parties");
}

function renderInvoice(el) {
  el.innerHTML = `
    <div class="card-panel no-print mb-3">
      <div class="row g-2 align-items-end">
        <div class="col-md-4"><label class="small fw-semibold">Customer Name</label><input id="invCust" class="form-control form-control-sm" value="UrbanFit Apparel, Coimbatore"></div>
        <div class="col-md-3"><label class="small fw-semibold">Item</label><input id="invItem" class="form-control form-control-sm" value="100% Cotton Single Jersey"></div>
        <div class="col-md-2"><label class="small fw-semibold">Qty</label><input id="invQty" type="number" class="form-control form-control-sm" value="50"></div>
        <div class="col-md-2"><label class="small fw-semibold">Rate (₹)</label><input id="invRate" type="number" class="form-control form-control-sm" value="320"></div>
        <div class="col-md-1"><button class="btn btn-sm btn-primary w-100" onclick="calcInvoice()">Show</button></div>
      </div>
    </div>
    <div class="card-panel" id="invoicePreview"></div>`;
  calcInvoice();
}

function calcInvoice() {
  const cust = document.getElementById("invCust").value;
  const item = document.getElementById("invItem").value;
  const qty = Number(document.getElementById("invQty").value);
  const rate = Number(document.getElementById("invRate").value);
  const sub = qty * rate;
  const cgst = sub * 0.025;
  const sgst = sub * 0.025;
  const total = sub + cgst + sgst;

  document.getElementById("invoicePreview").innerHTML = `
    <div class="d-flex justify-content-between mb-3">
      <div><h5 class="fw-bold mb-0">TexTrack Textiles</h5><small class="text-muted">Tiruppur, Tamil Nadu</small></div>
      <div class="text-end"><strong>TAX INVOICE</strong><div class="small text-muted">${new Date().toLocaleDateString()}</div></div>
    </div>
    <p class="small mb-3"><strong>Bill To:</strong> ${cust}</p>
    <table class="table table-bordered small">
      <thead class="table-light"><tr><th>Description</th><th>Qty</th><th>Rate</th><th class="text-end">Amount</th></tr></thead>
      <tbody>
        <tr><td>${item}</td><td>${qty}</td><td>₹${rate.toFixed(2)}</td><td class="text-end">₹${sub.toFixed(2)}</td></tr>
        <tr><td colspan="3" class="text-end">CGST (2.5%)</td><td class="text-end">₹${cgst.toFixed(2)}</td></tr>
        <tr><td colspan="3" class="text-end">SGST (2.5%)</td><td class="text-end">₹${sgst.toFixed(2)}</td></tr>
        <tr class="fw-bold"><td colspan="3" class="text-end">Grand Total</td><td class="text-end">₹${total.toFixed(2)}</td></tr>
      </tbody>
    </table>
    <button class="btn btn-sm btn-success no-print" onclick="window.print()"><i class="bi bi-printer me-1"></i> Print Invoice</button>`;
}

function renderReports(el) {
  const low = getLowStockItems();
  el.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h6 class="fw-bold mb-0">Low-Stock Alerts (${low.length})</h6>
      <button class="btn btn-sm btn-success" onclick="exportCSV()"><i class="bi bi-download me-1"></i> Export Fabric CSV</button>
    </div>
    <div class="card-panel mb-3">
      ${low.length ? `<ul class="mb-0 small">${low.map((i) => `<li><strong>[${i.cat}] ${i.name}</strong> — Remaining: <span class="text-danger fw-bold">${i.qty}</span> (Min: ${i.minQty})</li>`).join("")}</ul>` : '<p class="text-success small mb-0">All stock levels are healthy!</p>'}
    </div>
    <div class="card-panel">
      <h6 class="fw-bold mb-2">User Activity Log</h6>
      <table class="table table-sm small mb-0">
        <thead><tr><th>Time</th><th>User</th><th>Action</th></tr></thead>
        <tbody>${db.logs.slice(0, 15).map((l) => `<tr><td>${l.time}</td><td>${l.user}</td><td>${l.action}</td></tr>`).join("")}</tbody>
      </table>
    </div>`;
}

function exportCSV() {
  const rows = [["Name", "Colour", "Qty", "MinQty", "Price"]];
  db.fabrics.forEach((f) => rows.push([f.name, f.colour, f.qty, f.minQty, f.price]));
  const csv = rows.map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "TexTrack_Fabric_Report.csv";
  a.click();
}

// Auto-login if session exists
initApp();