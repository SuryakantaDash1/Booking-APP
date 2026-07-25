import { useState } from "react";
import { createBooking } from "../api";

export default function BookingForm({ slotId, onBooked, onCancel }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    // client-side validation checks
    if (!name.trim() || !email.trim()) {
      setError("Please enter your name and email.");
      return;
    }

    setSubmitting(true);
    try {
      await createBooking({ slotId, name, email });
      // Success 
      onBooked();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Your name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        disabled={submitting}
      />
      <input
        type="email"
        placeholder="Your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={submitting}
      />

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? "Booking…" : "Confirm booking"}
        </button>
        <button type="button" className="btn btn-light" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
      </div>
    </form>
  );
}
