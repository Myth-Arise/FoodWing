const express = require('express');
const router = express.Router();

// Register endpoint to create a new user
router.post('/register', async (req, res) => {
  const dbClient = req.app.locals.dbClient;
  const dbName = req.app.locals.dbName;
  const collectionName = req.app.locals.userCollection;
  const { username, email, password, confirmPassword, role } = req.body;
  if (!username || !email || !password || !confirmPassword || !role) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }
  try {
    const db = dbClient.db(dbName);
    const users = db.collection(collectionName);
    const existing = await users.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered.' });
    }
    const result = await users.insertOne({ username, email, password, role });
    res.status(201).json({ message: 'User registered successfully.', userId: result.insertedId });
  } catch (err) {
    res.status(500).json({ error: err.message || err });
  }
});

// Login endpoint to authenticate user
router.post('/login', async (req, res) => {
  const dbClient = req.app.locals.dbClient;
  const dbName = req.app.locals.dbName;
  const collectionName = req.app.locals.userCollection;
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  try {
    const db = dbClient.db(dbName);
    const users = db.collection(collectionName);
    const user = await users.findOne({ email, password });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    // Return the user's role as well
    res.status(200).json({ message: 'Login successful.', role: user.role });
  } catch (err) {
    res.status(500).json({ error: err.message || err });
  }
});

module.exports = router;
