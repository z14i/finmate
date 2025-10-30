import { useCallback } from 'react';
import {
    useUpdateAccountMutation,
    useUpdatePasswordMutation,
    AccountUpdateData,
    PasswordUpdateData,
} from '@/store/services/profileApi';

export function useProfile() {
    const [updateAccountMutation, { isLoading: isUpdatingAccount }] = useUpdateAccountMutation();
    const [updatePasswordMutation, { isLoading: isUpdatingPassword }] = useUpdatePasswordMutation();

    const handleUpdateAccount = useCallback(async (accountData: AccountUpdateData) => {
        try {
            const result = await updateAccountMutation(accountData).unwrap();
            return { success: true, data: result };
        } catch (error: any) {
            return {
                success: false,
                error: error?.data?.message || 'Failed to update account information'
            };
        }
    }, [updateAccountMutation]);

    const handleUpdatePassword = useCallback(async (passwordData: PasswordUpdateData) => {
        try {
            const result = await updatePasswordMutation(passwordData).unwrap();
            return { success: true, data: result };
        } catch (error: any) {
            return {
                success: false,
                error: error?.data?.message || 'Failed to update password'
            };
        }
    }, [updatePasswordMutation]);



    return {
        // Mutations
        updateAccount: handleUpdateAccount,
        updatePassword: handleUpdatePassword,

        // Loading states
        isUpdatingAccount,
        isUpdatingPassword,
    };
}