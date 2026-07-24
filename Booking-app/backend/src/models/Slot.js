const mongoose = require("mongoose");

// A bookable time slot for an experience
const slotSchema = new mongoose.Schema(
  {
    experience: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Experience",
      required: true,
    },
    startTime: { type: Date, required: true },
    totalSeats: { type: Number, required: true, min: 1 },
    seatsLeft: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Slot", slotSchema);
