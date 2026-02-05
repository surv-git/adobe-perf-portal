const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const resultsRouter = require('./routes/results');

const { MONGO_URI = 'mongodb://127.0.0.1:27017/adobe_perf_portal' } = process.env;

const app = express();

// Middleware
app.use(express.json()); // Parses incoming JSON
app.use(cors());
app.use('/api/results', resultsRouter);

// Connect to MongoDB
mongoose.connect(MONGO_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch(err => console.error("Could not connect:", err));

// Basic Route
app.get('/', (req, res) => {
  res.send('API is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));