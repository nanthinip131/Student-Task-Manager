const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Disable query buffering
mongoose.set("bufferCommands", false);

// Home route
app.get("/", (req, res) => {
  res.send("Student Task Manager API is running");
});

// MongoDB connection
let connectionPromise;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGO_URI)
      .catch((error) => {
        connectionPromise = null;
        throw error;
      });
  }

  await connectionPromise;
}

// Check database before API requests
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("MongoDB Connection Error:", error);
    res.status(500).json({
      message: "MongoDB connection failed",
      error: error.message
    });
  }
});

// Task routes
app.use("/api/tasks", require("./routes/taskRoutes"));

module.exports = app;
