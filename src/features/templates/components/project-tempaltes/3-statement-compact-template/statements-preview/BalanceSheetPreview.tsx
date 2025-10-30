import React, { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import { TableCell } from "../table-cell";
import { formatValue } from "@/features/templates/components/utils/number-format";
import { cn } from "@/lib/utils";

interface BalanceSheetPreviewProps {
  balanceSheet: any;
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

export const BalanceSheetPreview = React.memo(function BalanceSheetPreview({
  balanceSheet,
  templateMetadata,
  historicalYears,
  forecastingYears,
}: BalanceSheetPreviewProps) {
  const allYears = [...historicalYears, ...forecastingYears];

  // Helper function to check if statement has data
  const hasStatementData = (statement: any) => {
    return (
      statement && statement.input && Object.keys(statement.input).length > 0
    );
  };

  // Define sections for the balance sheet
  const sections = [
    {
      title: "ASSETS",
      rows: [
        {
          key: "cash",
          label: "Cash",
          path: ["output", "cash"],
          type: "result" as const,
        },
        {
          key: "accountsReceivable",
          label: "Accounts Receivable",
          path: ["output", "accountsReceivable"],
          type: "result" as const,
        },
        {
          key: "inventory",
          label: "Inventory",
          path: ["output", "inventory"],
          type: "result" as const,
        },
        {
          key: "propertyPlantEquipment",
          label: "Property, Plant & Equipment",
          path: ["output", "propertyPlanAndEquipment"],
          type: "result" as const,
        },
        {
          key: "totalAssets",
          label: "Total Assets",
          path: ["output", "totalAssets"],
          type: "main-result" as const,
        },
      ],
    },
    {
      title: "LIABILITIES",
      rows: [
        {
          key: "accountsPayable",
          label: "Accounts Payable",
          path: ["output", "accountsPayable"],
          type: "result" as const,
        },
        {
          key: "lineOfCredit",
          label: "Line of Credit",
          path: ["output", "lineOfCredit"],
          type: "result" as const,
        },
        {
          key: "termLoan",
          label: "Term Loan",
          path: ["output", "termLoan"],
          type: "result" as const,
        },
        {
          key: "deferredTax",
          label: "Deferred Taxes",
          path: ["output", "deferredTax"],
          type: "result" as const,
        },
        {
          key: "totalLiabilities",
          label: "Total Liabilities",
          path: ["output", "totalLiabilities"],
          type: "main-result" as const,
        },
      ],
    },
    {
      title: "EQUITY",
      rows: [
        {
          key: "equityCapital",
          label: "Equity Capital",
          path: ["output", "equityCapital"],
          type: "result" as const,
        },
        {
          key: "retainedEarnings",
          label: "Retained Earnings",
          path: ["output", "retainedEarnings"],
          type: "result" as const,
        },
        {
          key: "shareholdersEquity",
          label: "Shareholders' Equity",
          path: ["output", "shareholdersEquity"],
          type: "main-result" as const,
        },
        {
          key: "totalLiabilitiesAndEquity",
          label: "Total Liabilities & Equity",
          path: ["output", "totalLiabilitiesAndEquity"],
          type: "main-result" as const,
        },
      ],
    },
  ];

  // Helper function to determine the cell type based on data source and year
  const determineCellType = (row: any, year: string) => {
    // If it's a main result, always keep it as main-result
    if (row.type === "main-result") return "main-result";

    // For historical years, check if this field exists in the input object
    if (historicalYears.includes(year)) {
      // Get field name from output path
      const fieldName = row.path[1];
      const yearIndex = allYears.indexOf(year);

      // If input has this field and value exists for this year
      if (
        balanceSheet.input &&
        balanceSheet.input[fieldName] &&
        balanceSheet.input[fieldName][yearIndex] !== undefined
      ) {
        return "input";
      }
    }

    // Default: treat as calculated result
    return "result";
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
        const values = allYears.map((year, yearIndex) => {
          const pathCopy = [...row.path];
          const lastPart = pathCopy.pop() as string;
          const obj = pathCopy.reduce(
            (acc, curr) => (acc && acc[curr] ? acc[curr] : {}),
            balanceSheet
          );
          return obj && obj[lastPart] ? obj[lastPart][yearIndex] : null;
        });

        rows.push({
          label: row.label,
          type: row.type,
          path: row.path,
          ...allYears.reduce((acc, year, index) => {
            acc[year] = values[index];
            return acc;
          }, {} as Record<string, any>),
        });
      });
    });

    return rows;
  }, [
    balanceSheet?.input,
    balanceSheet?.output,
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
  if (!balanceSheet || !hasStatementData(balanceSheet)) return null;

  return (
    <Card className="mb-6 border rounded-lg overflow-hidden">
      <CardContent className="p-0">
        {/* Header */}
        <div className="bg-white p-6 border-b border-[#f1f2f4]">
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-[#000000] leading-[32px]">
              Balance Sheet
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
                          "bg-[#CEEDEB]": row.original.type === "main-result",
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
  );
});
