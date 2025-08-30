<!-- <template>
  <div class="login-container">
    <h2>로그인</h2>
    <form @submit.prevent="onLogin">
      <input
        type="email"
        v-model="email"
        placeholder="이메일"
        required
        autocomplete="username"
      />
      <input
        type="password"
        v-model="password"
        placeholder="비밀번호"
        required
        autocomplete="current-password"
      />
      <button type="submit">로그인</button>
    </form>

    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import { loginUser } from '@/api/user';

const email = ref('');
const password = ref('');
const errorMessage = ref('');
const auth = useAuthStore();
const router = useRouter();

async function onLogin() {
  errorMessage.value = '';

  try {
    const res = await loginUser({
      email: email.value,
      password: password.value,
    });
    if (res.data.success) {
      auth.login({ token: res.data.token, user: res.data.user });
      router.push('/');
    } else {
      errorMessage.value = res.data.error || '로그인 실패';
    }
  } catch (error) {
    errorMessage.value = error.response?.data?.error || '서버 오류';
  }
}
</script>

<style scoped>
.login-container {
  max-width: 320px;
  margin: 5rem auto;
  padding: 2rem;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  background-color: #fff;
  text-align: center;
}

.login-container h2 {
  margin-bottom: 1.5rem;
}

.login-container input {
  width: 100%;
  padding: 0.6rem 0.8rem;
  margin-bottom: 1rem;
  font-size: 1rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-sizing: border-box;
}

.login-container button {
  width: 100%;
  padding: 0.7rem 0;
  font-size: 1.1rem;
  background-color: #42b983;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.login-container button:hover {
  background-color: #369a6e;
}

.error {
  margin-top: 1rem;
  color: red;
  font-weight: bold;
}
</style> -->

<template>
  <v-container
    class="d-flex flex-column align-center justify-center"
    style="height: 100vh"
  >
    <v-card width="400" class="pa-6">
      <v-card-title class="text-h5">로그인</v-card-title>
      <v-card-text>
        <v-form @submit.prevent="onLogin">
          <v-text-field
            v-model="email"
            label="이메일"
            type="email"
            required
            autocomplete="username"
          />
          <v-text-field
            v-model="password"
            label="비밀번호"
            type="password"
            required
            autocomplete="current-password"
          />
          <v-btn block color="primary" type="submit" class="mt-4">로그인</v-btn>
        </v-form>
        <v-alert v-if="errorMessage" type="error" class="mt-4" dense outlined>{{
          errorMessage
        }}</v-alert>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script setup>
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import { loginUser } from '@/api/user';

const email = ref('');
const password = ref('');
const errorMessage = ref('');
const auth = useAuthStore();
const router = useRouter();

async function onLogin() {
  errorMessage.value = '';
  try {
    const res = await loginUser({
      email: email.value,
      password: password.value,
    });
    if (res.data.success) {
      auth.login({ token: res.data.token, user: res.data.user });

      // role이 'admin'인지 체크
      if (res.data.user.role === 'admin') {
        router.push('/adminattendance'); // 관리자 전용 출근이력 화면 경로
      } else {
        router.push('/'); // 일반 사용자 기본 경로
      }
    } else {
      errorMessage.value = res.data.error || '로그인 실패';
    }
  } catch (error) {
    errorMessage.value = error.response?.data?.error || '서버 오류';
  }
}
</script>

<style scoped>
/* Vuetify 컴포넌트 사용으로 별도 스타일 불필요 */
</style>
