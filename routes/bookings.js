const express = require('express');
const { bookRoom, getMyBookings } = require('../controllers/bookingController');
const authenticateToken = require('../middleware/auth');
const router = express.Router();

router.use(authenticateToken); // All bookings routes protected

router.post('/', bookRoom);
router.get('/my-bookings', getMyBookings);

module.exports = router;