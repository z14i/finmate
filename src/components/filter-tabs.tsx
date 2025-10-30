import { Tabs, TabsList, TabsTrigger } from "./ui/tabs"


type FilterTabsProps = {
    filtersList: string[]
     onTabChange: (value: string) => void
     filterValue:string
}
function FilterTabs({filtersList, onTabChange, filterValue}:FilterTabsProps) {
  return (
        <Tabs value={filterValue} onValueChange={(value)=>onTabChange(value)}>
            <TabsList className="bg-[#f1f2f4]">
                {
                    filtersList.map((filter) => (
                        <TabsTrigger value={filter} key={filter} className="data-[state=active]:bg-white">
                            {filter}
                        </TabsTrigger>
                    ))
                }
            </TabsList>
        </Tabs>
  )
}

export default FilterTabs