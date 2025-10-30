import React, { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  useReactTable,
  getCoreRowModel,
  // flexRender, // Commented out as unused
} from "@tanstack/react-table";
// import { TableCell } from "../../3-statement-compact-template/table-cell"; // Commented out as unused
import { formatValue } from "@/features/templates/components/utils/number-format";
import { cn } from "@/lib/utils";

interface FinancialPerformanceQuarterlyPreviewProps {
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

export const FinancialPerformanceQuarterlyPreview = React.memo(
  function FinancialPerformanceQuarterlyPreview({
    financialPerformanceStatement,
    templateMetadata,
    forecastingYears,
  }: FinancialPerformanceQuarterlyPreviewProps) {
    // Helper function to check if statement has data
    const hasStatementData = (statement: any) => {
      return (
        statement && statement.input && Object.keys(statement.input).length > 0
      );
    };

    // Generate quarterly periods from the columns in the API response
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const quarterlyPeriods =
      financialPerformanceStatement?.input?.columns || [];

    // Generate year-quarter structure for hierarchical headers
    const yearQuarterStructure = useMemo(() => {
      const structure: { year: string; quarters: string[] }[] = [];
      const quarters = ["Q1", "Q2", "Q3", "Q4"];

      forecastingYears.forEach((year) => {
        structure.push({
          year,
          quarters: quarters.map((q) => `${year} ${q}`),
        });
      });

      return structure;
    }, [forecastingYears]);

    // Flatten the quarters for data access
    const allQuarters = useMemo(() => {
      return yearQuarterStructure.flatMap((yearData) => yearData.quarters);
    }, [yearQuarterStructure]);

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
    const determineCellType = (row: any, quarter: string) => {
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
              ...allQuarters.reduce(
                (acc: any, quarter: string, index: number) => {
                  if (index === 0) {
                    acc[quarter] = formatRowValue(value, row);
                  } else {
                    acc[quarter] = null; // Empty for other quarters
                  }
                  return acc;
                },
                {}
              ),
            });
          } else {
            // For array values
            const values = allQuarters.map(
              (quarter: string, quarterIndex: number) => {
                // Handle expenses and costs specially
                if (
                  row.path.includes("expenses") ||
                  row.path.includes("costs")
                ) {
                  const itemType = row.path[1]; // 'expenses' or 'costs'
                  const itemIndex = parseInt(row.path[2]);
                  const items =
                    financialPerformanceStatement?.input?.[itemType] || [];

                  if (items[itemIndex] && items[itemIndex].values) {
                    return items[itemIndex].values[quarterIndex] || null;
                  }
                  return null;
                }

                // Handle regular array values
                const arrayValue = getValueFromPath(
                  financialPerformanceStatement,
                  row.path
                );
                if (Array.isArray(arrayValue)) {
                  return arrayValue[quarterIndex] || null;
                }

                return null;
              }
            );

            rows.push({
              label: row.label,
              type: row.type,
              path: row.path,
              ...allQuarters.reduce(
                (acc: any, quarter: string, index: number) => {
                  acc[quarter] = formatRowValue(values[index], row);
                  return acc;
                },
                {}
              ),
            });
          }
        });
      });

      return rows;
    }, [
      financialPerformanceStatement?.input,
      financialPerformanceStatement?.output,
      allQuarters,
    ]);

    // Create columns for the table
    const columns = useMemo(() => {
      const cols = [
        {
          accessorKey: "label",
          header: "Forecast Period",
          cell: (info: any) => info.getValue(),
        },
      ];

      allQuarters.forEach((quarter: string) => {
        cols.push({
          accessorKey: quarter,
          header: quarter,
          cell: (info: any) => {
            const row = info.row.original as any;
            if (!row.type || row.type === "section-header") return null;
            return info.getValue();
          },
        });
      });

      return cols;
    }, [allQuarters, templateMetadata?.numberFormat]);

    // Create table instance
    const table = useReactTable({
      data,
      columns,
      getCoreRowModel: getCoreRowModel(),
    });

    // Skip if no data (after hooks are called)
    if (
      !financialPerformanceStatement ||
      !hasStatementData(financialPerformanceStatement)
    )
      return null;

    return (
      <>
        <Card className="mb-6 border rounded-lg overflow-hidden">
          <CardContent className="p-0">
            {/* Header */}
            <div className="bg-white p-6 border-b border-[#f1f2f4]">
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-[#000000] leading-[32px]">
                  Financial Performance (Quarterly)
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
                {/* Hierarchical Header */}
                <thead>
                  {/* Year headers row */}
                  <tr>
                    <th
                      className="px-6 py-3 bg-[#02211F] text-white text-start font-medium text-[16px] leading-[20px]"
                      rowSpan={2}
                    >
                      Forecast Period
                    </th>
                    {yearQuarterStructure.map((yearData) => (
                      <th
                        key={yearData.year}
                        colSpan={4}
                        className="px-6 py-3 bg-[#02211F] text-white text-center font-medium text-[16px] leading-[20px] border-l border-[#1a4540]"
                      >
                        {yearData.year}
                      </th>
                    ))}
                  </tr>
                  {/* Quarter headers row */}
                  <tr>
                    {yearQuarterStructure.map((yearData) =>
                      yearData.quarters.map((quarter, qIndex) => (
                        <th
                          key={quarter}
                          className={cn(
                            "px-6 py-3 bg-[#02211F] text-[#EDFCB7] text-center font-medium text-[16px] leading-[20px]",
                            {
                              "border-l border-[#1a4540]": qIndex === 0,
                            }
                          )}
                        >
                          Q{qIndex + 1}
                        </th>
                      ))
                    )}
                  </tr>
                </thead>
                <tbody>
                  {table.getRowModel().rows.map((row) => {
                    // Section header styling
                    if (row.original.type === "section-header") {
                      return (
                        <tr key={row.id}>
                          <td
                            colSpan={1 + allQuarters.length}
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
                        {allQuarters.map((quarter: string, qIndex: number) => {
                          const yearIndex = Math.floor(qIndex / 4);
                          const quarterInYear = qIndex % 4;
                          const isFirstQuarterOfYear = quarterInYear === 0;

                          return (
                            <td
                              key={quarter}
                              className={cn(
                                "px-6 py-3 text-right text-[16px] leading-[20px] whitespace-pre",
                                {
                                  "border-l-2 border-[#1a4540]":
                                    isFirstQuarterOfYear && yearIndex > 0,
                                  "bg-[#CEEDEB] text-[#02211F] font-bold":
                                    determineCellType(row.original, quarter) ===
                                    "main-result",
                                  "text-[#155E75]":
                                    determineCellType(row.original, quarter) ===
                                    "result",
                                  "text-[#0AA49D]":
                                    determineCellType(row.original, quarter) ===
                                    "input",
                                  "bg-white":
                                    determineCellType(row.original, quarter) ===
                                    "input",
                                }
                              )}
                            >
                              {row.original[quarter] || ""}
                            </td>
                          );
                        })}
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
