// Import required modules
const express = require('express'); // Express framework
const { MongoClient } = require('mongodb'); // MongoDB client
const dotenv = require('dotenv'); // For loading environment variables
const cors = require('cors'); // Import CORS middleware

dotenv.config(); // Load .env file

const app = express(); // Create Express app
const PORT = 3000; // Server port

// Enable CORS for all origins
app.use(cors());

// Get MongoDB URI from environment variables
const uri = "mongodb+srv://singampallilaxminarasimha10:lucky%401008@cluster1.m9ccofl.mongodb.net/admin?appName=Cluster1&retryWrites=true&loadBalanced=false&replicaSet=atlas-fjp3r7-shard-0&readPreference=primary&srvServiceName=mongodb&connectTimeoutMS=10000&w=majority&authSource=admin&authMechanism=SCRAM-SHA-1";
// Database and collection names
const dbName = "food_donation";
const collectionName = "users";

// Middleware to parse JSON bodies
app.use(express.json());

const userRoutes = require('./userRoutes');
const donateRoutes = require('./donateRoutes');



// MongoDB client instance
let dbClient: any;


// Function to connect to MongoDB
async function connectToMongoDB() {
  dbClient = new MongoClient(uri);
  try {
    await dbClient.connect();
    console.log("Connected successfully to MongoDB!");
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err);
  }
}



// Root endpoint to check if server is running
app.get('/', (req: any, res: any) => {
    res.send('Express server is running!');
});

// Use Routers
app.use(userRoutes);
app.use(donateRoutes);

// Start the Express server and connect to MongoDB
app.listen(PORT, async () => {
  await connectToMongoDB();
  // Set app locals for use in routers
  app.locals.dbClient = dbClient;
  app.locals.dbName = dbName;
  app.locals.userCollection = collectionName;
  app.locals.donationCollection = 'donations';
  console.log(`Server is running on http://localhost:${PORT}`);
});
