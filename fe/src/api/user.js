// 사용자 관련 API 함수 (회원가입, 로그인 등)
import apiClient from './client';

export const API_PATHS = {
  REGISTER: '/users/register',
  LOGIN: '/users/login',
};

export async function registerUser(data) {
  return apiClient.post(API_PATHS.REGISTER, data);
}

export async function loginUser(data) {
  return apiClient.post(API_PATHS.LOGIN, data);
}
