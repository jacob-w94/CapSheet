const mongoose = require("mongoose");

const playerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  dateOfBirth: Date,
  nationality: String,
  gender: {
    type: String,
    enum: ["Men", "Women"],
  },
  position: {
    type: String,
    enum: ["Goalkeeper", "Defender", "Midfielder", "Forward"],
  },
  photo: String,
});

module.exports = mongoose.model("Player", playerSchema);
