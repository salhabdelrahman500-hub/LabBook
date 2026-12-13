// LabBook – Feature 1 (browse rooms) & Feature 2 (seat booking). Requires data.js

// ---------- feature 1: browse rooms & availability ----------
function renderRooms() {
  const date = $("#date").value, slot = $("#slot").value, type = $("#type").value;
  $("#rooms").innerHTML = ROOMS.filter(r => type === "all" || r.type === type).map(r => {
    const used = taken(r.id, date, slot).size, free = r.seats - used;
    return `<div class="room" data-id="${r.id}">
      <h3>${r.name}</h3><div class="meta">${r.place}</div>
      <span class="tag ${r.type}">${r.type === "lab" ? "Computer Lab" : "Study Room"}</span>
      <div class="bar"><i style="width:${used / r.seats * 100}%"></i></div>
      <div class="avail ${free ? "" : "full"}">${free ? free + " / " + r.seats + " seats available" : "Fully booked"}</div>
    </div>`;
  }).join("");
  document.querySelectorAll(".room").forEach(el => el.onclick = () => openRoom(el.dataset.id));
}

// ---------- feature 2: select a seat & book (with conflict checks) ----------
function openRoom(id) {
  state.room = ROOMS.find(r => r.id === id); state.seat = null;
  $("#roomTitle").textContent = `${state.room.name} · ${$("#date").value} · ${$("#slot").value}`;
  renderSeats(); $("#seatPanel").classList.remove("hidden");
  $("#seatPanel").scrollIntoView({ behavior: "smooth" });
}
function renderSeats() {
  const used = taken(state.room.id, $("#date").value, $("#slot").value);
  let html = "";
  for (let i = 1; i <= state.room.seats; i++) {
    const cls = used.has(i) ? "taken" : state.seat === i ? "selected" : "free";
    html += `<button class="seat ${cls}" data-n="${i}" ${used.has(i) ? "disabled" : ""}>${i}</button>`;
  }
  $("#seats").innerHTML = html;
  document.querySelectorAll(".seat.free,.seat.selected").forEach(b => b.onclick = () => { state.seat = +b.dataset.n; renderSeats(); });
  $("#selInfo").textContent = state.seat ? `Seat ${state.seat} selected` : "Select a seat";
  $("#confirmBtn").disabled = !state.seat;
}
function book() {
  const date = $("#date").value, slot = $("#slot").value, sid = student();
  if (!/^\d{9}$/.test(sid)) return toast("Please enter a valid 9-digit student ID", true);
  if (date < isoDate(new Date())) return toast("You cannot book a date in the past", true);
  if (taken(state.room.id, date, slot).has(state.seat)) return toast("Sorry, this seat was just booked", true);
  const mine = active().filter(b => b.student === sid && b.date === date);
  if (mine.some(b => b.slot === slot)) return toast("You already have a booking in this time slot", true);
  if (mine.length >= MAX_PER_DAY) return toast(`Limit reached: max ${MAX_PER_DAY} bookings per day`, true);
  const b = { ref: ref(), student: sid, room: state.room.id, seat: state.seat, date, slot, status: "active" };
  db.add(b);
  toast(`Booked! Reference ${b.ref} – ${state.room.name}, seat ${b.seat}`);
  state.seat = null; renderSeats(); renderRooms(); renderMine();
}

