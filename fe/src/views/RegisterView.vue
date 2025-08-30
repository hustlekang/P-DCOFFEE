<!-- <template>
  <div class="register-container">
    <h2>회원가입</h2>
    <form @submit.prevent="onRegister">
      <div class="field">
        <input
          type="text"
          v-model="name"
          placeholder="이름"
          required
          autocomplete="name"
        />
      </div>
      <div class="field">
        <input
          type="email"
          v-model="email"
          placeholder="이메일"
          required
          autocomplete="email"
        />
      </div>
      <div class="field">
        <input
          type="password"
          v-model="password"
          placeholder="비밀번호"
          required
          autocomplete="new-password"
        />
      </div>
      <div class="field">
        <input
          type="password"
          v-model="passwordConfirm"
          placeholder="비밀번호 확인"
          required
          autocomplete="new-password"
        />
      </div>
      <button type="submit">가입하기</button>

      <p v-if="errMsg" class="error">{{ errMsg }}</p>
      <p v-if="successMsg" class="success">{{ successMsg }}</p>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { registerUser } from '@/api/user';

const name = ref('');
const email = ref('');
const password = ref('');
const passwordConfirm = ref('');
const errMsg = ref('');
const successMsg = ref('');

async function onRegister() {
  errMsg.value = '';
  successMsg.value = '';

  if (password.value !== passwordConfirm.value) {
    errMsg.value = '비밀번호가 일치하지 않습니다.';
    return;
  }

  try {
    const res = await registerUser({
      name: name.value,
      email: email.value,
      password: password.value,
    });

    if (res.data.success) {
      successMsg.value = '가입이 완료되었습니다!';
      name.value = '';
      email.value = '';
      password.value = '';
      passwordConfirm.value = '';
    } else {
      errMsg.value = res.data.error || '회원가입 실패';
    }
  } catch (error) {
    errMsg.value = error.response?.data?.error || '서버 오류가 발생했습니다.';
  }
}
</script>

<style scoped>
.register-container {
  max-width: 340px;
  margin: 5rem auto;
  padding: 2.2rem 2.5rem 1.5rem 2.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.07);
  border-radius: 14px;
  background: #fff;
  text-align: center;
}

h2 {
  margin-bottom: 2rem;
  font-size: 1.5rem;
  font-weight: 700;
}

.field {
  margin-bottom: 1.3rem;
}

input {
  width: 100%;
  padding: 0.8rem 0.9rem;
  font-size: 1.08rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-sizing: border-box;
  outline: none;
  transition: border 0.2s;
}

input:focus {
  border-color: #42b983;
}

button {
  width: 100%;
  padding: 0.85rem 0;
  font-size: 1.14rem;
  font-weight: 600;
  background-color: #42b983;
  color: #fff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  margin-top: 0.5rem;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  transition: background 0.18s;
}

button:hover,
button:active {
  background-color: #369a6e;
}

.error {
  margin-top: 1.2rem;
  color: #e94e77;
  font-weight: bold;
  font-size: 1.01rem;
}

.success {
  margin-top: 1.2rem;
  color: #42b983;
  font-weight: bold;
  font-size: 1.01rem;
}
</style> -->

<template>
  <v-container
    class="d-flex flex-column align-center justify-center"
    style="min-height: 100vh"
  >
    <v-card width="400" class="pa-6">
      <v-card-title class="text-h5">회원가입</v-card-title>
      <v-card-text>
        <v-form @submit.prevent="onRegister">
          <v-text-field
            v-model="name"
            label="이름"
            required
            autocomplete="name"
          />
          <v-text-field
            v-model="email"
            label="이메일"
            type="email"
            required
            autocomplete="email"
          />
          <v-text-field
            v-model="password"
            label="비밀번호"
            type="password"
            required
            autocomplete="new-password"
          />
          <v-text-field
            v-model="passwordConfirm"
            label="비밀번호 확인"
            type="password"
            required
            autocomplete="new-password"
          />
          <v-btn block color="primary" type="submit" class="mt-4"
            >가입하기</v-btn
          >
        </v-form>
        <v-alert v-if="errMsg" type="error" class="mt-4" dense outlined>{{
          errMsg
        }}</v-alert>
        <v-alert v-if="successMsg" type="success" class="mt-4" dense outlined>{{
          successMsg
        }}</v-alert>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script setup>
import { ref } from 'vue';
import { registerUser } from '@/api/user';

const name = ref('');
const email = ref('');
const password = ref('');
const passwordConfirm = ref('');
const errMsg = ref('');
const successMsg = ref('');

async function onRegister() {
  errMsg.value = '';
  successMsg.value = '';

  if (password.value !== passwordConfirm.value) {
    errMsg.value = '비밀번호가 일치하지 않습니다.';
    return;
  }

  try {
    const res = await registerUser({
      name: name.value,
      email: email.value,
      password: password.value,
    });

    if (res.data.success) {
      successMsg.value = '가입이 완료되었습니다!';
      name.value = '';
      email.value = '';
      password.value = '';
      passwordConfirm.value = '';
    } else {
      errMsg.value = res.data.error || '회원가입 실패';
    }
  } catch (error) {
    errMsg.value = error.response?.data?.error || '서버 오류가 발생했습니다.';
  }
}
</script>

<style scoped>
/* Vuetify 기본 스타일 사용으로 별도 CSS 불필요 */
</style>
