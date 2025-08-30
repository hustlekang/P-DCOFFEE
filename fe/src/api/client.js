import axios from 'axios';

// 공통 axios 인스턴스 생성
const apiClient = axios.create({
  baseURL: '/api', // 백엔드 기본 URL
  // ... 기타 옵션
});

// 요청마다 토큰 자동 포함 인터셉터
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default apiClient;
