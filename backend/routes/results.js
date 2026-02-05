const express = require('express');
const { listResults } = require('../controllers/resultsController');

const router = express.Router();

router.get('/', listResults);

module.exports = router;
