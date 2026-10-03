/**
 * Thin client for the WorkPulse API.
 *
 * The session lives in an httpOnly cookie issued by the server, so there is no
 * token to store or attach here — the browser sends it automatically and
 * JavaScript (including any injected script) cannot read it.
 *
 * Inside the Android app the page is served from the device, so requests go to
 * the hosted server named by VITE_API_URL. Capacitor routes them through the
 * native HTTP stack, which keeps the session cookie in the native cookie jar.
 */

import { Capacitor } from '@capacitor/core';

const API_ORIGIN = Capacitor.isNativePlatform()
  ? (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
  : '';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const request = async (path, { method = 'GET', body } = {}) => {
  let response;

  try {
    response = await fetch(`${API_ORIGIN}/api${path}`, {
      method,
      credentials: API_ORIGIN ? 'include' : 'same-origin',
      headers: body ? { 'content-type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new ApiError('Could not reach the server — check your connection', 0);
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(payload?.message || 'Something went wrong', response.status);
  }

  return payload;
};

export const api = {
  /* ---- session ---- */
  me: () => request('/auth/me'),
  login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  registerOrganization: (payload) =>
    request('/auth/register-organization', { method: 'POST', body: payload }),
  changePassword: (payload) => request('/auth/change-password', { method: 'POST', body: payload }),

  /* ---- people ---- */
  listUsers: (role) => request(role ? `/users?role=${encodeURIComponent(role)}` : '/users'),
  createManager: (payload) => request('/users/managers', { method: 'POST', body: payload }),
  createEmployee: (payload) => request('/users/employees', { method: 'POST', body: payload }),
  resetPassword: (userId, newPassword) =>
    request(`/users/${userId}/reset-password`, { method: 'POST', body: { newPassword } }),

  /* ---- work ---- */
  listSubmissions: () => request('/submissions'),
  createSubmission: (payload) => request('/submissions', { method: 'POST', body: payload }),

  /* ---- organisation ---- */
  getOrganization: () => request('/organization')
};
