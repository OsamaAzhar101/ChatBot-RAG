// src/services/userService.js
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token');
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const fetchUsers = () => axios.get(`/api/v1/users`, getAuthHeaders());

export const createUser = (userData) =>
  axios.post(`/api/v1/users`, userData, getAuthHeaders());

export const updateUser = (id, userData) =>
  axios.put(`/api/v1/users/${id}`, userData, getAuthHeaders());

export const deleteUser = (id) =>
  axios.delete(`/api/v1/users/${id}`, getAuthHeaders());
