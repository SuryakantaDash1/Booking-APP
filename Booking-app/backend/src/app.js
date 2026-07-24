const express = require("express");
const cors = require("cors");


function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // Routes
  app.use("/api/slots", require("./routes/slots"));
  app.use("/api/bookings", require("./routes/bookings"));

  // 404 for anything unmatched
  app.use((req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  // Central error handler
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
  });

  return app;
}

module.exports = createApp;
