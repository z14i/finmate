import SearchInput from "@/components/search-input"

type TemplateSearchInputProps = {
    placeholder: string
    searchValue: string
    setQuery: (param: { search?: string | null }) => void
}

function TemplateSearchInput({placeholder, searchValue, setQuery}: TemplateSearchInputProps) {
    const handleSearchInputChange = (value: string) => {
        setQuery({search: value})
    }
    return (
        <SearchInput
            className="w-full md:w-96"
            value={searchValue}
            onChange={handleSearchInputChange}
            placeholder={placeholder}
        />
    )
}

export default TemplateSearchInput