"use client"
import { useState, useEffect } from "react"
import {TemplateType} from "@/features/templates/types";

type UseTemplateFiltersProps =  {
    templates: TemplateType[]
    searchValue: string,
    filterValue: string
}

export function useTemplateFilters({ templates, searchValue, filterValue }: UseTemplateFiltersProps) {
    const [filteredTemplates, setFilteredTemplates] = useState<TemplateType[]>(templates)
    
    useEffect(() => {
        let result = templates

        if (searchValue) {
            result = result.filter(
                (template) =>
                    template.name.toLowerCase().includes(searchValue.toLowerCase()) ||
                    template.description.toLowerCase().includes(searchValue.toLowerCase()) ||
                    template.highlight.toLowerCase().includes(searchValue.toLowerCase()),
            )
        }



        setFilteredTemplates(result)
    }, [filterValue, searchValue, templates])

    return filteredTemplates
    
}
