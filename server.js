// server.js
require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { MongoClient } = require('mongodb');

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static('public')); // serve HTML

const uri = process.env.MONGO_URI;
const client = new MongoClient(uri);
let collection;

async function initDB() {
  try {
    await client.connect();
    const db = client.db('formdata');
    collection = db.collection('submissions');
    console.log('✅ Connected to MongoDB');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err);
  }
}
initDB();

app.post('/submit', async (req, res) => {
  try {
    const formData = req.body;
    const result = await collection.insertOne(formData);
    console.log('📦 New form submission:', formData);
    res.json({ success: true, id: result.insertedId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
