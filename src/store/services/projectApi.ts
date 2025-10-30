import {baseApi} from './baseApi';
import {
    AssignTemplateResponse,
    assignTemplateType,
    fetchProjectsResponse, ProjectTemplateResponse,
    ProjectType
} from "@/features/projects/types";

export const projectApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        fetchProjects: builder.query<fetchProjectsResponse, void>({
            query: () => '/project',
            providesTags: ['Project'],
        }),

        fetchProject: builder.query<ProjectType, string>({
            query: (id) => `/project/${id}`,
            providesTags: ['Project'],
        }),

        createProject: builder.mutation<ProjectType, Partial<ProjectType>>({
            query: (project) => ({
                url: '/project',
                method: 'POST',
                body: project,
            }),
            invalidatesTags: ['Project'],
        }),

        updateProject: builder.mutation<ProjectType, { id: string } & Partial<ProjectType>>({
            query: ({id, ...project}) => ({
                url: `/project/${id}`,
                method: 'PUT',
                body: project,
            }),
            invalidatesTags: ['Project'],
        }),

        deleteProject: builder.mutation<void, string>({
            query: (id) => ({
                url: `/project/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Project'],
        }),
        assignTemplate: builder.mutation<AssignTemplateResponse, { id: string } & Partial<assignTemplateType>, void>({
            query: ({id, ...data}) => ({
                url: `/project/${id}/template`,
                method: 'POST',
                body: data
            }),
            invalidatesTags: ['Project'],
        }),
        removeTemplate: builder.mutation<void, number>({
            query: (id) => ({
                url: `/project_template/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Project'],
        }),

        updateTemplate: builder.mutation<void, { id: number, name: string }>({
            query: ({id, name}) => ({
                url: `/project_template/${id}`,
                method: 'PUT',
                body: {
                    name
                },
            }),
            invalidatesTags: ['Project'],
        }),

        fetchProjectTemplate : builder.query<ProjectTemplateResponse, string>({
            query: (id) => `/project_template/${id}`,
            providesTags: ['ProjectTemplate'],
        }),
    }),
});

export const {
    useFetchProjectsQuery,
    useFetchProjectQuery,
    useCreateProjectMutation,
    useUpdateProjectMutation,
    useDeleteProjectMutation,
    useAssignTemplateMutation,
    useRemoveTemplateMutation,
    useUpdateTemplateMutation,
    useFetchProjectTemplateQuery,
} = projectApi;