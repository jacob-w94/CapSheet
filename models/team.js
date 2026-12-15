const mongoose = require("mongoose");

const teamSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  shortName: String,
  abbreviation: String,
  type: {
    type: String,
    enum: ["Club", "National"],
    required: true,
  },
  gender: {
    type: String,
    enum: ["Men", "Women"],
    required: true,
  },
  city: String,
  country: String,
  founded: Number,
  logo: String,
});

module.exports = mongoose.model("Team", teamSchema);
