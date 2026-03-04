const { getAllRooms } = require('../services/roomService');
const { getAvailableRooms } = require('../services/bookingService');

const getRooms = async (req, res) => {
  try {
    // Use availability logic by default (shows "available" rooms for next week)
    // If you want ALL rooms always, swap to: const rooms = await getAllRooms();
    const { startDate, endDate } = req.query;
    const rooms = await getAvailableRooms(startDate, endDate);
    res.json({ success: true, rooms });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Optional: Keep for explicit available (with custom dates)
const getAvailableRoomsHandler = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const rooms = await getAvailableRooms(startDate, endDate);
    res.json({ success: true, rooms });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message }); // 400 for validation
  }
};

module.exports = { getRooms, getAvailableRoomsHandler };