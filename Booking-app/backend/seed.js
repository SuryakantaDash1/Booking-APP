require("dotenv").config();

const connectDB = require("./src/config/db");
const mongoose = require("mongoose");
const Experience = require("./src/models/Experience");
const Slot = require("./src/models/Slot");
const Booking = require("./src/models/Booking");

// Helpers to build slot dates relative to today
const daysFromNow = (days, hour) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

async function seed() {
  try {
    await connectDB();

    // Start clean so re-running gives the same result
    await Booking.deleteMany({});
    await Slot.deleteMany({});
    await Experience.deleteMany({});

    // One experience
    const experience = await Experience.create({
      title: "Sunset Kayaking",
      description: "Paddle along the coast and watch the sun go down.",
    });

    // Six slots - one of them is already full (seatsLeft: 0)
    const slots = [
      { startTime: daysFromNow(1, 17), totalSeats: 6, seatsLeft: 6 },
      { startTime: daysFromNow(1, 18), totalSeats: 4, seatsLeft: 2 },
      { startTime: daysFromNow(2, 17), totalSeats: 8, seatsLeft: 8 },
      { startTime: daysFromNow(2, 18), totalSeats: 5, seatsLeft: 0 }, 
      { startTime: daysFromNow(3, 17), totalSeats: 6, seatsLeft: 1 },
      { startTime: daysFromNow(3, 18), totalSeats: 4, seatsLeft: 4 },
    ];

    await Slot.create(slots.map((s) => ({ ...s, experience: experience._id })));

    console.log(`Seeded "${experience.title}" with ${slots.length} slots (one already full).`);
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seed();
