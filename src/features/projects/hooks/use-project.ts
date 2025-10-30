import {useCallback} from 'react';
import {
    useAssignTemplateMutation,
    useCreateProjectMutation,
    useDeleteProjectMutation,
    useFetchProjectQuery,
    useFetchProjectsQuery, useFetchProjectTemplateQuery, useRemoveTemplateMutation,
    useUpdateProjectMutation, useUpdateTemplateMutation,
} from '@/store/services/projectApi';
import { useSubmitStatementMutation } from '@/store/services/statementApi';
import {assignTemplateType} from "@/features/projects/types";

export function useProjects() {
    const [createProjectMutation, {isLoading: isCreating}] = useCreateProjectMutation();
    const [updateProjectMutation, {isLoading: isUpdating}] = useUpdateProjectMutation();
    const [deleteProjectMutation, {isLoading: isDeleting}] = useDeleteProjectMutation();
    const [assignTemplateMutation, {isLoading: isAssigning}] = useAssignTemplateMutation();
    const [removeTemplateMutation, {isLoading: isRemovingTemplate}] = useRemoveTemplateMutation();
    const [updateTemplateMutation, {isLoading: isUpdatingTemplate}] = useUpdateTemplateMutation();
    const [submitStatementMutation, {isLoading: isSubmittingStatement}] = useSubmitStatementMutation();

    const handleCreateProject = useCallback(async (projectData: any) => {
        try {
            const result = await createProjectMutation(projectData).unwrap();
            return {success: true, data: result};
        } catch (error: any) {
            return {success: false, error: error?.data?.message || 'Failed to create project'};
        }
    }, [createProjectMutation]);

    const handleUpdateProject = useCallback(async (id: string, projectData: any) => {
        try {
            const result = await updateProjectMutation({id, ...projectData}).unwrap();
            return {success: true, data: result};
        } catch (error: any) {
            return {success: false, error: error?.data?.message || 'Failed to update project'};
        }
    }, [updateProjectMutation]);

    const handleDeleteProject = useCallback(async (id: string) => {
        try {
            await deleteProjectMutation(id).unwrap();
            return {success: true};
        } catch (error: any) {
            return {success: false, error: error?.data?.message || 'Failed to delete project'};
        }
    }, [deleteProjectMutation]);

    const handleAssignTemplate = useCallback(async (id: string,data:Partial<assignTemplateType>) => {
        try {
            await assignTemplateMutation({id, ...data}).unwrap();
            return {success: true};
        } catch (error: any) {
            return {success: false, error: error?.data?.message || 'Failed to assign template'};
        }
    }, [assignTemplateMutation]);

    const handleRemoveTemplate = useCallback(async (id: number) => {
        try {
            await removeTemplateMutation(id).unwrap();
            return {success: true};
        } catch (error: any) {
            return {success: false, error: error?.data?.message || 'Failed to remove template'};
        }
    }, [removeTemplateMutation]);

    const handleUpdateTemplate = useCallback(async (id: number, name: string) => {
        try {
            await updateTemplateMutation({id, name}).unwrap();
            return {success: true};
        } catch (error: any) {
            return {success: false, error: error?.data?.message || 'Failed to update template'};
        }
    }, [updateTemplateMutation]);

    // New function to submit all statement data in one call
    const handleSubmitAllStatements = useCallback(async (templateId: string, incomeData: any, cashFlowData: any, balanceSheetData: any) => {
        try {
            // Submit income statement
            await submitStatementMutation({
                id: templateId,
                statementType: 'income-statement',
                data: incomeData
            }).unwrap();
            
            // Submit cash flow statement
            await submitStatementMutation({
                id: templateId,
                statementType: 'cash-flow-statement',
                data: cashFlowData
            }).unwrap();
            
            // Submit balance sheet
            await submitStatementMutation({
                id: templateId,
                statementType: 'balance-sheet',
                data: balanceSheetData
            }).unwrap();
            
            return { success: true };
        } catch (error: any) {
            return { success: false, error: error?.data?.message || 'Failed to submit statements' };
        }
    }, [submitStatementMutation]);

    return {
        // Queries
        useFetchProjectsQuery,
        useFetchProjectQuery,
        useFetchProjectTemplateQuery,
        // Mutations
        createProject: handleCreateProject,
        updateProject: handleUpdateProject,
        deleteProject: handleDeleteProject,
        assignTemplate: handleAssignTemplate,
        removeTemplate: handleRemoveTemplate,
        updateTemplate: handleUpdateTemplate,
        submitAllStatements: handleSubmitAllStatements,
        submitStatement: submitStatementMutation,
        // Loading states
        isCreating,
        isUpdating,
        isDeleting,
        isAssigning,
        isRemovingTemplate,
        isUpdatingTemplate,
        isSubmittingStatement
    };
}
