const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Match = require("../models/match");

const populateFields = [
  "homeTeam",
  "awayTeam",
  "supportedTeam",
  "competition",
  "stadium",
  "goals.player",
  "goals.assist",
  "goals.team",
];

// Getting All Matches
router.get("/", async (req, res) => {
  try {
    const matches = await Match.find()
      .populate(populateFields)
      .sort({ date: -1 });

    res.json(matches);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Getting One Match
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({ message: "Invalid match ID" });
    }

    const match = await Match.findById(req.params.id).populate(populateFields);

    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }

    res.json(match);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
