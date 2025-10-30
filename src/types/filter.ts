import {createSearchParamsCache, parseAsString} from "nuqs/server"
export const searchParser = parseAsString.withDefault("").withOptions({
    shallow:true,
    clearOnDefault:true
})

export const filterParser = parseAsString.withDefault("All").withOptions({
    shallow: true,
    clearOnDefault: true
})

export const searchParamsCache = createSearchParamsCache({
    search:searchParser,
    filter:filterParser
})



export type ParsedSearchParams = Awaited<ReturnType<typeof searchParamsCache.all>>