const express = require("express");
const Slot = require("../models/Slot");
require("../models/Experience");

const router = express.Router();

// GET /api/slots - list all slots with seats left
router.get("/", async (req, res, next) => {
  try {
    const slots = await Slot.find()
      .sort({ startTime: 1 })
      .populate("experience", "title");

    // Send only the fields the frontend needs
    const result = slots.map((slot) => ({
      id: slot._id,
      startTime: slot.startTime,
      totalSeats: slot.totalSeats,
      seatsLeft: slot.seatsLeft,
      experienceTitle: slot.experience ? slot.experience.title : "",
    }));

    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
