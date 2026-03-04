const { checkAvailability, createBooking, getUserBookings } = require('../services/bookingService');

const bookRoom = async (req, res) => {
  try {
    const { roomId, startDate, endDate } = req.body;
    const userId = req.user.id; // From JWT middleware

    if (!roomId || !startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'Room ID and dates required' });
    }

    const available = await checkAvailability(roomId, startDate, endDate);
    if (!available) {
      return res.status(400).json({ success: false, message: 'Room not available' });
    }

    const bookingId = await createBooking(userId, roomId, startDate, endDate);
    res.status(201).json({ success: true, message: 'Booking confirmed', bookingId });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const getMyBookings = async (req, res) => {
  try {
    const userId = req.user.id;
    const bookings = await getUserBookings(userId);
    res.json({ success: true, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { bookRoom, getMyBookings };