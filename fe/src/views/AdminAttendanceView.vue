<template>
  <v-container class="pa-4 mt-12" max-width="1000">
    <!-- 검색 영역 -->
    <v-card outlined elevation="2" class="pa-4">
      <v-row align="center" dense>
        <v-col
          cols="12"
          class="d-flex flex-wrap align-center gap-3 justify-space-between"
          style="align-items: center"
        >
          <div
            class="d-flex flex-wrap gap-3"
            style="flex-grow: 1; min-width: 0; align-items: center"
          >
            <v-text-field
              v-model="filterStartDate"
              label="시작일"
              type="date"
              clearable
              dense
              hide-details
              class="search-field"
              style="min-width: 140px"
            />
            <v-text-field
              v-model="filterEndDate"
              label="종료일"
              type="date"
              clearable
              dense
              hide-details
              class="search-field"
              style="min-width: 140px"
            />
            <v-text-field
              v-model="filterName"
              label="직원명 검색"
              clearable
              dense
              hide-details
              class="search-field"
              style="min-width: 140px"
              @keyup.enter="fetchRecords"
            />
          </div>

          <div
            class="d-flex gap-2 ml-2"
            style="
              min-width: 280px;
              align-items: center;
              justify-content: flex-end;
            "
          >
            <v-btn
              color="primary"
              @click="fetchRecords"
              dense
              small
              elevation="2"
              class="no-wrap-btn"
            >
              <v-icon left small>mdi-magnify</v-icon>
              검색
            </v-btn>
            <v-btn
              color="grey lighten-2 ml-2 mr-2"
              text
              @click="clearFilters"
              dense
              small
              class="no-wrap-btn"
            >
              <v-icon left small color="grey darken-1">mdi-refresh</v-icon>
              초기화
            </v-btn>
            <!-- 엑셀 다운로드 버튼 -->
            <v-btn
              color="success"
              dense
              small
              elevation="2"
              class="no-wrap-btn"
              @click="downloadExcelStyled"
            >
              <v-icon left small>mdi-microsoft-excel</v-icon>
              Excel
            </v-btn>
          </div>
        </v-col>
      </v-row>
    </v-card>

    <!-- 타이틀 -->
    <h2 class="mt-8 mb-4" style="font-weight: 600; font-size: 1.5rem">
      출퇴근 기록
    </h2>

    <!-- 데이터 테이블 -->
    <v-data-table
      :headers="headers"
      :items="records"
      :loading="loading"
      loading-text="불러오는 중..."
      class="elevation-1 mt-6"
      item-key="id"
      dense
    >
      <template #item.clockInTime="{ item }">
        <span>{{ item.clockInTime || '-' }}</span>
      </template>
      <template #item.clockOutTime="{ item }">
        <span>{{ item.clockOutTime || '-' }}</span>
      </template>
      <template #item.workTime="{ item }">
        <span>{{ formatWorkTimeToKorean(item.workTime) }}</span>
      </template>
    </v-data-table>

    <v-alert v-if="error" type="error" class="mt-4" dense outlined>
      {{ error }}
    </v-alert>

    <v-snackbar
      v-model="snackbar.show"
      :timeout="3000"
      color="info"
      location="top center"
    >
      {{ snackbar.message }}
      <template #actions>
        <v-btn text @click="snackbar.show = false" class="white--text"
          >닫기</v-btn
        >
      </template>
    </v-snackbar>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import apiClient from '@/api/client';
import XLSX from 'xlsx-js-style'; // 스타일 지원 포크 [11][12]

const filterStartDate = ref('');
const filterEndDate = ref('');
const filterName = ref('');
const records = ref([]);
const loading = ref(false);
const error = ref('');

const snackbar = ref({
  show: false,
  message: '',
});

const headers = [
  { title: '직원명', value: 'userName' },
  { title: '날짜', value: 'date' },
  { title: '근무시간', value: 'workTime' },
  { title: '출근시간', value: 'clockInTime' },
  { title: '퇴근시간', value: 'clockOutTime' },
];

async function fetchRecords() {
  loading.value = true;
  error.value = '';
  snackbar.value.show = false;

  const params = {};
  if (filterStartDate.value) params.startDate = filterStartDate.value;
  if (filterEndDate.value) params.endDate = filterEndDate.value;
  if (filterName.value) params.name = filterName.value;

  try {
    const res = await apiClient.get('/attendance/daily/all', { params });
    if (res.data.success) {
      records.value = res.data.data;
      snackbar.value.message =
        records.value.length > 0
          ? `검색 완료: ${records.value.length}건 조회됨`
          : '검색 결과가 없습니다.';
      snackbar.value.show = true;
    } else {
      error.value = res.data.error || '데이터를 불러오지 못했습니다.';
      records.value = [];
      snackbar.value.message = '검색 중 오류가 발생했습니다.';
      snackbar.value.show = true;
    }
  } catch (err) {
    error.value = err.message || '서버와 연결 실패';
    records.value = [];
    snackbar.value.message = '서버와 연결에 실패했습니다.';
    snackbar.value.show = true;
  }
  loading.value = false;
}

function clearFilters() {
  filterStartDate.value = '';
  filterEndDate.value = '';
  filterName.value = '';
  fetchRecords();
}

onMounted(() => {
  fetchRecords();
});

// 근무시간 "x시간 y분" 변환
function formatWorkTimeToKorean(timeStr) {
  if (!timeStr) return '-';
  const [hoursStr, minutesStr] = timeStr.split(':');
  const hours = parseInt(hoursStr, 10);
  const minutes = parseInt(minutesStr, 10);
  let result = '';
  if (hours > 0) result += `${hours}시간 `;
  if (minutes > 0) result += `${minutes}분`;
  return result.trim() || '0분';
}

/* =========================
   엑셀 다운로드 (xlsx-js-style)
   ========================= */
// 헤더 스타일 프리셋
const headerFill = {
  type: 'pattern',
  patternType: 'solid',
  fgColor: { rgb: '1976D2' }, // Vuetify primary 유사 블루
};
const headerFont = {
  name: 'Pretendard',
  bold: true,
  color: { rgb: 'FFFFFF' },
  sz: 12,
};
const headerAlign = {
  horizontal: 'center',
  vertical: 'center',
  wrapText: true,
};

// 본문 스타일
const bodyAlign = { horizontal: 'left', vertical: 'center', wrapText: false };
const bodyFont = { sz: 11, color: { rgb: '212121' } };

// 테두리
const thinBorder = {
  top: { style: 'thin', color: { rgb: 'BDBDBD' } },
  bottom: { style: 'thin', color: { rgb: 'BDBDBD' } },
  left: { style: 'thin', color: { rgb: 'BDBDBD' } },
  right: { style: 'thin', color: { rgb: 'BDBDBD' } },
};

function downloadExcelStyled() {
  // 0) 유틸
  const toHHmm = mins => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };
  const toMinutes = hhmm => {
    if (!hhmm) return 0;
    const [h, m] = String(hhmm).split(':');
    return parseInt(h || '0', 10) * 60 + parseInt(m || '0', 10);
  };

  // 1) 상세 시트 데이터
  const detailRows = records.value.map(r => ({
    직원명: r.userName ?? '',
    날짜: r.date ?? '',
    근무시간: formatWorkTimeToKorean(r.workTime ?? ''),
    출근시간: r.clockInTime ?? '',
    퇴근시간: r.clockOutTime ?? '',
  }));

  // 2) 요약 시트 데이터(직원별 총/평균 근무)
  const byUser = new Map();
  for (const r of records.value) {
    const name = r.userName || '미상';
    const mins = toMinutes(r.workTime || '00:00');
    if (!byUser.has(name)) byUser.set(name, { totalMin: 0, days: 0 });
    const agg = byUser.get(name);
    agg.totalMin += mins;
    agg.days += 1;
  }
  const summaryRows = Array.from(byUser.entries()).map(([name, agg]) => {
    const avgMin = agg.days > 0 ? Math.round(agg.totalMin / agg.days) : 0;
    return {
      직원명: name,
      '총 근무시간(시:분)': toHHmm(agg.totalMin),
      '총 근무일수': agg.days,
      '평균 근무시간(시:분)': toHHmm(avgMin),
    };
  });

  // 3) 시트 생성: 헤더(A1) + 데이터(A2~, 헤더 생략)
  const headersDetail = ['직원명', '날짜', '근무시간', '출근시간', '퇴근시간'];
  const wsDetail = XLSX.utils.aoa_to_sheet([headersDetail]);
  XLSX.utils.sheet_add_json(wsDetail, detailRows, {
    origin: 'A2',
    skipHeader: true,
  });

  const headersSummary = [
    '직원명',
    '총 근무시간(HH:mm)',
    '총 근무일수',
    '평균 근무시간(HH:mm)',
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet([headersSummary]);
  XLSX.utils.sheet_add_json(wsSummary, summaryRows, {
    origin: 'A2',
    skipHeader: true,
  });

  // 4) 스타일 프리셋
  const headerFill = {
    type: 'pattern',
    patternType: 'solid',
    fgColor: { rgb: '1976D2' },
  };
  const headerFont = {
    name: 'Pretendard',
    bold: true,
    color: { rgb: 'FFFFFF' },
    sz: 12,
  };
  const headerAlign = {
    horizontal: 'center',
    vertical: 'center',
    wrapText: true,
  };
  const bodyAlign = { horizontal: 'left', vertical: 'center', wrapText: false };
  const bodyFont = { sz: 11, color: { rgb: '212121' } };
  const thinBorder = {
    top: { style: 'thin', color: { rgb: 'BDBDBD' } },
    bottom: { style: 'thin', color: { rgb: 'BDBDBD' } },
    left: { style: 'thin', color: { rgb: 'BDBDBD' } },
    right: { style: 'thin', color: { rgb: 'BDBDBD' } },
  };

  // 5) 공통 스타일 적용기
  const styleSheet = ws => {
    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1:A1');
    const headerRow = 0;
    const startCol = range.s.c;
    const endCol = range.e.c;

    // 헤더 스타일
    for (let c = startCol; c <= endCol; c++) {
      const cellRef = XLSX.utils.encode_cell({ r: headerRow, c });
      if (!ws[cellRef]) continue;
      ws[cellRef].s = {
        fill: headerFill,
        font: headerFont,
        alignment: headerAlign,
        border: thinBorder,
      };
    }
    // 본문 스타일
    for (let r = headerRow + 1; r <= range.e.r; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const cellRef = XLSX.utils.encode_cell({ r, c });
        if (!ws[cellRef]) continue;
        ws[cellRef].s = {
          alignment: bodyAlign,
          border: thinBorder,
          font: bodyFont,
        };
      }
    }
    // 열 너비 / 행 높이 / 오토필터
    const colCount = endCol - startCol + 1;
    ws['!cols'] = Array.from({ length: colCount }, (_, i) => ({
      wch: i === 0 ? 16 : 14,
    }));
    ws['!rows'] = [{ hpt: 22 }]; // 헤더 높이
    ws['!autofilter'] = {
      ref: XLSX.utils.encode_range({
        s: { r: 0, c: startCol },
        e: { r: 0, c: endCol },
      }),
    };
  };

  styleSheet(wsDetail);
  styleSheet(wsSummary);

  // 6) 워크북 생성 + 시트 추가
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsDetail, '출퇴근 기록');
  XLSX.utils.book_append_sheet(wb, wsSummary, '직원별 요약');

  // 7) 저장
  const now = new Date();
  const yyyymmdd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  XLSX.writeFile(wb, `attendance_${yyyymmdd}.xlsx`);
}
</script>

<style scoped>
.search-field .v-input__control {
  min-height: 40px;
}
.no-wrap-btn {
  white-space: nowrap;
}
</style>
