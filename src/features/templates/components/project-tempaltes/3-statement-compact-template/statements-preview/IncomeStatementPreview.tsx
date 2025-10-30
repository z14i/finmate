import React, { useMemo } from "react";
// import { HelpCircle } from "lucide-react"; // Commented out as unused
import { Card, CardContent } from "@/components/ui/card";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import { TableCell } from "../table-cell";
import { formatValue } from "@/features/templates/components/utils/number-format";
import { cn } from "@/lib/utils";

interface IncomeStatementPreviewProps {
  incomeStatement: any;
  templateMetadata: any;
  historicalYears: string[];
  forecastingYears: string[];
}

// Define row types for better TypeScript support
interface RowDefinition {
  key: string;
  label: string;
  path: string[];
  type: "input" | "result" | "main-result";
}

export const IncomeStatementPreview = React.memo(
  function IncomeStatementPreview({
    incomeStatement,
    templateMetadata,
    historicalYears,
    forecastingYears,
  }: IncomeStatementPreviewProps) {
    const allYears = [...historicalYears, ...forecastingYears];

    // Helper function to check if statement has data
    const hasStatementData = (statement: any) => {
      return (
        statement && statement.input && Object.keys(statement.input).length > 0
      );
    };

    // Define sections for the income statement
    const sections = [
      {
        title: "Revenue & COGS Forecast",
        rows: [
          {
            key: "revenue",
            label: "Revenue",
            path: ["input", "revenue"],
            type: "input" as const,
          },
          {
            key: "cogs",
            label: "Cost of Goods Sold (COGS)",
            path: ["input", "cogs"],
            type: "input" as const,
          },
          {
            key: "grossProfit",
            label: "Gross Profit",
            path: ["output", "grossProfit"],
            type: "result" as const,
          },
        ],
      },
      {
        title: "OPEX & EBITDA Forecast",
        rows: [
          {
            key: "sga",
            label: "SG&A",
            path: ["input", "sga"],
            type: "input" as const,
          },
          {
            key: "otherExpenses",
            label: "Other Expenses",
            path: ["input", "otherExpenses"],
            type: "input" as const,
          },
          {
            key: "ebitda",
            label: "EBITDA",
            path: ["output", "ebitda"],
            type: "result" as const,
          },
        ],
      },
      {
        title: "Depreciation & Operating Profit (EBIT)",
        rows: [
          {
            key: "depreciation",
            label: "Depreciation",
            path: ["input", "depreciation"],
            type: "input" as const,
          },
          {
            key: "ebit",
            label: "EBIT",
            path: ["output", "ebit"],
            type: "result" as const,
          },
        ],
      },
      {
        title: "Interest Expense & Pre-Tax Profit",
        rows: [
          {
            key: "interestExpense",
            label: "Interest Expense",
            path: ["input", "interestExpense"],
            type: "input" as const,
          },
          {
            key: "ebt",
            label: "EBT",
            path: ["output", "ebt"],
            type: "result" as const,
          },
        ],
      },
      {
        title: "Tax Calculation",
        rows: [
          {
            key: "currentTax",
            label: "Current Tax",
            path: ["input", "currentTax"],
            type: "input" as const,
          },
          {
            key: "deferredTax",
            label: "Deferred Tax",
            path: ["input", "deferredTax"],
            type: "input" as const,
          },
          {
            key: "totalTax",
            label: "Total Tax",
            path: ["output", "totalTax"],
            type: "result" as const,
          },
          {
            key: "netIncome",
            label: "Net Income",
            path: ["output", "netIncome"],
            type: "main-result" as const,
          },
        ],
      },
    ];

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
          const values = allYears.map((year, yearIndex) => {
            const pathCopy = [...row.path];
            const lastPart = pathCopy.pop() as string;
            const obj = pathCopy.reduce(
              (acc, curr) => (acc && acc[curr] ? acc[curr] : {}),
              incomeStatement
            );
            return obj && obj[lastPart] ? obj[lastPart][yearIndex] : null;
          });

          rows.push({
            label: row.label,
            type: row.type,
            ...allYears.reduce((acc, year, index) => {
              acc[year] = values[index];
              return acc;
            }, {} as Record<string, any>),
          });
        });
      });

      return rows;
    }, [
      incomeStatement?.input,
      incomeStatement?.output,
      historicalYears,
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

      allYears.forEach((year, index) => {
        cols.push({
          accessorKey: year,
          header: year + (index >= historicalYears.length ? "F" : "A"),
          cell: (info: any) => {
            const row = info.row.original as any;
            if (!row.type || row.type === "section-header") return null;
            return formatValue(info.getValue(), templateMetadata?.numberFormat);
          },
        });
      });

      return cols;
    }, [historicalYears, forecastingYears, templateMetadata?.numberFormat]);

    // Create table instance
    const table = useReactTable({
      data,
      columns,
      getCoreRowModel: getCoreRowModel(),
    });

    // Skip if no data (after hooks are called)
    if (!incomeStatement || !hasStatementData(incomeStatement)) return null;

    return (
      <>
        <Card className="mb-6 border rounded-lg overflow-hidden">
          <CardContent className="p-0">
            {/* Header */}
            <div className="bg-white p-6 border-b border-[#f1f2f4]">
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-[#000000] leading-[32px]">
                  Income Statement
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
                            value={formatValue(
                              row.original[year],
                              templateMetadata?.numberFormat
                            )}
                            type={(row.original as any).type}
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
