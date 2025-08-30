<template>
  <v-app-bar color="primary" dark app height="48" dense elevated>
    <v-toolbar-title class="mr-8" style="font-weight: 600; font-size: 1.15rem">
      <RouterLink to="/" class="white--text text-decoration-none">
        P&D COFFEE
      </RouterLink>
    </v-toolbar-title>

    <!-- 관리자만 보이는 Admin 링크 -->
    <v-btn
      v-if="auth.isLoggedIn() && auth.user?.role === 'admin'"
      text
      class="white--text"
      to="/adminattendance"
      style="font-weight: 500; font-size: 0.95rem"
      dense
    >
      Admin
    </v-btn>

    <!-- 새로 추가: 캘린더 뷰 링크, 로그인한 모든 사용자에게 노출 -->
    <v-btn
      v-if="auth.isLoggedIn()"
      text
      class="white--text"
      to="/calendar"
      style="font-weight: 500; font-size: 0.95rem"
      dense
    >
      출퇴근 캘린더
    </v-btn>

    <v-spacer></v-spacer>

    <div
      v-if="auth.isLoggedIn()"
      class="d-flex align-center"
      style="font-size: 0.95rem; font-weight: 500"
    >
      <span class="mr-3 white--text">안녕하세요, {{ auth.user?.name }}님</span>
      <v-btn
        outlined
        color="white"
        @click="onLogout"
        dense
        style="min-width: 75px; font-size: 0.9rem"
      >
        로그아웃
      </v-btn>
    </div>

    <div v-else class="d-flex gap-3" style="font-size: 0.95rem">
      <v-btn text class="white--text" to="/login" dense style="min-width: 60px">
        로그인
      </v-btn>
      <v-btn
        text
        class="white--text"
        to="/register"
        dense
        style="min-width: 75px"
      >
        회원가입
      </v-btn>
    </div>
  </v-app-bar>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth';
import { useRouter, RouterLink } from 'vue-router';

const auth = useAuthStore();
const router = useRouter();

function onLogout() {
  auth.logout();
  router.push('/login');
}
</script>

<style scoped>
.text-decoration-none {
  text-decoration: none;
}
</style>
