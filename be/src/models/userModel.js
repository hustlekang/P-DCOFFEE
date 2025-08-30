const pool = require('./db');

async function createUser({ name, email, password, role = 'staff' }) {
  const sql = 'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)';
  await pool.query(sql, [name, email, password, role]);
}

async function getUserByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  }
module.exports = { createUser,getUserByEmail };
