const mongoose = require("mongoose");

// One booking = one seat on one slot
const bookingSchema = new mongoose.Schema(
  {
    slot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Slot",
      required: true,
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
  },
  { timestamps: true }
);

// Same email cannot book the same slot twice
bookingSchema.index({ slot: 1, email: 1 }, { unique: true });

module.exports = mongoose.model("Booking", bookingSchema);
