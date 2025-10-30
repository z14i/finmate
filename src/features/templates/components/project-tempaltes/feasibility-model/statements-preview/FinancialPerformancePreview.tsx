import React, { useMemo } from "react";
// import { HelpCircle } from "lucide-react"; // Commented out as unused
import { Card, CardContent } from "@/components/ui/card";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import { TableCell } from "../../3-statement-compact-template/table-cell";
import { formatValue } from "@/features/templates/components/utils/number-format";
import { cn } from "@/lib/utils";

interface FinancialPerformancePreviewProps {
  financialPerformanceStatement: any;
  templateMetadata: any;
  forecastingYears: string[];
}

// Define row types for better TypeScript support
interface RowDefinition {
  key: string;
  label: string;
  path: string[];
  type: "input" | "result" | "main-result";
  isSpecial?: boolean; // For IRR and other special rows
  isSingleValue?: boolean; // For values that appear only once
}

export const FinancialPerformancePreview = React.memo(
  function FinancialPerformancePreview({
    financialPerformanceStatement,
    templateMetadata,
    forecastingYears,
  }: FinancialPerformancePreviewProps) {
    const allYears = [...forecastingYears]; // Only forecasting years for feasibility model

    // Helper function to check if statement has data
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const hasStatementData = (statement: any) => {
      return (
        statement && statement.input && Object.keys(statement.input).length > 0
      );
    };

    // Helper function to get expense rows dynamically based on actual data
    const getExpenseRows = () => {
      const expenses = financialPerformanceStatement?.input?.expenses || [];
      return expenses.map((expense: any, index: number) => ({
        key: `expense_${index}`,
        label: expense.name || `Expense ${index + 1}`,
        path: ["input", "expenses", index.toString(), "values"],
        type: "input" as const,
      }));
    };

    // Helper function to get cost rows dynamically based on actual data
    const getCostRows = () => {
      const costs = financialPerformanceStatement?.input?.costs || [];
      return costs.map((cost: any, index: number) => ({
        key: `cost_${index}`,
        label: cost.name || `Cost ${index + 1}`,
        path: ["input", "costs", index.toString(), "values"],
        type: "input" as const,
      }));
    };

    // Define sections for the financial performance
    const sections = [
      {
        title: "REVENUE & COST PERFORMANCE",
        rows: [
          {
            key: "revenue",
            label: "Revenue",
            path: ["output", "revenue"],
            type: "result" as const,
          },
          {
            key: "cogs",
            label: "Direct Costs (COGS)",
            path: ["output", "cogs"],
            type: "input" as const,
          },
          {
            key: "grossProfit",
            label: "Gross Profit",
            path: ["output", "grossProfit"],
            type: "main-result" as const,
          },
        ],
      },
      {
        title: "DETAILED COSTS",
        rows: getCostRows(),
      },
      {
        title: "EXPENSES & EBITDA",
        rows: [
          ...getExpenseRows(),
          {
            key: "totalExpenses",
            label: "Total Expenses",
            path: ["output", "totalExpenses"],
            type: "result" as const,
          },
          {
            key: "ebitda",
            label: "EBITDA",
            path: ["output", "ebitda"],
            type: "main-result" as const,
          },
        ],
      },
      {
        title: "AMORTIZATION & EARNINGS",
        rows: [
          {
            key: "amortization",
            label: "Amortization",
            path: ["output", "amortization"],
            type: "result" as const,
          },
          {
            key: "amortizationTotal",
            label: "Total Amortization",
            path: ["output", "amortizationTotal"],
            type: "result" as const,
            isSingleValue: true,
          },
          {
            key: "earningsBeforeTax",
            label: "Earnings Before Tax",
            path: ["output", "earningsBeforeTax"],
            type: "result" as const,
          },
        ],
      },
      {
        title: "TAX & NET PROFIT",
        rows: [
          {
            key: "taxRate",
            label: "Tax Rate",
            path: ["input", "taxRate"],
            type: "input" as const,
          },
          {
            key: "taxes",
            label: "Taxes",
            path: ["output", "taxes"],
            type: "result" as const,
          },
          {
            key: "netProfit",
            label: "Net Profit",
            path: ["output", "netProfit"],
            type: "main-result" as const,
          },
          {
            key: "netProfitPercentage",
            label: "Net Profit (%)",
            path: ["output", "netProfitPercentage"],
            type: "result" as const,
          },
          {
            key: "adjustedNP",
            label: "Adjusted NP for IRR calculation",
            path: ["output", "adjustedNP"],
            type: "result" as const,
          },
        ],
      },
      {
        title: "INVESTMENT ANALYSIS",
        rows: [
          {
            key: "irr",
            label: "IRR",
            path: ["output", "irr"],
            type: "main-result" as const,
            isSpecial: true,
            isSingleValue: true,
          },
        ],
      },
      {
        title: "PERFORMANCE RATIOS",
        rows: [
          {
            key: "costRevenueRatio",
            label: "Cost / Revenue",
            path: ["output", "costRevenuRatio"],
            type: "result" as const,
          },
        ],
      },
    ];

    // Helper function to determine the cell type based on data source and year
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const determineCellType = (row: any, year: string) => {
      // If it's a main result, always keep it as main-result
      if (row.type === "main-result") return "main-result";

      // Check if it's an input field
      if (row.type === "input") return "input";

      // Default: treat as calculated result
      return "result";
    };

    // Helper function to format values based on the row type
    const formatRowValue = (value: any, row: RowDefinition) => {
      if (value === null || value === undefined) return "";

      // Special handling for percentage fields
      if (
        row.key === "netProfitPercentage" ||
        row.key === "costRevenueRatio" ||
        row.key === "taxRate"
      ) {
        return value === 0 ? "-" : `${(value * 100).toFixed(1)}%`;
      }

      // Special handling for IRR
      if (row.key === "irr") {
        const irrValue = value;
        return irrValue === 0 ? "-" : `${irrValue.toFixed(1)}%`;
      }

      return formatValue(value, templateMetadata?.numberFormat);
    };

    // Helper function to get value from nested path
    const getValueFromPath = (obj: any, path: string[], index?: number) => {
      let current = obj;
      for (let i = 0; i < path.length; i++) {
        const key = path[i];
        if (current && current[key] !== undefined) {
          current = current[key];
        } else {
          return null;
        }
      }

      // If it's an array and we have an index, return the specific index
      if (Array.isArray(current) && index !== undefined) {
        return current[index] || null;
      }

      return current;
    };

    // Prepare data for the table
    const data = useMemo(() => {
      const rows: any[] = [];

      sections.forEach((section) => {
        // Add section header
        rows.push({
          type: "section-header",
          title: section.title,
        });

        // Add rows for this section
        section.rows.forEach((row: RowDefinition) => {
          if (row.isSingleValue) {
            // For single values (IRR, Total Amortization), show value only in first column
            const value = getValueFromPath(
              financialPerformanceStatement,
              row.path
            );

            rows.push({
              label: row.label,
              type: row.type,
              ...allYears.reduce((acc, year, index) => {
                if (index === 0) {
                  acc[year] = formatRowValue(value, row);
                } else {
                  acc[year] = null; // Empty for other years
                }
                return acc;
              }, {} as Record<string, any>),
            });
          } else {
            // For array values
            const values = allYears.map((year, yearIndex) => {
              // Handle expenses and costs specially
              if (row.path.includes("expenses") || row.path.includes("costs")) {
                const itemType = row.path[1]; // 'expenses' or 'costs'
                const itemIndex = parseInt(row.path[2]);
                const items =
                  financialPerformanceStatement?.input?.[itemType] || [];

                if (items[itemIndex] && items[itemIndex].values) {
                  return items[itemIndex].values[yearIndex] || null;
                }
                return null;
              }

              // Handle regular array values
              const arrayValue = getValueFromPath(
                financialPerformanceStatement,
                row.path
              );
              if (Array.isArray(arrayValue)) {
                return arrayValue[yearIndex] || null;
              }

              return null;
            });

            rows.push({
              label: row.label,
              type: row.type,
              path: row.path,
              ...allYears.reduce((acc, year, index) => {
                acc[year] = formatRowValue(values[index], row);
                return acc;
              }, {} as Record<string, any>),
            });
          }
        });
      });

      return rows;
    }, [
      financialPerformanceStatement?.input,
      financialPerformanceStatement?.output,
      forecastingYears,
    ]);

    // Create columns for the table
    const columns = useMemo(() => {
      const cols = [
        {
          accessorKey: "label",
          header: "Year",
          cell: (info: any) => info.getValue(),
        },
      ];

      allYears.forEach((year) => {
        cols.push({
          accessorKey: year,
          header: year + "F", // All years are forecast for feasibility model
          cell: (info: any) => {
            const row = info.row.original as any;
            if (!row.type || row.type === "section-header") return null;
            return info.getValue();
          },
        });
      });

      return cols;
    }, [forecastingYears, templateMetadata?.numberFormat]);

    // Create table instance
    const table = useReactTable({
      data,
      columns,
      getCoreRowModel: getCoreRowModel(),
    });

    return (
      <>
        <Card className="mb-6 border rounded-lg overflow-hidden">
          <CardContent className="p-0">
            {/* Header */}
            <div className="bg-white p-6 border-b border-[#f1f2f4]">
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-[#000000] leading-[32px]">
                  Financial Performance
                </h3>
                <p className="text-sm italic text-[#5a6673] leading-[20px]">
                  All figures in{" "}
                  {templateMetadata?.currency?.toUpperCase() || "USD"}{" "}
                  {templateMetadata?.numberFormat || "thousands"}
                </p>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <tr key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <th
                          key={header.id}
                          className={cn(
                            "px-6 py-3 bg-[#02211F] text-white text-start font-medium text-[16px] leading-[20px]",
                            {
                              "text-[#EDFCB7]":
                                header.column.columnDef.header &&
                                typeof header.column.columnDef.header ===
                                  "string" &&
                                header.column.columnDef.header.endsWith("F"),
                            }
                          )}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {table.getRowModel().rows.map((row) => {
                    // Section header styling
                    if (row.original.type === "section-header") {
                      return (
                        <tr key={row.id}>
                          <td
                            colSpan={columns.length}
                            className="bg-[#ecefef] py-3.5 px-6 font-medium text-[14px] leading-[20px] text-[#434d56]"
                          >
                            {row.original.title}
                          </td>
                        </tr>
                      );
                    }

                    // Regular rows
                    return (
                      <tr key={row.id}>
                        {/* Label cell */}
                        <td
                          className={cn(
                            "px-6 py-3 text-left font-medium text-[16px] leading-[20px] text-[#434d56]",
                            {
                              "font-bold": ["result", "main-result"].includes(
                                row.original.type
                              ),
                              "bg-[#CEEDEB]":
                                row.original.type === "main-result",
                            }
                          )}
                        >
                          {row.original.label}
                        </td>

                        {/* Value cells */}
                        {allYears.map((year) => (
                          <TableCell
                            key={year}
                            value={row.original[year] || ""}
                            type={determineCellType(row.original, year)}
                          />
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </>
    );
  }
);
