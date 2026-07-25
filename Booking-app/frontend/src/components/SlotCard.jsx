import { useState } from "react";
import BookingForm from "./BookingForm";

// Format a date/time
function formatTime(value) {
  return new Date(value).toLocaleString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function SlotCard({ slot, onBooked }) {
  const [showForm, setShowForm] = useState(false);
  const isFull = slot.seatsLeft === 0;

  return (
    <div className={`card ${isFull ? "card-full" : ""}`}>
      <div className="card-top">
        <span className="card-time">{formatTime(slot.startTime)}</span>
        {isFull ? (
          <span className="badge badge-full">Full</span>
        ) : (
          <span className="badge">{slot.seatsLeft} of {slot.totalSeats} seats left</span>
        )}
      </div>

      {/* Full slots can't be booked */}
      {isFull ? (
        <button className="btn" disabled>
          Fully booked
        </button>
      ) : showForm ? (
        <BookingForm
          slotId={slot.id}
          onBooked={() => {
            setShowForm(false);
            onBooked();
          }}
          onCancel={() => setShowForm(false)}
        />
      ) : (
        <button className="btn" onClick={() => setShowForm(true)}>
          Book a seat
        </button>
      )}
    </div>
  );
}
