import { createRouter, createWebHistory } from 'vue-router';

import LoginView from '@/views/LoginView.vue';
import RegisterView from '@/views/RegisterView.vue';
import AttendanceView from '@/views/AttendanceView.vue';
import AdminAttendanceView from '@/views/AdminAttendanceView.vue';
import CalendarView from '@/views/CalendarView.vue';

const routes = [
  {
    path: '/',
    name: 'Attendance',
    component: AttendanceView,
    meta: { requiresAuth: true },
  },
  {
    path: '/adminattendance',
    name: 'AdminAttendance',
    component: AdminAttendanceView,
    meta: { requiresAuth: true, requiresAdmin: true },
  },
  {
    path: '/calendar',
    name: 'Calendar',
    component: CalendarView,
    meta: { requiresAuth: true }, // 로그인 필요
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
  },
  {
    path: '/register',
    name: 'Register',
    component: RegisterView,
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// 네비게이션 가드
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  const userJson = localStorage.getItem('user'); // user 객체 JSON 문자열

  let user = null;
  if (userJson) {
    try {
      user = JSON.parse(userJson);
    } catch {
      // JSON 파싱 실패 시 user는 null
      user = null;
    }
  }

  // 로그인 상태에서 로그인 페이지 접근 방지
  if (to.name === 'Login' && token) {
    return next({ name: 'Attendance' });
  }

  // 로그인이 필요한 페이지 접근시 인증 검사
  if (to.meta.requiresAuth && !token) {
    return next({ name: 'Login' });
  }

  // 관리자 권한 필요한 페이지 검사
  if (to.meta.requiresAdmin) {
    if (token && user && user.role === 'admin') {
      return next();
    } else {
      alert('관리자 권한이 필요합니다.');
      return next({ name: 'Attendance' });
    }
  }

  next();
});

export default router;
