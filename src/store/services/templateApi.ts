import { baseApi } from './baseApi';
import {TemplateType} from "@/features/templates/types";

export const templateApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        fetchTemplates: builder.query<TemplateType[], void>({
            query: () => '/template',
            providesTags: ['Template'],
        }),

        fetchTemplate: builder.query<TemplateType, string>({
            query: (id) => `/template/${id}`,
            providesTags: ['Template'],
        }),

    }),
});

export const {
    useFetchTemplatesQuery,
    useFetchTemplateQuery,
} = templateApi;