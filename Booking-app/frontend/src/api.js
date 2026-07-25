// Base URL of the backend
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Get all slots
export async function getSlots() {
  const res = await fetch(`${API_URL}/api/slots`);
  if (!res.ok) {
    throw new Error("Could not load slots.");
  }
  return res.json();
}

// Book one seat on a slot
export async function createBooking({ slotId, name, email }) {
  const res = await fetch(`${API_URL}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slotId, name, email }),
  });

  const data = await res.json();
  // The backend sends { error } on failure - surface that message
  if (!res.ok) {
    throw new Error(data.error || "Booking failed.");
  }
  return data;
}
