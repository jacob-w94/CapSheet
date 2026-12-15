const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
    },
    homeTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },
    awayTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },
    competition: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Competition",
    },
    stadium: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Stadium",
    },
    round: {
      type: String,
      default: null,
    },
    score: {
      home: {
        type: Number,
        required: true,
        min: 0,
      },
      away: {
        type: Number,
        required: true,
        min: 0,
      },
    },
    shootout: {
      home: Number,
      away: Number,
    },
    goals: [
      {
        player: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Player",
        },
        team: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Team",
          required: true,
        },
        assist: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Player",
          default: null,
        },
        minute: {
          type: Number,
          default: null,
        },
        stoppageTime: {
          type: Number,
          default: 0,
        },
        type: {
          type: String,
          enum: ["Regular", "Penalty", "Own Goal"],
          default: "Regular",
        },
      },
    ],
    supportedTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      default: null,
    },
    neutralVenue: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Match", matchSchema);
