import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

export const authAPI = {
  login: (data: any) => api.post('/auth/login', data),
  demoAttack: () => api.post('/auth/demo/quantum-attack'),
};

export const txnAPI = {
  initiate: (data: any) => api.post('/transactions/initiate', data),
  history: (userId: string) => api.get(`/transactions/history/${userId}`),
  fraudStats: () => api.get('/transactions/fraud-stats'),
};

export const pqcAPI = {
  keygen: (data: any) => api.post('/pqc/keygen', data),
  algorithms: () => api.get('/pqc/algorithms'),
  comparison: () => api.get('/pqc/comparison'),
  demoEncrypt: () => api.post('/pqc/demo/encrypt'),
};

export const riskAPI = {
  assess: (data: any) => api.post('/risk/assess', data),
  simulateAttack: (data: any) => api.post('/risk/simulate-attack', data),
  threatLandscape: () => api.get('/risk/threat-landscape'),
  dashboardStats: () => api.get('/risk/dashboard-stats'),
};

export default api;
