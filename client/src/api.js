import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
  timeout: 10000
});

export async function getList(url, params = {}) {
  const { data } = await api.get(url, { params });
  return data;
}

export async function createItem(url, payload) {
  const { data } = await api.post(url, payload);
  return data;
}

export async function updateItem(url, id, payload) {
  const { data } = await api.put(`${url}/${id}`, payload);
  return data;
}

export async function deleteItem(url, id) {
  const { data } = await api.delete(`${url}/${id}`);
  return data;
}

