import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { getLocale } from '@/utils/locale';

const BASE_URL = '/api/v1.0';

const CONFIG = {
  MAX_RETRIES: 2,
  RETRY_DELAY: 1000,
  RETRYABLE_CODES: [408, 429, 500, 502, 503, 504],
} as const;

const refreshState = new Map<string, {
  isRefreshing: boolean;
  refreshPromise: Promise<boolean> | null;
}>();

const getRefreshState = (apiKey: string) => {
  if (!refreshState.has(apiKey)) {
    refreshState.set(apiKey, {
      isRefreshing: false,
      refreshPromise: null,
    });
  }
  return refreshState.get(apiKey)!;
};

const baseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  prepareHeaders: (headers) => {
    headers.set('accept-language', getLocale());
    headers.set('Content-Type', 'application/json');
    return headers;
  },
  credentials: 'include',
});

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const isAuthEndpoint = (url: string) => 
  url.includes('/auth/login') || url.includes('/auth/register') || url.includes('/auth/refresh-token');

const shouldRetry = (status: number) => 
  CONFIG.RETRYABLE_CODES.includes(status as any);

const baseQueryWithAuth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions
) => {
  const url = typeof args === 'string' ? args : args.url;
  const apiKey = api.endpoint || 'default'; 
  const state = getRefreshState(apiKey);
  
  let result = await baseQuery(args, api, extraOptions);
  
  if (result.error && 
      typeof result.error.status === 'number' && 
      shouldRetry(result.error.status) && 
      !isAuthEndpoint(url)) {
    
    for (let attempt = 1; attempt <= CONFIG.MAX_RETRIES; attempt++) {
      await sleep(CONFIG.RETRY_DELAY * attempt);
      result = await baseQuery(args, api, extraOptions);
      
      if (!result.error || !shouldRetry(result.error.status as number)) {
        break;
      }
    }
  }
  
  if (result.error?.status === 401 && !isAuthEndpoint(url)) {
    if (state.isRefreshing && state.refreshPromise) {
      try {
        const refreshed = await state.refreshPromise;
        if (refreshed) {
          return await baseQuery(args, api, extraOptions);
        }
      } catch (error) {
        console.error('Token refresh failed:', error);
      }
      return result; 
    }
    
    state.isRefreshing = true;
    state.refreshPromise = performTokenRefresh(api, extraOptions);
    
    try {
      const refreshed = await state.refreshPromise;
      if (refreshed) {
        return await baseQuery(args, api, extraOptions);
      }
    } catch (error) {
      console.error('Token refresh error:', error);
    } finally {
      state.isRefreshing = false;
      state.refreshPromise = null;
    }
  }
  
  return result;
};

const performTokenRefresh = async (api: any, extraOptions: any): Promise<boolean> => {
  try {
    const refreshResult = await baseQuery(
      { 
        url: '/auth/refresh-token', 
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      },
      api,
      extraOptions
    );
    
    if (refreshResult.error) {
      console.error('Token refresh failed:', refreshResult.error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Token refresh exception:', error);
    return false;
  }
};

export const cleanupRefreshState = (apiKey: string = 'default') => {
  refreshState.delete(apiKey);
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithAuth,
  endpoints: () => ({}),
  tagTypes: ['User', 'Auth','Project','Template','Profile','ProjectTemplate'],
});

export default baseApi;