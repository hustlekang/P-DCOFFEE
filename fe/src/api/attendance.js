import apiClient from './client';

export async function getTodayAttendance() {
  return apiClient.get('/attendance/today');
}

export async function addAttendanceRecord(data) {
  return apiClient.post('/attendance', data);
}
