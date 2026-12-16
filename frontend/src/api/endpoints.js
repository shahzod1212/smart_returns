import client from './client.js';

const data = (promise) => promise.then((response) => response.data);

export const login = (email, password) => data(client.post('/auth/login', { email, password }));

export const getOrders = () => data(client.get('/orders'));

export const createReturn = (payload) => data(client.post('/returns', payload));
export const getReturns = () => data(client.get('/returns'));
export const getReturn = (id) => data(client.get(`/returns/${id}`));
export const simulateDropOff = (id) => data(client.post(`/returns/${id}/simulate-dropoff`));

export const getWarehouseQueue = () => data(client.get('/warehouse/queue'));
export const getWarehouseReturn = (id) => data(client.get(`/warehouse/returns/${id}`));
export const receiveParcel = (id) => data(client.post(`/warehouse/returns/${id}/receive`));
export const gradeReturn = (id, payload) => data(client.post(`/warehouse/returns/${id}/grade`, payload));
export const getWarehouseHistory = () => data(client.get('/warehouse/history'));

export const getSupportQueue = () => data(client.get('/support/queue'));
export const releaseRefund = (id) => data(client.post(`/support/returns/${id}/release-refund`));
export const getReturnWindow = () => data(client.get('/settings/return-window'));
export const updateReturnWindow = (returnWindowDays) =>
  data(client.put('/settings/return-window', { returnWindowDays }));

export const getWeeklyReport = (period) => data(client.get('/reports/weekly', { params: { period } }));
export const getKpis = (period) => data(client.get('/reports/kpis', { params: { period } }));
export const getTrend = (weeks = 5) => data(client.get('/reports/trend', { params: { weeks } }));
export const getSizeFitTop = (period, limit = 5) =>
  data(client.get('/reports/size-fit-top', { params: { period, limit } }));
export const getHandling = (period) => data(client.get('/reports/handling', { params: { period } }));
