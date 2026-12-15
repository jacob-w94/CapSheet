const mongoose = require("mongoose");

const stadiumSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  formerNames: [String],
  location: {
    city: String,
    state: String,
    country: String,
  },
  capacity: Number,
  opened: Number,
  coordinates: {
    latitude: Number,
    longitude: Number,
  },
  photo: String,
});

module.exports = mongoose.model("Stadium", stadiumSchema);
