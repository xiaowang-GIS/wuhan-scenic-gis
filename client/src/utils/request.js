import axios from 'axios';
import { ElMessage } from 'element-plus';

const service = axios.create({
  baseURL: 'http://localhost:3000/api',
  timeout: 15000
});

service.interceptors.request.use(config => {
  const token = localStorage.getItem('gis_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

service.interceptors.response.use(
  response => response.data,
  error => {
    ElMessage.error(error.response?.data?.msg || '网络请求失败');
    return Promise.reject(error);
  }
);

export default service;