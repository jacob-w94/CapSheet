const mongoose = require("mongoose");

const competitionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  shortName: String,
  type: {
    type: String,
    enum: ["League", "Cup", "Qualifier", "Friendly"],
    required: true,
  },
  level: {
    type: String,
    enum: ["Club", "International"],
  },
  gender: {
    type: String,
    enum: ["Men", "Women"],
  },
  logo: String,
});

module.exports = mongoose.model("Competition", competitionSchema);
