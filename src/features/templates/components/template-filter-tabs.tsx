import FilterTabs from '@/components/filter-tabs'

const templateFilters = ["All", "Draft", "Active", "Archive", "Recent"]
type templateFiltersProps = {
  filterValue: string
  setQuery: (param: {filter: string}) => void
}

function TemplateFilterTabs({filterValue, setQuery }:templateFiltersProps) {
  const handleFilterTabChange = (value: string) => {
    setQuery({
      filter:value
    })
  }
  
  return (
      <FilterTabs
        filtersList = {templateFilters}
        onTabChange = {handleFilterTabChange}
        filterValue= {filterValue} 
        />
  )
}

export default TemplateFilterTabs