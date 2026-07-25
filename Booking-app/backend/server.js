require("dotenv").config();

const connectDB = require("./src/config/db");
const createApp = require("./src/app");

const PORT = process.env.PORT || 5000;

// Connect to the database
async function start() {
  try {
    await connectDB();
    const app = createApp();
    app.listen(PORT, () => {
      console.log(`Server running on PORT-${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

start();
