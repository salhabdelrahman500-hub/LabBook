// LabBook – Feature 3 (my bookings) & app start-up. Requires data.js, booking.js

// ---------- feature 3: my bookings & cancellation ----------
function renderMine() {
  const rows = db.all().filter(b => b.student === student()).sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot));
  $("#count").textContent = rows.filter(b => b.status === "active").length;
  $("#empty").style.display = rows.length ? "none" : "block";
  $("#myRows").innerHTML = rows.map(b => {
    const r = ROOMS.find(x => x.id === b.room);
    return `<tr><td>${b.ref}</td><td>${r.name}</td><td>${b.seat}</td><td>${b.date}</td><td>${b.slot}</td>
      <td><span class="st ${b.status}">${b.status}</span></td>
      <td>${b.status === "active" ? `<button class="danger" data-ref="${b.ref}">Cancel</button>` : ""}</td></tr>`;
  }).join("");
  document.querySelectorAll("[data-ref]").forEach(btn => btn.onclick = () => {
    if (!confirm("Cancel booking " + btn.dataset.ref + "?")) return;
    db.cancel(btn.dataset.ref); toast("Booking cancelled – the seat is free again"); renderMine(); renderRooms();
  });
}

// ---------- init ----------
seed();
$("#date").value = isoDate(new Date());
$("#date").min = isoDate(new Date());
$("#slot").innerHTML = SLOTS.map(s => `<option>${s}</option>`).join("");
["#date", "#slot", "#type"].forEach(s => $(s).onchange = () => { renderRooms(); $("#seatPanel").classList.add("hidden"); });
$("#studentId").oninput = renderMine;
$("#closePanel").onclick = () => $("#seatPanel").classList.add("hidden");
$("#confirmBtn").onclick = book;
document.querySelectorAll(".tab").forEach(t => t.onclick = () => {
  document.querySelectorAll(".tab,.view").forEach(x => x.classList.remove("active"));
  t.classList.add("active"); $("#" + t.dataset.view).classList.add("active");
});
renderRooms(); renderMine();

// demo shortcuts for screenshots: index.html?demo=seats  /  index.html?demo=mine
const demo = new URLSearchParams(location.search).get("demo");
if (demo === "seats") { openRoom("L1"); const u = taken("L1", $("#date").value, $("#slot").value); for (let i = 1; i <= 30; i++) if (!u.has(i)) { state.seat = i; break; } renderSeats(); }
if (demo === "mine") {
  if (!db.all().some(b => b.student === student())) {
    const d = $("#date").value;
    [["L2", 7, SLOTS[0]], ["S3", 4, SLOTS[2]]].forEach(([room, seat, slot]) => { if (!taken(room, d, slot).has(seat)) db.add({ ref: ref(), student: student(), room, seat, date: d, slot, status: "active" }); });
    db.add({ ref: ref(), student: student(), room: "L3", seat: 12, date: d, slot: SLOTS[4], status: "cancelled" });
  }
  renderMine(); renderRooms(); document.querySelector('[data-view="mine"]').click();
}
