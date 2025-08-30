<template>
  <v-container
    class="d-flex flex-column align-center justify-center"
    style="min-height: 100vh"
  >
    <v-card width="420" class="pa-6">
      <v-card-title class="text-h5">💼 출퇴근 기록</v-card-title>

      <v-card-text>
        <v-row justify="center" class="mb-6" dense>
          <v-col cols="6">
            <v-btn
              :disabled="!!clockInTime || loading"
              large
              block
              color="green lighten-1"
              @click="clockIn"
            >
              출근
            </v-btn>
          </v-col>
          <v-col cols="6">
            <v-btn
              :disabled="!clockInTime || !!clockOutTime || loading"
              large
              block
              color="red lighten-1"
              @click="openConfirmModal"
            >
              퇴근
            </v-btn>
          </v-col>
        </v-row>

        <div class="log-times" style="text-align: center">
          <p v-if="clockInTime" class="info in">
            ⏰ 출근: {{ dayjs(clockInTime).format('YYYY-MM-DD HH:mm:ss') }}
          </p>
          <p v-if="clockOutTime" class="info out">
            🌙 퇴근: {{ dayjs(clockOutTime).format('YYYY-MM-DD HH:mm:ss') }}
          </p>
        </div>

        <v-alert
          v-if="message"
          :type="success ? 'success' : 'error'"
          class="mt-4 preserve-lines"
          dense
          border="left"
          prominent
        >
          {{ message }}
        </v-alert>
      </v-card-text>

      <ConfirmDialog
        :visible="showModal"
        title="퇴근 확인"
        :message="`정말 퇴근하시겠습니까?<br>오늘 근무시간은 ${workHours} 입니다.`"
        @confirm="
          () => {
            handleClockOut();
            closeConfirmModal();
          }
        "
        @cancel="closeConfirmModal"
      />
    </v-card>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import dayjs from 'dayjs';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import { addAttendanceRecord, getTodayAttendance } from '@/api/attendance';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const auth = useAuthStore();

const loading = ref(false);
const message = ref('');
const success = ref(true);
const clockInTime = ref(null);
const clockOutTime = ref(null);
const showModal = ref(false);

// 출근 후 1분 자동 로그아웃 타이머(현재 세션에서 '출근 버튼 클릭' 시에만 시작)
let autoLogoutTimerId = null;

// 모달 표시 중 근무시간 실시간 갱신용 nowRef + 타이머
const nowRef = ref(dayjs());
let nowTick = null;

function startNowTicker(intervalMs = 15000) {
  stopNowTicker();
  nowRef.value = dayjs();
  nowTick = setInterval(() => {
    nowRef.value = dayjs();
  }, intervalMs);
}
function stopNowTicker() {
  if (nowTick) {
    clearInterval(nowTick);
    nowTick = null;
  }
}

// 자동 로그아웃 타이머 제어
function startAutoLogoutTimer(ms = 60_000) {
  clearAutoLogoutTimer();
  autoLogoutTimerId = setTimeout(async () => {
    await safeLogout(
      '출근 기록이 입력되었습니다!\n1분 후 자동 로그아웃되어 보안을 강화했습니다.'
    );
  }, ms);
}
function clearAutoLogoutTimer() {
  if (autoLogoutTimerId) {
    clearTimeout(autoLogoutTimerId);
    autoLogoutTimerId = null;
  }
}

// 표준 로그아웃(상단 AppBar와 동일 스토어/라우팅 사용)
async function safeLogout(msg = '로그아웃되었습니다.') {
  try {
    await auth.logout();
  } finally {
    message.value = msg;
    success.value = true;
    router.push('/login');
  }
}

// 근무시간(모달 내 실시간 반영: clockInTime + nowRef 반응)
const workHours = computed(() => {
  if (!clockInTime.value) return '0시간 0분';
  const start = dayjs(clockInTime.value);
  const now = dayjs(nowRef.value);
  const diffMinutes = now.diff(start, 'minute');
  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;
  return `${hours}시간 ${minutes}분`;
});

async function fetchToday() {
  try {
    const res = await getTodayAttendance();
    if (res.data.success && res.data.attendance) {
      clockInTime.value = res.data.attendance.clockInTime || null;
      clockOutTime.value = res.data.attendance.clockOutTime || null;

      // 로그인 직후 가만히 있어도 로그아웃되는 문제 방지:
      // 과거 출근 상태를 불러와도 이 세션에서는 자동 로그아웃 타이머를 시작하지 않음.
      clearAutoLogoutTimer();
    }
  } catch {
    message.value = '오늘 기록 불러오기에 실패했습니다.';
    success.value = false;
  }
}

async function clockIn() {
  loading.value = true;
  message.value = '';
  try {
    const res = await addAttendanceRecord({ type: 'in' });
    if (res.data.success && res.data.timestamp) {
      clockInTime.value = res.data.timestamp;
      success.value = true;
      // 두 줄 메시지
      message.value =
        '출근 기록이 입력되었습니다!\n1분 후 자동 로그아웃됩니다.';
      // 현재 세션에서 '출근 버튼'을 누른 경우에만 1분 타이머 시작
      startAutoLogoutTimer(60_000);
    } else {
      success.value = false;
      message.value = res.data.error || '출근 실패';
      clearAutoLogoutTimer();
    }
  } catch {
    success.value = false;
    message.value = '서버 오류';
    clearAutoLogoutTimer();
  }
  loading.value = false;
}

function openConfirmModal() {
  showModal.value = true;
  // 모달 열릴 때 근무시간 갱신 시작 → 새로고침 없이도 증가
  startNowTicker(15000); // 15초마다 nowRef 갱신
}

function closeConfirmModal() {
  showModal.value = false;
  stopNowTicker();
}

async function handleClockOut() {
  loading.value = true;
  message.value = '';
  try {
    const res = await addAttendanceRecord({ type: 'out' });
    if (res.data.success && res.data.timestamp) {
      clockOutTime.value = res.data.timestamp;
      success.value = true;
      message.value = '퇴근 기록이 입력되었습니다!';
      // 퇴근 시 자동 로그아웃 타이머 해제
      clearAutoLogoutTimer();
    } else {
      success.value = false;
      message.value = res.data.error || '퇴근 실패';
    }
  } catch {
    success.value = false;
    message.value = '서버 오류';
  }
  loading.value = false;
}

onMounted(() => {
  fetchToday();
});
onBeforeUnmount(() => {
  clearAutoLogoutTimer();
  stopNowTicker();
});
</script>

<style scoped>
.info {
  font-size: 1.1rem;
  margin-bottom: 0.5rem;
}
.in {
  color: #42b983;
}
.out {
  color: #e94e77;
}
/* \n 줄바꿈을 실제 줄바꿈으로 렌더링 */
.preserve-lines {
  white-space: pre-line;
}
</style>
