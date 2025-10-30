import { baseApi } from './baseApi';

// Types for profile operations
export interface AccountUpdateData {
    firstName: string;
    lastName: string;
    phoneNumber: string;
    workPosition: string;
    company: string;
}

export interface PasswordUpdateData {
    currentPassword: string;
    password: string;
    confirmPassword: string;
}

export interface ProfileResponse {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    workPosition: string;
    company: string;
    createdAt: string;
    updatedAt: string;
}

export interface PasswordUpdateResponse {
    message: string;
    updatedAt: string;
}

export const profileApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        // Update account information
        updateAccount: builder.mutation<ProfileResponse, AccountUpdateData>({
            query: (accountData) => ({
                url: '/user/current',
                method: 'PUT',
                body: accountData,
            }),
            invalidatesTags: ['Profile'],
        }),

        // Update password
        updatePassword: builder.mutation<PasswordUpdateResponse, PasswordUpdateData>({
            query: (passwordData) => ({
                url: '/user/current',
                method: 'PUT',
                body: passwordData,
            }),
        }),

    }),
});

export const {
    useUpdateAccountMutation,
    useUpdatePasswordMutation,
} = profileApi;