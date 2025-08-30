// attendanceModel.js
const pool = require("./db");
const dayjs = require("dayjs");

async function addAttendance(userId, type) {
  const now = dayjs().format("YYYY-MM-DD HH:mm:ss");
  await pool.query(
    "INSERT INTO attendance (user_id, type, timestamp) VALUES (?, ?, ?)",
    [userId, type, now]
  );
  return now;
}

async function getTodayRecordByType(userId, type) {
  const today = dayjs().format("YYYY-MM-DD");
  const [rows] = await pool.query(
    `SELECT * FROM attendance 
     WHERE user_id = ? AND type = ? AND DATE(timestamp) = ? 
     ORDER BY timestamp ${type === "in" ? "ASC" : "DESC"} LIMIT 1`,
    [userId, type, today]
  );
  return rows[0];
}

// 필터링 조건 적용한 출퇴근 전체 조회 함수
async function getAllAttendanceRecords(filters) {
  const { startDate, endDate, name, type } = filters || {};

  let sql = `
    SELECT a.id, a.user_id, u.name, a.type, a.timestamp
    FROM attendance a
    JOIN users u ON a.user_id = u.id
  `;

  let conditions = [];
  let params = [];

  if (type) {
    conditions.push("a.type = ?");
    params.push(type);
  }

  if (startDate && endDate) {
    conditions.push("a.timestamp BETWEEN ? AND ?");
    params.push(startDate + " 00:00:00", endDate + " 23:59:59");
  } else if (startDate) {
    conditions.push("a.timestamp >= ?");
    params.push(startDate + " 00:00:00");
  } else if (endDate) {
    conditions.push("a.timestamp <= ?");
    params.push(endDate + " 23:59:59");
  }

  if (name) {
    conditions.push("u.name LIKE ?");
    params.push(`%${name}%`);
  }

  if (conditions.length > 0) {
    sql += " WHERE " + conditions.join(" AND ");
  }

  sql += " ORDER BY a.timestamp DESC";

  const [rows] = await pool.query(sql, params);
  return rows;
}

// 방법1: GROUP BY + MAX/MIN 활용 (가장 단순/빠름)
// (하루에 출근 한 번, 퇴근 한 번만 있다는 전제)
async function getDailyAttendanceRecords(filters) {
  const { startDate, endDate, name } = filters || {};

  let sql = `
    SELECT 
      a.user_id, 
      u.name, 
      DATE(a.timestamp) as date,
      MIN(CASE WHEN a.type = 'in' THEN a.timestamp END) as clockInTime,
      MAX(CASE WHEN a.type = 'out' THEN a.timestamp END) as clockOutTime
    FROM attendance a
    JOIN users u ON a.user_id = u.id
  `;

  let conditions = [];
  let params = [];

  if (startDate && endDate) {
    conditions.push("DATE(a.timestamp) BETWEEN ? AND ?");
    params.push(startDate, endDate);
  } else if (startDate) {
    conditions.push("DATE(a.timestamp) >= ?");
    params.push(startDate);
  } else if (endDate) {
    conditions.push("DATE(a.timestamp) <= ?");
    params.push(endDate);
  }

  if (name) {
    conditions.push("u.name LIKE ?");
    params.push(`%${name}%`);
  }

  if (conditions.length > 0) {
    sql += " WHERE " + conditions.join(" AND ");
  }

  sql += `
    GROUP BY a.user_id, DATE(a.timestamp)
    ORDER BY date DESC, u.name
  `;

  const [rows] = await pool.query(sql, params);
  return rows;
}

async function getDailyAttendanceRecordsForUser(userId, startDate, endDate) {
  const sql = `
    SELECT 
      DATE(a.timestamp) as date,
      MIN(CASE WHEN a.type = 'in' THEN a.timestamp END) as clockInTime,
      MAX(CASE WHEN a.type = 'out' THEN a.timestamp END) as clockOutTime
    FROM attendance a
    WHERE a.user_id = ?
      AND DATE(a.timestamp) BETWEEN ? AND ?
    GROUP BY DATE(a.timestamp)
    ORDER BY date ASC
  `;
  const [rows] = await pool.query(sql, [userId, startDate, endDate]);
  return rows;
}

module.exports = {
  addAttendance,
  getTodayRecordByType,
  getAllAttendanceRecords,
  getDailyAttendanceRecords,
  getDailyAttendanceRecordsForUser,
};
