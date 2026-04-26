'use client';

import { User } from '@/types';
import { mockUsers } from '@/lib/mock-data';

export const CURRENT_USER_STORAGE_KEY = 'currentUser';
export const CUSTOM_USERS_STORAGE_KEY = 'customUsers';
export const SUSPENDED_USERS_STORAGE_KEY = 'suspendedUsers';

export type StoredUserAccount = {
  user: User;
  password: string;
};

export type SuspendedUserRecord = {
  userId: string;
  reason: string;
  suspendedAt: string;
};

export function getStoredUserAccounts(): StoredUserAccount[] {
  const raw = localStorage.getItem(CUSTOM_USERS_STORAGE_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as StoredUserAccount[];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_error) {
    return [];
  }
}

export function saveStoredUserAccounts(accounts: StoredUserAccount[]) {
  localStorage.setItem(CUSTOM_USERS_STORAGE_KEY, JSON.stringify(accounts));
}

export function getAllUsers(): User[] {
  const mock = Object.values(mockUsers);
  const custom = getStoredUserAccounts().map(account => account.user);
  return [...mock, ...custom];
}

export function getSuspendedUsers(): SuspendedUserRecord[] {
  const raw = localStorage.getItem(SUSPENDED_USERS_STORAGE_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as SuspendedUserRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_error) {
    return [];
  }
}

export function saveSuspendedUsers(records: SuspendedUserRecord[]) {
  localStorage.setItem(SUSPENDED_USERS_STORAGE_KEY, JSON.stringify(records));
}

export function suspendUserById(userId: string, reason: string) {
  const existing = getSuspendedUsers();
  if (existing.some(record => record.userId === userId)) return;

  saveSuspendedUsers([
    ...existing,
    { userId, reason, suspendedAt: new Date().toISOString() },
  ]);
}

export function unsuspendUserById(userId: string) {
  const existing = getSuspendedUsers();
  saveSuspendedUsers(existing.filter(record => record.userId !== userId));
}

export function getSuspensionRecord(userId: string) {
  return getSuspendedUsers().find(record => record.userId === userId) ?? null;
}

