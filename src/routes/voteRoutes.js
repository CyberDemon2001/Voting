const express = require('express');
const router = express.Router();
const voteController = require('../controllers/voteController');

router.post('/', voteController.submitVote); // Endpoint to submit a vote [cite: 18]

module.exports = router;