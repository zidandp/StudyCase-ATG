'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from 'react';

export type UserRole = 'customer' | 'admin';

const ROLE_STORAGE_KEY = 'dapurmama_role_v1';

interface UserRoleContextValue {
  role: UserRole;
  isHydrated: boolean;
  isAdmin: boolean;
  setRole: (role: UserRole) => void;
}

let cachedRole: UserRole | null = null;
const listeners = new Set<() => void>();

function readRole(): UserRole {
  if (typeof window === 'undefined') return 'customer';
  if (cachedRole !== null) return cachedRole;

  try {
    const raw = window.localStorage.getItem(ROLE_STORAGE_KEY);
    if (raw === 'admin' || raw === 'customer') {
      cachedRole = raw;
      return cachedRole;
    }
  } catch {
    // Ignore storage access errors
  }

  cachedRole = 'customer';
  return cachedRole;
}

function subscribeRole(listener: () => void): () => void {
  listeners.add(listener);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === ROLE_STORAGE_KEY) {
      cachedRole = null;
      listener();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

const emptySubscribe = () => () => {};

const UserRoleContext = createContext<UserRoleContextValue | null>(null);

export function UserRoleProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const role = useSyncExternalStore(
    subscribeRole,
    readRole,
    (): UserRole => 'customer'
  );
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const setRole = useCallback((nextRole: UserRole) => {
    cachedRole = nextRole;
    try {
      window.localStorage.setItem(ROLE_STORAGE_KEY, nextRole);
    } catch {
      // Ignore storage quota errors
    }
    listeners.forEach((listener) => listener());
  }, []);

  const value = useMemo<UserRoleContextValue>(
    () => ({
      role,
      isHydrated,
      isAdmin: role === 'admin',
      setRole,
    }),
    [role, isHydrated, setRole]
  );

  return (
    <UserRoleContext.Provider value={value}>
      {children}
    </UserRoleContext.Provider>
  );
}

export function useUserRole(): UserRoleContextValue {
  const ctx = useContext(UserRoleContext);
  if (!ctx) {
    throw new Error('useUserRole must be used within a UserRoleProvider');
  }
  return ctx;
}
