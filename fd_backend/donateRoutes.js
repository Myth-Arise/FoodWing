const express = require('express');
const router = express.Router();
const multer = require('multer');
const storage = require('./cloudinaryStorage');
const upload = multer({ storage });

// POST /donate - create a new donation (with file upload)
router.post('/donate', upload.array('photos', 5), async (req, res) => {
  const dbClient = req.app.locals.dbClient;
  const dbName = req.app.locals.dbName;
  const collectionName = req.app.locals.donationCollection;

  // Access fields from req.body directly
  const {
    title,
    description,
    food_type,
    veg_nonveg,
    quantity,
    quantity_unit,
    best_before,
    pickup_ready_from,
    pickup_ready_until,
    address,
    status
  } = req.body;

  // Parse location if sent as JSON string
  let location = req.body.location;
  if (typeof location === 'string') {
    try {
      location = JSON.parse(location);
    } catch {
      return res.status(400).json({ error: 'Invalid location format.' });
    }
  }

  // Basic validation
  if (!title || !food_type || !veg_nonveg || !quantity || !quantity_unit || !pickup_ready_from || !pickup_ready_until || !location || !address || !status) {
    return res.status(400).json({ error: 'Missing required fields.' });
  }

  const donation = {
    title,
    description: description || '',
    food_type,
    veg_nonveg,
    quantity,
    quantity_unit,
    best_before: best_before || null,
    pickup_ready_from,
    pickup_ready_until,
    location,
    address,
    photos: req.files ? req.files.map(file => file.path) : [],
    status,
    created_at: new Date(),
    updated_at: new Date()
  };

  try {
    const db = dbClient.db(dbName);
    const donations = db.collection(collectionName);
    const result = await donations.insertOne(donation);
    res.status(201).json({ message: 'Donation created successfully.', donationId: result.insertedId });
  } catch (err) {
    res.status(500).json({ error: err.message || err });
  }
});

// GET /donate - get all donations
router.get('/donate', async (req, res) => {
  const dbClient = req.app.locals.dbClient;
  const dbName = req.app.locals.dbName;
  const collectionName = req.app.locals.donationCollection;
  try {
    const db = dbClient.db(dbName);
    const donations = await db.collection(collectionName).find({}).sort({ created_at: -1 }).toArray();
    res.json(donations);
  } catch (err) {
    res.status(500).json({ error: err.message || err });
  }
});

module.exports = router;
