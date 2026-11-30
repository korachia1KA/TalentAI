// src/utils/userUtils.ts
import { USER_KEY } from '@/api/client';

export function getUserIdFromStorage(): string | null {
  const userStr = localStorage.getItem(USER_KEY);
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      return user?.userId || null;
    } catch {
      return null;
    }
  }
  return null;
}

export function getUserFromStorage(): any | null {
  const userStr = localStorage.getItem(USER_KEY);
  if (userStr) {
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }
  return null;
}