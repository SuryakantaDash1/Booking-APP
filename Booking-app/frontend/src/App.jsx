import { useEffect, useState } from "react";
import { getSlots } from "./api";
import SlotCard from "./components/SlotCard";

export default function App() {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load slots from the backend
  async function loadSlots() {
    setLoading(true);
    setError("");
    try {
      const data = await getSlots();
      setSlots(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSlots();
  }, []);

  return (
    <div className="page">
      <header className="header">
        <h1>Sunset Kayaking</h1>
        <p>Pick a time slot and book your seat.</p>
      </header>

      {/* Loading state */}
      {loading && <p className="message">Loading slots…</p>}

      {/* Error state */}
      {!loading && error && (
        <div className="message error">
          <p>{error}</p>
          <button onClick={loadSlots}>Retry</button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && slots.length === 0 && (
        <p className="message">No slots available right now.</p>
      )}

      {/* Slots list */}
      {!loading && !error && slots.length > 0 && (
        <div className="slots">
          {slots.map((slot) => (
            <SlotCard key={slot.id} slot={slot} onBooked={loadSlots} />
          ))}
        </div>
      )}
    </div>
  );
}
