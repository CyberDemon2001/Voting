const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

router.post('/', userController.createUser); // Endpoint to create a user [cite: 16]
router.get('/:id', userController.getUser); // Endpoint to retrieve a user [cite: 16]

module.exports = router;