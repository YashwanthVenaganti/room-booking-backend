const express = require('express');
const { getRooms, getAvailableRoomsHandler } = require('../controllers/roomController');
const router = express.Router();

router.get('/', getRooms); // Now defaults to available
router.get('/available', getAvailableRoomsHandler); // For explicit dates

module.exports = router;