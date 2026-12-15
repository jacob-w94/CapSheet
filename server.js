require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Register Mongoose Models
require("./models/team");
require("./models/player");
require("./models/stadium");
require("./models/competition");
require("./models/match");

// Routes
app.use("/matches", require("./routes/matches"));
app.use("/teams", require("./routes/teams"));
app.use("/players", require("./routes/players"));
app.use("/stadiums", require("./routes/stadiums"));
app.use("/competitions", require("./routes/competitions"));
app.use("/statistics", require("./routes/statistics"));

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await mongoose.connect(process.env.DATABASE_URL);

    console.log("Connected to Database");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server started on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
