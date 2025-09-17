const express = require('express');
const router = express.Router();
const pollController = require('../controllers/pollController');

router.post('/', pollController.createPoll); // Endpoint to create a poll [cite: 17]
router.get('/:id', pollController.getPoll); // Endpoint to retrieve a poll [cite: 17]

module.exports = router;