import {
    useFetchTemplateQuery,
    useFetchTemplatesQuery,
} from '@/store/services/templateApi';

export function useTemplates() {

    return {
        useFetchTemplateQuery,
        useFetchTemplatesQuery,
    };
}
