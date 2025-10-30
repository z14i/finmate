"use client"
import { Search } from "lucide-react"
import { Input } from "./ui/input"
import {useDebouncedCallback} from "use-debounce"
import { cn } from "@/lib/utils"


type SearchInputProps = {
    placeholder: string,
    value:string,
    className:string,
    onChange: (value: string) => void
}
function SearchInput({placeholder, value, onChange, className}:SearchInputProps) {

    const handleSearch = useDebouncedCallback((event: React.ChangeEvent<HTMLInputElement>)=> {
        onChange(event.target.value)
    },200)
  return (
    <div className={cn(
        "relative",
        className
    )}>
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#708090]" />
        <Input defaultValue={value} placeholder= {placeholder} onChange={handleSearch} className="pl-10 bg-white border-[#e2e6e9] text-[#5a6673]"/>

    </div>
)
}

export default SearchInput