const express = require("express");
const mongoose = require("mongoose");
const Slot = require("../models/Slot");
const Booking = require("../models/Booking");

const router = express.Router();

// Very basic email check
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// POST /api/bookings - book one seat on a slot
router.post("/", async (req, res, next) => {
  try {
    const { slotId, name, email } = req.body;

    // 1. Validate input
    if (!mongoose.isValidObjectId(slotId)) {
      return res.status(400).json({ error: "Invalid slot." });
    }
    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Name is required." });
    }
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: "A valid email is required." });
    }

    const cleanEmail = email.trim().toLowerCase();

    // 2. Make sure the slot exists
    const slot = await Slot.findById(slotId);
    if (!slot) {
      return res.status(404).json({ error: "Slot not found." });
    }

    // 3. Friendly early check for a duplicate booking
    const already = await Booking.findOne({ slot: slotId, email: cleanEmail });
    if (already) {
      return res.status(409).json({ error: "You've already booked this slot with this email." });
    }

    // 4. Atomically take a seat only if one is left
    const updatedSlot = await Slot.findOneAndUpdate(
      { _id: slotId, seatsLeft: { $gt: 0 } },
      { $inc: { seatsLeft: -1 } },
      { new: true }
    );
    if (!updatedSlot) {
      return res.status(409).json({ error: "Sorry, this slot is now full." });
    }

    // 5. Save the booking. If two duplicate requests raced, the unique index

    try {
      await Booking.create({ slot: slotId, name: name.trim(), email: cleanEmail });
    } catch (err) {
      if (err.code === 11000) {
        await Slot.updateOne({ _id: slotId }, { $inc: { seatsLeft: 1 } });
        return res.status(409).json({ error: "You've already booked this slot with this email." });
      }
      throw err;
    }

    // 6. Success
    res.status(201).json({
      message: "Booking confirmed!",
      slot: { id: updatedSlot._id, seatsLeft: updatedSlot.seatsLeft },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
