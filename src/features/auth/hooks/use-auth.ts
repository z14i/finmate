import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter, usePathname } from 'next/navigation';
import { RootState } from '@/store';
import { useLoginMutation, useLogoutMutation , useLazyGetCurrentUserQuery, useRegisterMutation } from '@/store/services/authApi';
import { clearAuth, setUser, setError, setLoading } from '@/store/slices/authSlice';
import { getLocale } from '@/utils/locale';
import { UserRole } from '@/types/user';

export function useAuth() {
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const locale = getLocale();
  
  const { user, isAuthenticated, isLoading, error } = useSelector(
    (state: RootState) => state.auth
  );
  const [fetchUserTrigger] = useLazyGetCurrentUserQuery();
  const [loginMutation] = useLoginMutation();
  const [registerMutation] = useRegisterMutation();
  const [logoutMutation] = useLogoutMutation();

  
  const checkAuth = async (): Promise<boolean> => {
    
    try {
      const result = await fetchUserTrigger().unwrap();
      
      if (result) {
        dispatch(setUser(result));
        return true;
      } else {
        dispatch(clearAuth());
        return false;
      }
      
    } catch {
      dispatch(clearAuth());
      return false;
    } finally {
      dispatch(setLoading(false))
    }
  };
  
  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    try {
      dispatch(setLoading(true));
      const result = await loginMutation({ email, password }).unwrap();
      const user = {
        id: result.id,
        firstName: result.firstName,
        lastName: result.lastName,
        email: result.email,
        role: result.role === 'admin' ? UserRole.Admin : UserRole.Client
      };
      dispatch(setUser(user));
      return true;
    } catch (error: any) {
      const errorMessage = error?.data?.message || 'Login failed';
      dispatch(setError(errorMessage));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch, loginMutation]);

  const register = useCallback(
  async (formData: {
    firstName: string;
    lastName: string;
    company: string;
    workPosition: string;
    email: string;
    password: string;
    phoneNumber: string;
  }) => {
    try {
      const result = await registerMutation(formData).unwrap();
      return {
        success: true,
        message: result?.message,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error?.data?.message,
      };
    }
  },
  [registerMutation]
);
  
  const logout = useCallback(async (): Promise<boolean> => {
    try {
      dispatch(setLoading(true));
      await logoutMutation().unwrap();
      dispatch(clearAuth());
      router.replace(`/${locale}/login`);
      return true;
    } catch {
      dispatch(clearAuth());
      router.replace(`/${locale}/login`);
      return true;
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch, logoutMutation, router, locale]);
  

  const isAuthPage = useCallback((): boolean => {
    const isAuth = !!(pathname?.includes('/login') || pathname?.includes('/register') || pathname?.includes('/dashboard'));
    return isAuth;
  }, [pathname]);


  const navigateToDashboard = useCallback(() => {
    router.push(`/${locale}/dashboard`);
  }, [router, locale]);
  
  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    checkAuth,
    isAuthPage,
    navigateToDashboard
  };
}


