const db = require('../config/database');

const checkAvailability = async (roomId, startDate, endDate) => {
    const [rows] = await db.execute(
        `SELECT id FROM bookings 
         WHERE room_id = ? 
         AND start_date < ? 
         AND end_date > ?`,
        [roomId, endDate, startDate]
    );
    return rows.length === 0;
};

const createBooking = async (userId, roomId, startDate, endDate) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // 1. Basic validation
        const today = new Date().toISOString().split('T')[0];
        if (new Date(startDate) < new Date(today)) {
            throw new Error('Start date must be today or in the future');
        }
        if (new Date(startDate) >= new Date(endDate)) {
            throw new Error('End date must be after start date');
        }

        // 2. Check availability (inside transaction)
        const available = await checkAvailability(roomId, startDate, endDate);
        if (!available) {
            throw new Error('Room not available for the selected dates');
        }

        // 3. Create booking
        const [result] = await connection.execute(
            'INSERT INTO bookings (user_id, room_id, start_date, end_date) VALUES (?, ?, ?, ?)',
            [userId, roomId, startDate, endDate]
        );

        await connection.commit();
        return result.insertId;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const getUserBookings = async (userId) => {
    const [rows] = await db.execute(
        `SELECT b.id, b.start_date, b.end_date, b.created_at,
                r.name AS room_name, r.price_per_night
         FROM bookings b
         JOIN rooms r ON b.room_id = r.id
         WHERE b.user_id = ?
         ORDER BY b.start_date DESC`,
        [userId]
    );
    return rows;
};

const getAvailableRooms = async (startDate, endDate) => {
    if (!startDate || !endDate) {
        const today = new Date();
        startDate = today.toISOString().split('T')[0];
        const future = new Date(today);
        future.setDate(today.getDate() + 7);
        endDate = future.toISOString().split('T')[0];
    }

    if (new Date(startDate) >= new Date(endDate)) {
        throw new Error('Invalid date range: end date must be after start date');
    }

    const [rows] = await db.execute(
        `SELECT r.*
         FROM rooms r
         WHERE NOT EXISTS (
             SELECT 1 FROM bookings b
             WHERE b.room_id = r.id
             AND b.start_date < ?
             AND b.end_date > ?
         )`,
        [endDate, startDate]
    );

    return rows;
};

module.exports = {
    checkAvailability,
    createBooking,
    getUserBookings,
    getAvailableRooms
};