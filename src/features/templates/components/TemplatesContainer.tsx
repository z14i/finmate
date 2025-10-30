"use client"
import {TemplateList} from "./TemplateList"
import {useTemplateFilters} from "../hooks/useTemplateFilters"
import {filterParser, searchParser} from "@/types/filter"
import TemplateSearchInput from "./template-search-input"
import {useQueryStates} from "nuqs"
import TemplateFilterTabs from "./template-filter-tabs"
import {useTemplates} from "@/features/templates/hooks/use-template";
import {TemplateCardSkeleton} from "@/features/templates/components/TemplateCardSkeleton";
import {useTranslations} from "next-intl";

export function TemplatesContainer() {

    const t = useTranslations('client.templates-library');

    const {useFetchTemplatesQuery} = useTemplates()

    const {data: templates, isLoading} = useFetchTemplatesQuery()

    const [{search: searchValue, filter: filterValue}, setQuery] = useQueryStates({
        search: searchParser,
        filter: filterParser
    })


    const filteredTemplates = useTemplateFilters({
        searchValue,
        filterValue,
        templates: templates ?? [],
    })
    return (
        <>
            <div className="flex flex-col md:flex-row gap-4 mb-6 items-start md:items-center px-6 mt-6 md:justify-between">
                <TemplateSearchInput placeholder={t('searchPlaceholder')} searchValue={searchValue} setQuery={setQuery}/>
                <TemplateFilterTabs filterValue={filterValue} setQuery={setQuery}/>
            </div>
            {
                isLoading ? (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6 px-6">
                            {
                                Array.from({length: 6}).map((_, index) => (
                                    <TemplateCardSkeleton key={index}/>
                                ))
                            }
                        </div>
                    </>
                ) : (
                    <TemplateList templates={filteredTemplates}/>

                )
            }
        </>
    )
}
