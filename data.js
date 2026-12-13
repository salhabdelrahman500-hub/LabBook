// LabBook – data layer & helpers (rooms, time slots, LocalStorage database)
const ROOMS = [
  { id: "L1", name: "Computer Lab 1", place: "Building C – Floor 1", type: "lab",   seats: 30 },
  { id: "L2", name: "Computer Lab 2", place: "Building C – Floor 2", type: "lab",   seats: 30 },
  { id: "L3", name: "Networks Lab",   place: "Building D – Floor 1", type: "lab",   seats: 20 },
  { id: "S1", name: "Study Room A",   place: "Central Library – Floor 2", type: "study", seats: 10 },
  { id: "S2", name: "Study Room B",   place: "Central Library – Floor 2", type: "study", seats: 10 },
  { id: "S3", name: "Quiet Room",     place: "Central Library – Floor 3", type: "study", seats: 20 },
];
const SLOTS = ["08:00 – 10:00", "10:00 – 12:00", "12:00 – 14:00", "14:00 – 16:00", "16:00 – 18:00"];
const MAX_PER_DAY = 2; // business rule: max 2 bookings per student per day

// ---------- database layer (LocalStorage) ----------
const DB_KEY = "labbook_bookings";
const db = {
  all() { return JSON.parse(localStorage.getItem(DB_KEY) || "[]"); },
  save(list) { localStorage.setItem(DB_KEY, JSON.stringify(list)); },
  add(b) { const l = db.all(); l.push(b); db.save(l); },
  cancel(ref) { const l = db.all(); const b = l.find(x => x.ref === ref); if (b) b.status = "cancelled"; db.save(l); },
};

// seed some demo bookings by other students so availability looks realistic
function seed() {
  if (localStorage.getItem("labbook_seeded")) return;
  const today = isoDate(new Date());
  const list = [];
  ROOMS.forEach(r => SLOTS.forEach(s => {
    const n = Math.floor(Math.random() * r.seats * 0.7);
    const used = new Set();
    while (used.size < n) used.add(1 + Math.floor(Math.random() * r.seats));
    used.forEach(seat => list.push({ ref: ref(), student: "4440" + (10000 + Math.floor(Math.random()*89999)), room: r.id, seat, date: today, slot: s, status: "active" }));
  }));
  // make Study Room A fully booked at 10:00 to show "Full" state
  for (let i = 1; i <= 10; i++) if (!list.some(b => b.room === "S1" && b.slot === SLOTS[1] && b.seat === i))
    list.push({ ref: ref(), student: "444099999", room: "S1", seat: i, date: today, slot: SLOTS[1], status: "active" });
  db.save(list);
  localStorage.setItem("labbook_seeded", "1");
}

// ---------- helpers ----------
const $ = s => document.querySelector(s);
function isoDate(d) { return d.toISOString().slice(0, 10); }
function ref() { return "LB-" + Math.random().toString(36).slice(2, 7).toUpperCase(); }
function toast(msg, err) {
  const t = $("#toast"); t.textContent = msg; t.className = "toast show" + (err ? " err" : "");
  clearTimeout(t._h); t._h = setTimeout(() => t.className = "toast", 2600);
}
const state = { room: null, seat: null };
const student = () => $("#studentId").value.trim();
const active = () => db.all().filter(b => b.status === "active");
const taken = (room, date, slot) => new Set(active().filter(b => b.room === room && b.date === date && b.slot === slot).map(b => b.seat));

