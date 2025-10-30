'use client'
import { useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/use-auth';

export default function AuthInitializer() {
  const { checkAuth } = useAuth();
  useEffect(() => {
    const initializeAuth = async () => {
            await checkAuth();
    };
    initializeAuth();
  }, []);
  return null;
} 