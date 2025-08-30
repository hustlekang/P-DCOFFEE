// attendanceController.js
const attendanceModel = require("../models/attendanceModel");
const dayjs = require("dayjs");
const duration = require("dayjs/plugin/duration");
dayjs.extend(duration);

async function getTodayAttendance(req, res) {
  try {
    const userId = req.user.id;

    const clockIn = await attendanceModel.getTodayRecordByType(userId, "in");
    const clockOut = await attendanceModel.getTodayRecordByType(userId, "out");

    res.json({
      success: true,
      attendance: {
        clockInTime: clockIn
          ? dayjs(clockIn.timestamp).format("YYYY-MM-DD HH:mm:ss")
          : null,
        clockOutTime: clockOut
          ? dayjs(clockOut.timestamp).format("YYYY-MM-DD HH:mm:ss")
          : null,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

async function addAttendanceRecord(req, res) {
  try {
    const userId = req.user.id;
    const { type } = req.body;

    if (type !== "in" && type !== "out") {
      return res
        .status(400)
        .json({ success: false, error: 'type must be "in" or "out"' });
    }

    const timestamp = await attendanceModel.addAttendance(userId, type);
    res.json({
      success: true,
      timestamp: dayjs(timestamp).format("YYYY-MM-DD HH:mm:ss"),
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// 필터링 조건 반영한 출퇴근 기록 조회 API
async function getAllAttendances(req, res) {
  try {
    const { startDate, endDate, name, type } = req.query;

    const records = await attendanceModel.getAllAttendanceRecords({
      startDate,
      endDate,
      name,
      type,
    });

    const formattedRecords = records.map((r) => ({
      id: r.id,
      userId: r.user_id,
      userName: r.name,
      type: r.type,
      timestamp: dayjs(r.timestamp).format("YYYY-MM-DD HH:mm:ss"),
    }));

    res.json({ success: true, data: formattedRecords });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

async function getDailyAttendances(req, res) {
  try {
    const { startDate, endDate, name } = req.query;
    const records = await attendanceModel.getDailyAttendanceRecords({
      startDate,
      endDate,
      name,
    });

    const dayjs = require("dayjs");
    const duration = require("dayjs/plugin/duration");
    dayjs.extend(duration);

    const formattedRecords = records.map((r) => {
      const clockIn = r.clockInTime ? dayjs(r.clockInTime) : null;
      const clockOut = r.clockOutTime ? dayjs(r.clockOutTime) : null;

      let workTime = null;
      if (clockIn && clockOut && clockOut.isAfter(clockIn)) {
        const diffMillis = clockOut.diff(clockIn);
        const dur = dayjs.duration(diffMillis);
        // 근무시간을 "HH:mm:ss" 형식으로 변환
        const hours = Math.floor(dur.asHours()).toString().padStart(2, "0");
        const minutes = dur.minutes().toString().padStart(2, "0");
        const seconds = dur.seconds().toString().padStart(2, "0");
        workTime = `${hours}:${minutes}:${seconds}`;
      }

      return {
        userId: r.user_id,
        userName: r.name,
        date: dayjs(r.date).format("YYYY-MM-DD"),
        clockInTime: clockIn ? clockIn.format("HH:mm:ss") : null,
        clockOutTime: clockOut ? clockOut.format("HH:mm:ss") : null,
        workTime, // 근무시간 추가
      };
    });

    res.json({ success: true, data: formattedRecords });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

async function getMyDailyAttendances(req, res) {
  try {
    const userId = req.user.id;
    const { startDate, endDate } = req.query;

    const records = await attendanceModel.getDailyAttendanceRecordsForUser(
      userId,
      startDate,
      endDate
    );

    const formattedRecords = records.map((r) => {
      const clockIn = r.clockInTime ? dayjs(r.clockInTime) : null;
      const clockOut = r.clockOutTime ? dayjs(r.clockOutTime) : null;

      let workTime = null;
      if (clockIn && clockOut && clockOut.isAfter(clockIn)) {
        const diffMillis = clockOut.diff(clockIn);
        const dur = dayjs.duration(diffMillis);
        const hours = Math.floor(dur.asHours()).toString().padStart(2, "0");
        const minutes = dur.minutes().toString().padStart(2, "0");
        workTime = `${hours}:${minutes}`;
      }

      return {
        date: dayjs(r.date).format("YYYY-MM-DD"),
        clockInTime: clockIn ? clockIn.format("HH:mm:ss") : null,
        clockOutTime: clockOut ? clockOut.format("HH:mm:ss") : null,
        workTime,
      };
    });

    res.json({ success: true, data: formattedRecords });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

module.exports = {
  getTodayAttendance,
  addAttendanceRecord,
  getAllAttendances,
  getDailyAttendances,
  getMyDailyAttendances,
};
