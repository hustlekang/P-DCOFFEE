<template>
  <v-container class="mt-8" :max-width="1000">
    <v-sheet>
      <v-calendar
        ref="calendar"
        v-model="value"
        type="month"
        :events="events"
        event-color="color"
        event-text-color="white"
      />
    </v-sheet>
  </v-container>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import dayjs from 'dayjs';
import apiClient from '@/api/client';

// 월 보기 고정: 선택 값도 dayjs로만 관리
// Vuetify v-model은 Date 인스턴스를 요구하지만, 모든 계산/생성은 dayjs로 수행
const value = ref([dayjs().toDate()]);

// 캘린더 ref
const calendar = ref(null);

// 이벤트 목록
const events = ref([]);

// 유틸: "HH:mm:ss" 또는 "HH:mm" -> "HH:mm"으로 포맷
function toHHmm(timeStr) {
  if (!timeStr) return '-';
  const parsed = dayjs(timeStr, ['HH:mm:ss', 'HH:mm'], true);
  // timeStr이 "HH:mm:ss"처럼 들어올 가능성이 높으므로 날짜 없이 시간만 파싱 처리
  // 위 방식으로 안 되면 아래처럼 수동 파싱
  if (parsed.isValid()) return parsed.format('HH:mm');

  const parts = timeStr.split(':');
  if (parts.length >= 2) {
    const h = parts[0].padStart(2, '0');
    const m = parts[1].padStart(2, '0');
    return `${h}:${m}`;
  }
  return timeStr;
}

// 유틸: 근무시간 "x시간 y분" 변환 (입력: "HH:mm" 또는 "HH:mm:ss")
function formatWorkTimeToKorean(timeStr) {
  if (!timeStr) return '-';
  const parts = timeStr.split(':');
  const hours = parseInt(parts[0] || '0', 10);
  const minutes = parseInt(parts[1] || '0', 10);
  let result = '';
  if (hours > 0) result += `${hours}시간 `;
  if (minutes > 0) result += `${minutes}분`;
  return result.trim() || '0분';
}

// 월 범위 계산(dayjs만 사용)
function getMonthRange(baseDayjs) {
  const start = baseDayjs.startOf('month').startOf('day');
  const end = baseDayjs.endOf('month').endOf('day');
  return { start, end };
}

// "YYYY-MM-DD" + "HH:mm:ss|HH:mm" -> dayjs
function toDayjs(dateStr, timeStr) {
  // timeStr이 HH:mm:ss 또는 HH:mm일 수 있음
  const normalized = toHHmm(timeStr); // HH:mm으로 정규화
  return dayjs(`${dateStr} ${normalized}`, 'YYYY-MM-DD HH:mm');
}

// 응답 -> 3종 이벤트(출근/퇴근/근무) 생성
function buildEventsFromDailyRecords(dailyRecords) {
  const list = [];

  for (const rec of dailyRecords) {
    const dateStr = rec.date; // 'YYYY-MM-DD'
    const hasIn = !!rec.clockInTime;
    const hasOut = !!rec.clockOutTime;

    const inHHmm = toHHmm(rec.clockInTime);
    const outHHmm = toHHmm(rec.clockOutTime);

    // 1) 출근 이벤트: 15분 포인트 마커, 타이틀 HH:mm
    if (hasIn) {
      const startJ = toDayjs(dateStr, rec.clockInTime);
      const endJ = startJ.add(15, 'minute');
      list.push({
        title: `출근 ${inHHmm}`,
        start: startJ.toDate(),
        end: endJ.toDate(),
        color: 'blue',
        allDay: false,
      });
    }

    // 2) 퇴근 이벤트: 15분 포인트 마커, 타이틀 HH:mm
    if (hasOut) {
      const startJ = toDayjs(dateStr, rec.clockOutTime);
      const endJ = startJ.add(15, 'minute');
      list.push({
        title: `퇴근 ${outHHmm}`,
        start: startJ.toDate(),
        end: endJ.toDate(),
        color: 'red',
        allDay: false,
      });
    }

    // 3) 근무 이벤트
    if (hasIn && hasOut) {
      // 바 형태: 출근~퇴근 구간
      const startJ = toDayjs(dateStr, rec.clockInTime);
      const endJ = toDayjs(dateStr, rec.clockOutTime);
      list.push({
        title: `근무 ${formatWorkTimeToKorean(rec.workTime)}`,
        start: startJ.toDate(),
        end: endJ.toDate(),
        color: 'blue', // 요청에 맞춰 파란색 유지
        allDay: false,
      });
    } else {
      // 요약: all-day 배지
      const startJ = dayjs(dateStr).startOf('day');
      const endJ = dayjs(dateStr).endOf('day');
      list.push({
        title: `근무 ${formatWorkTimeToKorean(rec.workTime)}`,
        start: startJ.toDate(),
        end: endJ.toDate(),
        color: 'blue', // 요청에 맞춰 파란색 유지
        allDay: true,
      });
    }
  }

  return list;
}

// 해당 월 출퇴근 데이터 조회
async function fetchMonthlyAttendance(baseDayjs) {
  const { start, end } = getMonthRange(baseDayjs);
  const startDate = start.format('YYYY-MM-DD');
  const endDate = end.format('YYYY-MM-DD');

  try {
    const res = await apiClient.get('/attendance/daily', {
      params: { startDate, endDate },
    });

    if (res.data?.success) {
      events.value = buildEventsFromDailyRecords(res.data.data || []);
    } else {
      events.value = [];
    }
  } catch {
    events.value = [];
  }
}

// 초기 로드: 오늘 기준 월
onMounted(() => {
  fetchMonthlyAttendance(dayjs());
});

// 선택 값 변경 시: 선택된 첫 번째 값을 dayjs로 변환하여 해당 월 재조회
watch(value, () => {
  const first = value.value?.[0];
  // v-model이 Date를 요구하므로, 여기서만 dayjs 변환
  const base = dayjs(first ?? dayjs().toDate());
  fetchMonthlyAttendance(base);
});
</script>
