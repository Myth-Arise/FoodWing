const express = require('express');
const { MongoClient } = require('mongodb');

const app = express();
const PORT = 3000;

const uri = "mongodb+srv://singampallilaxminarasimha10:lucky%401008@cluster1.m9ccofl.mongodb.net/admin?appName=Cluster1&retryWrites=true&loadBalanced=false&replicaSet=atlas-fjp3r7-shard-0&readPreference=primary&srvServiceName=mongodb&connectTimeoutMS=10000&w=majority&authSource=admin&authMechanism=SCRAM-SHA-1";
const dbName = "food_donation";
const collectionName = "users";

let dbClient;

async function connectToMongoDB() {
  dbClient = new MongoClient(uri);
  try {
    await dbClient.connect();
    console.log("Connected successfully to MongoDB!");
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err);
  }
}

app.get('/', (req, res) => {
  res.send('Express server is running!');
});

app.get('/test-db', async (req, res) => {
  try {
    const db = dbClient.db(dbName);
    const collections = await db.listCollections({ name: collectionName }).toArray();
    if (collections.length > 0) {
      res.send(`Collection "${collectionName}" exists in database "${dbName}".`);
    } else {
      res.send(`Collection "${collectionName}" does NOT exist in database "${dbName}".`);
    }
  } catch (err) {
    res.status(500).send('Database connection error: ' + err.message);
  }
});

app.listen(PORT, async () => {
  await connectToMongoDB();
  console.log(`Server is running on http://localhost:${PORT}`);
});
