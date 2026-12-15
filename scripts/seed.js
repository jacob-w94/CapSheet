require("dotenv").config();

const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const { EJSON } = require("bson");

const Competition = require("../models/competition");
const Match = require("../models/match");
const Player = require("../models/player");
const Stadium = require("../models/stadium");
const Team = require("../models/team");

function loadData(filename) {
  const filePath = path.join(__dirname, "../data", filename);
  const fileContent = fs.readFileSync(filePath, "utf8");

  return EJSON.parse(fileContent);
}

async function seedCollection(model, filename) {
  const records = loadData(filename);

  const operations = records.map((record) => ({
    updateOne: {
      filter: { _id: record._id },
      update: { $setOnInsert: record },
      upsert: true,
    },
  }));

  if (operations.length > 0) {
    const result = await model.bulkWrite(operations);

    console.log(`${model.modelName}: ${result.upsertedCount} records inserted`);
  }
}

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.DATABASE_URL);

    console.log("Connected to Database");

    await seedCollection(Team, "teams.json");
    await seedCollection(Player, "players.json");
    await seedCollection(Stadium, "stadiums.json");
    await seedCollection(Competition, "competitions.json");
    await seedCollection(Match, "matches.json");

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
