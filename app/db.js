// Stores votes in MongoDB. Without DB_HOST (unit tests) it keeps them in memory.
const memory = [];
let collection;

async function votes() {
  if (!process.env.DB_HOST) return null;
  if (!collection) {
    const { MongoClient } = require('mongodb');
    const { DB_USER, DB_PASSWORD, DB_HOST } = process.env;
    const url = `mongodb://${DB_USER}:${encodeURIComponent(DB_PASSWORD)}@${DB_HOST}:27017/?authSource=admin`;
    const client = new MongoClient(url, { serverSelectionTimeoutMS: 3000 });
    await client.connect();
    collection = client.db('catsdogs').collection('votes');
  }
  return collection;
}

async function addVote(choice, at = new Date()) {
  const c = await votes();
  if (c) await c.insertOne({ choice, at });
  else memory.push({ choice, at });
}

async function countVotes() {
  const c = await votes();
  const count = (choice) =>
    c ? c.countDocuments({ choice }) : memory.filter((v) => v.choice === choice).length;
  return { cats: await count('cats'), dogs: await count('dogs') };
}

async function removeOlderThan(date) {
  const c = await votes();
  if (c) return (await c.deleteMany({ at: { $lt: date } })).deletedCount;
  const before = memory.length;
  memory.splice(0, memory.length, ...memory.filter((v) => v.at >= date));
  return before - memory.length;
}

module.exports = { addVote, countVotes, removeOlderThan };
