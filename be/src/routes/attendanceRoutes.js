// routes/attendance.js
const express = require("express");
const router = express.Router();
const attendanceController = require("../controllers/attendanceController");
const authenticateToken = require("../middleware/authenticateToken");
const checkAdmin = require("../middleware/checkAdmin");

router.get(
  "/today",
  authenticateToken,
  attendanceController.getTodayAttendance
);
router.post("/", authenticateToken, attendanceController.addAttendanceRecord);
router.get(
  "/all",
  authenticateToken,
  checkAdmin,
  attendanceController.getAllAttendances
);

// 1) 개인용 달력: 본인 날짜별 요약
//    - 프론트 달력에서 호출하는 엔드포인트
//    - 인증 필수, 관리자 권한 불필요
router.get(
  "/daily",
  authenticateToken,
  attendanceController.getMyDailyAttendances
);

// 2) 관리자용 날짜별 요약: 직원명/기간 필터 포함 전체 조회
//    - 관리자 테이블/리포트에서 사용할 엔드포인트
//    - 인증 + 관리자 권한 필요
router.get(
  "/daily/all",
  authenticateToken,
  checkAdmin,
  attendanceController.getDailyAttendances
);

module.exports = router;
