const db = require('../config/database');

const getAllRooms = async () => {
  const [rows] = await db.execute('SELECT * FROM rooms');
  return rows;
};

module.exports = { getAllRooms };