'use client';

import { useAuth } from '@/lib/contexts/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { UserRole } from '@/types';

export function useRoleGuard(allowedRole: UserRole) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    // Only check authorization after loading is complete
    if (!isLoading) {
      if (!user || user.role !== allowedRole) {
        // Don't redirect immediately, give time for context to settle
        const timeout = setTimeout(() => {
          router.push('/sign-in');
        }, 100);
        return () => clearTimeout(timeout);
      } else {
        setIsAuthorized(true);
      }
    }
  }, [user, isLoading, allowedRole, router]);

  return {
    isLoading,
    isAuthorized,
    user,
  };
}
