import { createApp } from 'vue';
import { createPinia } from 'pinia';

import App from './App.vue';
import router from './router';

// Vuetify 관련 import
import { createVuetify } from 'vuetify';
import 'vuetify/styles'; // Vuetify 기본 스타일
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';
import { ko, en } from 'vuetify/locale';
// 1) labs에서 VCalendar 불러오기
import { VCalendar } from 'vuetify/labs/VCalendar';
import '@mdi/font/css/materialdesignicons.css'; // 아이콘 폰트

// Vuetify 인스턴스 생성 (필요시 옵션 추가 가능)
const vuetify = createVuetify({
  locale: {
    locale: 'ko', // 또는 current: 'ko' (Vuetify 버전에 따라 키명이 다를 수 있음)
    messages: { ko, en },
  },
  components: {
    ...components,
    ...directives,
    // 2) labs 컴포넌트 등록
    VCalendar,
  },
});

const app = createApp(App);

app.use(createPinia());
app.use(router);
app.use(vuetify); // Vuetify 플러그인 등록

app.mount('#app');
