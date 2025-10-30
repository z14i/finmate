import { User } from '@/types/user';
import { baseApi } from './baseApi';
import { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from '@/types/auth';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['User', 'Auth'],
    }),

    register: builder.mutation<RegisterResponse, RegisterRequest>({
    query: (data) => ({
      url: '/auth/register',
      method: 'POST',
      body: data,
    }),
    invalidatesTags: ['User', 'Auth'],
  }),

    logout: builder.mutation<{ message: string }, void>({
      query: () => ({
        url: 'auth/revoke-token',
        method: 'POST',
      }),
      invalidatesTags: ['User', 'Auth'],
      onQueryStarted: async (_, { dispatch, queryFulfilled }) => {
        try {
          await queryFulfilled;
          dispatch(authApi.util.resetApiState());
        } catch (error) {
          console.error('Logout error:', error);
        }
      },
    }),
    getCurrentUser: builder.query<User, void>({
      query: () => '/auth/user',
      providesTags: ['User'],
    }),
    
    refreshToken: builder.mutation<void, void>({
      query: () => ({
        url: '/auth/refresh-token',
        method: 'POST',
      }),
    }),
  }),
});

export const {
  useLoginMutation,
  useLogoutMutation,
  useRegisterMutation,
  useGetCurrentUserQuery,
  useRefreshTokenMutation,
  useLazyGetCurrentUserQuery, 
} = authApi;