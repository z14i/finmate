import React, { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import { TableCell } from "../../3-statement-compact-template/table-cell";
import { formatValue } from "@/features/templates/components/utils/number-format";
import { cn } from "@/lib/utils";

interface RevenueCapexAssumptionsPreviewProps {
  revenueCapexStatement: any;
  templateMetadata: any;
  forecastingYears: string[];
}

// Define row types for better TypeScript support
interface RowDefinition {
  key: string;
  label: string;
  path: string[];
  type: "input" | "result" | "main-result";
  isSingleValue?: boolean; // For values that appear only once
  isPercentage?: boolean; // For percentage values
}

export const RevenueCapexAssumptionsPreview = React.memo(
  function RevenueCapexAssumptionsPreview({
    revenueCapexStatement,
    templateMetadata,
    forecastingYears,
  }: RevenueCapexAssumptionsPreviewProps) {
    const allYears = [...forecastingYears];

    // Helper function to check if statement has data
    const hasStatementData = (statement: any) => {
      return (
        statement && statement.input && Object.keys(statement.input).length > 0
      );
    };

    // Helper function to get product scenario rows dynamically
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const getProductScenarioRows = () => {
      const productsScenarios =
        revenueCapexStatement?.output?.productsScenarios || [];
      const rows: RowDefinition[] = [];

      productsScenarios.forEach((product: any, index: number) => {
        rows.push(
          {
            key: `product_${index}_best`,
            label: `Best Scenario`,
            path: [
              "output",
              "productsScenarios",
              index.toString(),
              "projectedBestScenarios",
            ],
            type: "result" as const,
          },
          {
            key: `product_${index}_normal`,
            label: `Normal Scenario`,
            path: [
              "output",
              "productsScenarios",
              index.toString(),
              "projectedNormalScenarios",
            ],
            type: "result" as const,
          },
          {
            key: `product_${index}_worst`,
            label: `Worst Scenario`,
            path: [
              "output",
              "productsScenarios",
              index.toString(),
              "projectedWorstScenarios",
            ],
            type: "result" as const,
          }
        );
      });

      return rows;
    };

    // Helper function to get product revenue rows dynamically
    const getProductRevenueRows = () => {
      const productsScenarios =
        revenueCapexStatement?.output?.productsScenarios || [];
      const rows: RowDefinition[] = [];

      // Add individual product revenue rows
      productsScenarios.forEach((product: any, index: number) => {
        rows.push({
          key: `product_${index}_revenue`,
          label: `${product.productName || `Product ${index + 1}`} Revenue`,
          path: ["output", "productsScenarios", index.toString(), "revenue"],
          type: "result" as const,
        });
      });

      // Add total revenue row
      rows.push({
        key: "totalProductsRevenues",
        label: "Total Products Revenues",
        path: ["output", "totalProductsRevenues"],
        type: "main-result" as const,
      });

      return rows;
    };

    // Helper function to get product sections dynamically
    const getProductSections = () => {
      const productsScenarios =
        revenueCapexStatement?.output?.productsScenarios || [];
      return productsScenarios.map((product: any, index: number) => ({
        title: product.productName || `PRODUCT ${index + 1}`,
        rows: [
          {
            key: `product_${index}_best`,
            label: `Best Scenario`,
            path: [
              "output",
              "productsScenarios",
              index.toString(),
              "projectedBestScenarios",
            ],
            type: "result" as const,
          },
          {
            key: `product_${index}_normal`,
            label: `Normal Scenario`,
            path: [
              "output",
              "productsScenarios",
              index.toString(),
              "projectedNormalScenarios",
            ],
            type: "result" as const,
          },
          {
            key: `product_${index}_worst`,
            label: `Worst Scenario`,
            path: [
              "output",
              "productsScenarios",
              index.toString(),
              "projectedWorstScenarios",
            ],
            type: "result" as const,
          },
        ],
      }));
    };

    // Define sections for the revenue & capex assumptions
    const sections = [
      {
        title: "CAPEX AMORTIZATION",
        rows: [
          {
            key: "openingCapex",
            label: "Opening CapEx",
            path: ["output", "openingCapex"],
            type: "result" as const,
          },
          {
            key: "amortization",
            label: "Amortization",
            path: ["output", "amortization"],
            type: "result" as const,
          },
          {
            key: "endingValue",
            label: "Ending Value",
            path: ["output", "endingValue"],
            type: "result" as const,
          },
        ],
      },
      ...getProductSections(),
      {
        title: "REVENUE",
        rows: getProductRevenueRows(),
      },
      {
        title: "AVERAGE PRODUCT PRICES",
        rows: [
          {
            key: "avgProductPrices",
            label: "Average Product Prices",
            path: ["output", "avgProductPrices"],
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
      if (row.isPercentage) {
        return value === 0 ? "-" : `${(value * 100).toFixed(1)}%`;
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
          // For array values
          const values = allYears.map((year, yearIndex) => {
            // Handle product scenarios specially
            if (row.path.includes("productsScenarios")) {
              const productIndex = parseInt(row.path[2]);
              const productsScenarios =
                revenueCapexStatement?.output?.productsScenarios || [];
              const product = productsScenarios[productIndex];

              if (product) {
                const fieldName = row.path[3]; // The field name like 'projectedBestScenarios', etc.
                const fieldValue = product[fieldName];

                if (Array.isArray(fieldValue)) {
                  return fieldValue[yearIndex] || null;
                }
                return fieldValue || null;
              }
              return null;
            }

            // Handle regular array values
            const arrayValue = getValueFromPath(
              revenueCapexStatement,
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
        });
      });

      return rows;
    }, [
      revenueCapexStatement?.input,
      revenueCapexStatement?.output,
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

    // Skip if no data (after hooks are called)
    if (!revenueCapexStatement || !hasStatementData(revenueCapexStatement))
      return null;

    return (
      <>
        <Card className="mb-6 border rounded-lg overflow-hidden">
          <CardContent className="p-0">
            {/* Header */}
            <div className="bg-white p-6 border-b border-[#f1f2f4]">
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-[#000000] leading-[32px]">
                  Revenue & CapEx Assumptions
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
