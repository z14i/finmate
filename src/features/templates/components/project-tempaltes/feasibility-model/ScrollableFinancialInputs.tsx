import { useEffect, useRef, useState } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FormControl, FormField, FormItem } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

export const ScrollableFinancialInputs = ({
    fieldArray,
    fieldName,
    label,
    description,
    required = false,
    allYears,
    form,
    step = "0.01",
    placeholder = "0"
}: {
    fieldArray: any
    fieldName: string
    label: string
    description?: string
    required?: boolean
    allYears: string[]
    form: any
    step?: string
    placeholder?: string
}) => {
    const scrollContainerRef = useRef<HTMLDivElement>(null)
    const [canScrollLeft, setCanScrollLeft] = useState(false)
    const [canScrollRight, setCanScrollRight] = useState(false)

    useEffect(() => {
        const container = scrollContainerRef.current
        if (!container) return

        const checkScroll = () => {
            const { scrollLeft, scrollWidth, clientWidth } = container
            setCanScrollLeft(scrollLeft > 5)
            setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5)
        }

        checkScroll()
        container.addEventListener("scroll", checkScroll)
        const resizeObserver = new ResizeObserver(checkScroll)
        resizeObserver.observe(container)

        return () => {
            container.removeEventListener("scroll", checkScroll)
            resizeObserver.disconnect()
        }
    }, [allYears.length])

    const scrollLeft = () => {
        if (scrollContainerRef.current) {
            const container = scrollContainerRef.current
            const newScrollLeft = Math.max(0, container.scrollLeft - 300)
            container.scrollTo({
                left: newScrollLeft,
                behavior: "smooth",
            })
        }
    }

    const scrollRight = () => {
        if (scrollContainerRef.current) {
            const container = scrollContainerRef.current
            const maxScrollLeft = container.scrollWidth - container.clientWidth
            const newScrollLeft = Math.min(maxScrollLeft, container.scrollLeft + 300)
            container.scrollTo({
                left: newScrollLeft,
                behavior: "smooth",
            })
        }
    }

    const showScrollButtons = allYears.length > 4

    return (
        <div className="mb-4 bg-brand-secondary-subtle p-3 rounded">
            <div className="flex items-center justify-between mb-2">
                <div>
                    <Label className="text-brand-primary-dark">
                        {label}
                        {required && <span className="text-red-500 ml-1">*</span>}
                    </Label>
                    {description && (
                        <p className="text-xs text-gray-600 mt-1">{description}</p>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {showScrollButtons && (
                        <>
                            <Button
                                variant="outline"
                                size="icon"
                                className={`h-6 w-6 ${!canScrollLeft ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-50"}`}
                                onClick={scrollLeft}
                                disabled={!canScrollLeft}
                                type="button"
                            >
                                <ChevronLeft className="h-3 w-3" />
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className={`h-6 w-6 ${!canScrollRight ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-50"}`}
                                onClick={scrollRight}
                                disabled={!canScrollRight}
                                type="button"
                            >
                                <ChevronRight className="h-3 w-3" />
                            </Button>
                        </>
                    )}
                </div>
            </div>
            <div className="relative">
                <div ref={scrollContainerRef} className="overflow-x-auto scrollbar-hide">
                    <div className="flex gap-2 mb-1" style={{ width: `${allYears.length * 128}px` }}>
                        {allYears.map((year) => (
                            <div key={year} className="text-start flex-shrink-0 w-[120px]">
                                <Label className="text-xs text-gray-600">
                                    {year}
                                </Label>
                            </div>
                        ))}
                    </div>
                    <div className="flex gap-2" style={{ width: `${allYears.length * 128}px` }}>
                        {fieldArray.fields.map((field: any, index: number) => {
                            const year = allYears[index]
                            const stableKey = `${fieldName}-${index}-${year}`
                            return (
                                <FormField
                                    key={stableKey}
                                    control={form.control}
                                    name={`${fieldName}.${index}.value`}
                                    render={({ field: inputField, fieldState }) => (
                                        <FormItem className="flex-shrink-0 w-[120px]">
                                            <FormControl>
                                                <Input
                                                    type="number"
                                                    step={step}
                                                    min="0"
                                                    className={`text-start bg-white ${fieldState.error ? "border-red-500" : ""}`}
                                                    placeholder={placeholder}
                                                    {...inputField}
                                                    value={inputField.value ?? ""}
                                                    onChange={(e) => {
                                                        const value = e.target.value
                                                        inputField.onChange(value === "" ? "" : value)
                                                    }}
                                                />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />
                            )
                        })}
                    </div>
                </div>
            </div>
        </div>
    )
} 