import { useEffect, useRef, useState } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

interface ScrollableQuarterlyInputsProps {
  fieldArray: any;
  fieldName: string;
  label: string;
  description?: string;
  required?: boolean;
  allYears: string[];
  form: any;
  step?: string;
  placeholder?: string;
  onNumberChange?: (field: any, value: string) => void;
}

export const ScrollableQuarterlyInputs = ({
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  fieldArray,
  fieldName,
  label,
  description,
  required = false,
  allYears,
  form,
  step = "0.01",
  placeholder = "0",
  onNumberChange,
}: ScrollableQuarterlyInputsProps) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Generate quarterly columns for all years
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const quarterlyColumns = allYears.flatMap((year) =>
    ["Q1", "Q2", "Q3", "Q4"].map((quarter) => `${quarter}-${year}`)
  );

  // Check scroll position and update button states
  useEffect(() => {
    const checkScroll = () => {
      if (scrollContainerRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } =
          scrollContainerRef.current;
        setCanScrollLeft(scrollLeft > 0);
        setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
      }
    };

    const container = scrollContainerRef.current;
    if (container) {
      checkScroll();
      container.addEventListener("scroll", checkScroll);
      return () => container.removeEventListener("scroll", checkScroll);
    }
  }, []);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: -200,
        behavior: "smooth",
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: 200,
        behavior: "smooth",
      });
    }
  };

  const handleNumberChange = (field: any, value: string) => {
    if (onNumberChange) {
      onNumberChange(field, value);
    } else {
      const parsed = parseFloat(value);
      field.onChange(isNaN(parsed) ? 0 : parsed);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <Label className="text-sm font-medium">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </Label>
          {description && (
            <p className="text-xs text-gray-500 mt-1">{description}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={scrollLeft}
            disabled={!canScrollLeft}
            className="h-8 w-8 p-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={scrollRight}
            disabled={!canScrollRight}
            className="h-8 w-8 p-0"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
        style={{ scrollbarWidth: "thin" }}
      >
        {allYears.map((year) => (
          <div key={year} className="flex-shrink-0 space-y-2">
            <div className="bg-primary text-primary-foreground p-2 rounded text-center font-medium min-w-[200px]">
              {year}
            </div>
            <div className="grid grid-cols-4 gap-2 min-w-[200px]">
              {["Q1", "Q2", "Q3", "Q4"].map((quarter) => {
                const columnKey = `${quarter}-${year}`;
                return (
                  <FormField
                    key={columnKey}
                    control={form.control}
                    name={`${fieldName}.${columnKey}`}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="space-y-1">
                            <div className="text-xs text-center font-medium text-gray-600">
                              {quarter}
                            </div>
                            <Input
                              type="number"
                              step={step}
                              min="0"
                              placeholder={placeholder}
                              {...field}
                              onChange={(e) =>
                                handleNumberChange(field, e.target.value)
                              }
                              className="text-center h-8 text-sm"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
