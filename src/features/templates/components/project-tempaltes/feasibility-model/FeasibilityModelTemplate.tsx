"use client";

import ProjectTemplateWrapper from "@/features/templates/components/ProjectTemplateWrapper";
import { useFinancial } from "@/features/templates/hooks/use-financial";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  FeasibilityConfigureModule,
  type FeasibilityConfigureModuleRef,
} from "@/features/templates/components/project-tempaltes/feasibility-model/configure-module";
import {
  RevenueCapexAssumptionsModule,
  type RevenueCapexAssumptionsModuleRef,
} from "@/features/templates/components/project-tempaltes/feasibility-model/revenue-capex-assumptions-module";
import {
  FinancialPerformanceModule,
  type FinancialPerformanceModuleRef,
} from "@/features/templates/components/project-tempaltes/feasibility-model/financial-performance-module";
import { StatementWrapper } from "@/features/templates/components/statement-wrapper";
import { Button } from "@/components/ui/button";
import { Download, Scaling } from "lucide-react"; // HelpCircle removed as unused
import { useParams } from "next/navigation";
import { useProjects } from "@/features/projects/hooks/use-project";
import { pdf } from "@react-pdf/renderer";
import FeasibilityModelPDF from "@/components/pdf/FeasibilityModelPDF";
import { findStatementByType } from "@/config/moduleConfig";
import { RevenueCapexAssumptionsPreview } from "./statements-preview/RevenueCapexAssumptionsPreview";
import { FinancialPerformancePreview } from "./statements-preview/FinancialPerformancePreview";
import { FinancialPerformanceQuarterlyPreview } from "./statements-preview/FinancialPerformanceQuarterlyPreview";
import * as XLSX from "xlsx-js-style";
import { saveAs } from "file-saver";

interface FeasibilityModelTemplateProps {
  isPreviewHidden: boolean;
}

export default function FeasibilityModelTemplate({
  isPreviewHidden,
}: FeasibilityModelTemplateProps) {
  const params = useParams();
  const templateId = params.templateId as string;
  const [isLeftChildrenHidden, setIsLeftChildrenHidden] = useState(false);
  const hideLeftchildren = () => {
    setIsLeftChildrenHidden((prev) => !prev);
  };

  // Get fresh data from RTK Query (with automatic caching and invalidation)
  const { useFetchProjectTemplateQuery } = useProjects();
  const {
    data: freshTemplateData,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    isLoading,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    isFetching,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    isError,
  } = useFetchProjectTemplateQuery(templateId);

  // UI state from Redux - now template-agnostic
  const {
    forecastingYears,
    moduleStatuses,
    initializeFromAPIResponse,
    templateConfig,
    goToNextStep,
    initializeYearsFromConfig,
    currentStep,
  } = useFinancial(freshTemplateData);

  // Use fresh data from RTK Query instead of Redux selectors
  const templateMetadata = freshTemplateData?.reportSettings || null;

  // Wrapper function to adapt the standard initializeYearsFromConfig for feasibility model
  const initializeFeasibilityYears = (
    baseYear: number,
    forecastingPeriod: number
  ) => {
    // Call the standard function with historicalPeriod = 0 for feasibility model
    initializeYearsFromConfig(baseYear, 0, forecastingPeriod);
  };

  // Load data from API if available - SINGLE SOURCE OF TRUTH
  useEffect(() => {
    if (freshTemplateData) {
      initializeFromAPIResponse(freshTemplateData);
    }
  }, [freshTemplateData, initializeFromAPIResponse]);

  // References to the module components
  const configureModuleRef = useRef<FeasibilityConfigureModuleRef>(null);
  const revenueCapexAssumptionsRef =
    useRef<RevenueCapexAssumptionsModuleRef>(null);
  const financialPerformanceRef = useRef<FinancialPerformanceModuleRef>(null);

  // Helper functions for API submission using utilities

  // Find statements dynamically using template configuration
  const statements = useMemo(() => {
    if (!freshTemplateData?.templateStatements || !templateConfig) return {};
    const statementMap: Record<string, any> = {};

    // Map each statement by its module key
    Object.entries(templateConfig.statementModuleMap).forEach(
      ([slug, moduleKey]) => {
        const statement = findStatementByType(
          freshTemplateData.templateStatements as any[],
          slug
        );
        if (statement) {
          statementMap[moduleKey] = statement;
        }
      }
    );

    return statementMap;
  }, [freshTemplateData?.templateStatements, templateConfig]);

  // Get module keys dynamically from template configuration
  const revenueCapexModuleKey =
    templateConfig?.statementModuleMap["revenue-capex-assumptions"] ||
    "revenueCapexAssumptions";
  const financialPerformanceModuleKey =
    templateConfig?.statementModuleMap["financial-performance"] ||
    "financialPerformance";

  // For feasibility model, extract specific statements using dynamic keys
  const revenueCapexAssumptions = statements[revenueCapexModuleKey] || null;
  const financialPerformance =
    statements[financialPerformanceModuleKey] || null;

  // Function to check if a statement has data
  const hasStatementData = (statement: any) => {
    return (
      statement && statement.input && Object.keys(statement.input).length > 0
    );
  };

  // Helper function to safely get module status
  const getModuleStatus = (moduleKey: string) => {
    return (
      moduleStatuses[moduleKey] || {
        isCompleted: false,
        isUnlocked: false,
        completionPercentage: 0,
      }
    );
  };

  // PDF export function
  const downloadPDFStatements = async () => {
    try {
      if (
        !hasStatementData(revenueCapexAssumptions) &&
        !hasStatementData(financialPerformance)
      ) {
        console.log("No statements available for PDF export");
        return;
      }

      const blob = await pdf(
        <FeasibilityModelPDF
          revenueCapexStatement={revenueCapexAssumptions}
          financialPerformanceStatement={financialPerformance}
          templateMetadata={templateMetadata || undefined}
          forecastingYears={forecastingYears}
        />
      ).toBlob();

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const projectName = freshTemplateData?.name || "Feasibility Model";
      a.href = url;
      a.download = `${projectName} - Feasibility Analysis.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading PDF:", error);
    }
  };

  // Enhanced XLSX export that preserves HTML table structure
  const downloadExcelStatements = async () => {
    try {
      console.log("Starting structured XLSX export...");

      // Create a new workbook
      const workbook = XLSX.utils.book_new();

      // Export Revenue & CapEx with exact HTML structure
      if (hasStatementData(revenueCapexAssumptions)) {
        await exportTableToSheet(
          workbook,
          "revenue-capex-preview",
          "Revenue & CapEx Assumptions"
        );
      }

      // Export Financial Performance with exact HTML structure
      if (hasStatementData(financialPerformance)) {
        const sheetName =
          templateMetadata?.periodType === "quarters"
            ? "Financial Performance (Q)"
            : "Financial Performance";
        await exportTableToSheet(
          workbook,
          "financial-performance-preview",
          sheetName
        );
      }

      // If no data, create empty sheet
      if (
        !hasStatementData(revenueCapexAssumptions) &&
        !hasStatementData(financialPerformance)
      ) {
        const emptySheet = XLSX.utils.aoa_to_sheet([
          ["No data available for export"],
        ]);
        XLSX.utils.book_append_sheet(workbook, emptySheet, "Report");
      }

      // Generate and download XLSX file with styling
      const excelBuffer = XLSX.write(workbook, {
        bookType: "xlsx",
        type: "array",
        cellStyles: true, // Enable cell styling for colors and formatting
      });
      const blob = new Blob([excelBuffer], {
        type: "application/octet-stream",
      });
      const projectName = freshTemplateData?.name || "Feasibility Model";
      const fileName = `${projectName} - Feasibility Analysis.xlsx`;
      saveAs(blob, fileName);

      console.log("Structured XLSX export completed successfully");
    } catch (error) {
      console.error("Error generating structured XLSX:", error);
    }
  };

  // Function to export HTML table to Excel sheet with exact structure
  const exportTableToSheet = async (
    workbook: XLSX.WorkBook,
    elementId: string,
    sheetName: string
  ) => {
    const element = document.getElementById(elementId);
    if (!element) {
      console.warn(`Element ${elementId} not found`);
      return;
    }

    try {
      // Find all tables in the element
      const tables = element.querySelectorAll("table");

      if (tables.length === 0) {
        console.warn(`No tables found in ${elementId}`);
        return;
      }

      // Convert tables to structured data
      const sheetData: any[][] = [];
      let currentRow = 0;

      tables.forEach((table, tableIndex) => {
        // Add table title/section if available with enhanced formatting
        const sectionTitle = findSectionTitle(table);
        if (sectionTitle) {
          sheetData[currentRow] = ["▎ " + sectionTitle.toUpperCase()];
          currentRow += 1;
          // Add empty row for spacing
          sheetData[currentRow] = [];
          currentRow += 1;
        }

        // Process table headers (including hierarchical quarterly headers)
        const headers = extractTableHeaders(table);
        headers.forEach((headerRow) => {
          sheetData[currentRow] = headerRow;
          currentRow += 1;
        });

        // Process table body
        const tbody = table.querySelector("tbody");
        if (tbody) {
          const rows = tbody.querySelectorAll("tr");
          rows.forEach((row) => {
            const cells = row.querySelectorAll("td, th");
            const rowData: any[] = [];

            cells.forEach((cell) => {
              const cellText = cell.textContent?.trim() || "";
              // Try to parse as number if it looks like one
              const numValue = parseFloat(cellText.replace(/[,\s]/g, ""));
              rowData.push(isNaN(numValue) ? cellText : numValue);
            });

            sheetData[currentRow] = rowData;
            currentRow += 1;
          });
        }

        // Add styled section separator between tables
        if (tableIndex < tables.length - 1) {
          sheetData[currentRow] = [];
          currentRow += 1;
          // Add a separator row
          sheetData[currentRow] = ["", "═".repeat(20), "", "", "", ""];
          currentRow += 2;
        }
      });

      // Create worksheet from data
      const worksheet = XLSX.utils.aoa_to_sheet(sheetData);

      // Apply styling to preserve visual structure
      applyWorksheetStyling(worksheet, sheetData);

      // Add the sheet to workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    } catch (error) {
      console.error(`Error processing table ${elementId}:`, error);
    }
  };

  // Extract hierarchical table headers (handles quarterly headers)
  const extractTableHeaders = (table: HTMLTableElement): any[][] => {
    const thead = table.querySelector("thead");
    if (!thead) return [];

    const headerRows: any[][] = [];
    const rows = thead.querySelectorAll("tr");

    rows.forEach((row) => {
      const cells = row.querySelectorAll("th, td");
      const rowData: any[] = [];

      cells.forEach((cell) => {
        const cellText = cell.textContent?.trim() || "";
        const colspan = parseInt(cell.getAttribute("colspan") || "1");

        // Add the cell value
        rowData.push(cellText);

        // Add empty cells for colspan
        for (let i = 1; i < colspan; i++) {
          rowData.push("");
        }
      });

      headerRows.push(rowData);
    });

    return headerRows;
  };

  // Find section title for a table
  const findSectionTitle = (table: HTMLTableElement): string | null => {
    // Look for section titles in various ways
    const container = table.closest(
      '[class*="statement"], [class*="preview"], [class*="section"]'
    );
    if (container) {
      // Look for heading elements
      const headings = container.querySelectorAll("h1, h2, h3, h4, h5, h6");
      if (headings.length > 0) {
        return headings[0].textContent?.trim() || null;
      }

      // Look for title attributes or data attributes
      const titleAttr =
        container.getAttribute("data-title") || container.getAttribute("title");
      if (titleAttr) return titleAttr;
    }

    // Look for preceding heading
    let current = table.previousElementSibling;
    while (current) {
      if (current.tagName.match(/^H[1-6]$/)) {
        return current.textContent?.trim() || null;
      }
      current = current.previousElementSibling;
    }

    return null;
  };

  // Apply advanced styling to worksheet with PDF-like colors and sections
  const applyWorksheetStyling = (worksheet: XLSX.WorkSheet, data: any[][]) => {
    if (!worksheet["!ref"]) return;

    const range = XLSX.utils.decode_range(worksheet["!ref"]);

    // Define color scheme matching PDF with full ARGB values for Excel compatibility
    const colors = {
      headerBg: "FF02211F", // Dark green header background
      headerText: "FFFFFFFF", // White text
      sectionBg: "FFECEFEF", // Light gray section background
      sectionTitleBg: "FFD1FAE5", // Light green section title background
      sectionText: "FF434D56", // Dark gray section text
      sectionTitleText: "FF065F46", // Dark green section title text
      mainResultBg: "FFCEEDEB", // Light teal main result background
      mainResultText: "FF02211F", // Dark green main result text
      inputText: "FF0AA49D", // Teal input text
      resultText: "FF155E75", // Dark cyan result text
      borderColor: "FFE5E7EB", // Light gray borders
      rowEven: "FFFFFFFF", // White even rows
      rowOdd: "FFF9FAFB", // Very light gray odd rows
    };

    // Set column widths
    const colWidths: any[] = [];
    for (let col = 0; col <= range.e.c; col++) {
      let maxWidth = 12;
      for (let row = 0; row <= range.e.r; row++) {
        const cell = data[row] && data[row][col];
        if (cell) {
          const cellLength = cell.toString().length;
          maxWidth = Math.max(maxWidth, Math.min(cellLength * 1.3, 35));
        }
      }
      colWidths.push({ width: maxWidth });
    }
    worksheet["!cols"] = colWidths;

    // Set row heights for better readability
    const rowHeights: any[] = [];
    for (let row = 0; row <= range.e.r; row++) {
      rowHeights.push({ hpt: 22 }); // Increased height
    }
    worksheet["!rows"] = rowHeights;

    // Apply cell styling
    for (let row = 0; row <= range.e.r; row++) {
      for (let col = 0; col <= range.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
        const cell = worksheet[cellAddress];

        if (cell) {
          const cellValue = data[row] && data[row][col];
          const cellText = String(cellValue || "").trim();

          // Skip empty cells
          if (!cellText) continue;

          // Detect cell type based on content and position
          const isHeader =
            row <= 1 || cellText.match(/^\d{4}$/) || cellText.match(/^Q[1-4]$/); // Year or Quarter headers
          const isSectionSeparator =
            cellText.includes("═") || cellText.includes("▎");
          const isSectionTitle =
            cellText.startsWith("▎") ||
            cellText.includes("CAPEX") ||
            cellText.includes("PRODUCT") ||
            cellText.includes("REVENUE") ||
            cellText.includes("AVERAGE") ||
            (cellText.toUpperCase() === cellText && cellText.length > 3);
          const isMainResult =
            cellText.includes("Total") ||
            cellText.includes("TOTAL") ||
            cellText.includes("Net Profit") ||
            cellText.includes("IRR");
          const isNumericData = typeof cellValue === "number" && col > 0;
          const isEvenRow = row % 2 === 0;

          let cellStyle: any = {
            border: {
              top: {
                style: "thin",
                color: { rgb: colors.borderColor.replace("FF", "") },
              },
              bottom: {
                style: "thin",
                color: { rgb: colors.borderColor.replace("FF", "") },
              },
              left: {
                style: "thin",
                color: { rgb: colors.borderColor.replace("FF", "") },
              },
              right: {
                style: "thin",
                color: { rgb: colors.borderColor.replace("FF", "") },
              },
            },
          };

          if (isHeader) {
            // Header styling (Year headers, Q1/Q2/Q3/Q4, etc.)
            cellStyle = {
              ...cellStyle,
              font: {
                bold: true,
                color: { rgb: colors.headerText.replace("FF", "") },
                sz: 11,
              },
              fill: {
                patternType: "solid",
                fgColor: { rgb: colors.headerBg.replace("FF", "") },
              },
              alignment: { horizontal: "center", vertical: "center" },
            };
          } else if (isSectionSeparator) {
            // Section separator styling
            cellStyle = {
              ...cellStyle,
              font: {
                bold: true,
                color: { rgb: colors.sectionText.replace("FF", "") },
                sz: 8,
              },
              fill: {
                patternType: "solid",
                fgColor: { rgb: colors.sectionBg.replace("FF", "") },
              },
              alignment: { horizontal: "center", vertical: "center" },
            };
          } else if (isSectionTitle) {
            // Section header styling (CAPEX AMORTIZATION, PRODUCT SCENARIOS, etc.)
            const isSpecialSection = cellText.startsWith("▎");
            cellStyle = {
              ...cellStyle,
              font: {
                bold: true,
                color: {
                  rgb: (isSpecialSection
                    ? colors.sectionTitleText
                    : colors.sectionText
                  ).replace("FF", ""),
                },
                sz: isSpecialSection ? 12 : 10,
              },
              fill: {
                patternType: "solid",
                fgColor: {
                  rgb: (isSpecialSection
                    ? colors.sectionTitleBg
                    : colors.sectionBg
                  ).replace("FF", ""),
                },
              },
              alignment: { horizontal: "left", vertical: "center" },
            };
          } else if (isMainResult) {
            // Main result rows styling (highlighted results)
            cellStyle = {
              ...cellStyle,
              font: {
                bold: true,
                color: { rgb: colors.mainResultText.replace("FF", "") },
                sz: 10,
              },
              fill: {
                patternType: "solid",
                fgColor: { rgb: colors.mainResultBg.replace("FF", "") },
              },
              alignment: {
                horizontal: col === 0 ? "left" : "right",
                vertical: "center",
              },
            };
          } else if (col === 0) {
            // Label column styling
            cellStyle = {
              ...cellStyle,
              font: {
                color: { rgb: colors.sectionText.replace("FF", "") },
                sz: 9,
              },
              fill: {
                patternType: "solid",
                fgColor: {
                  rgb: (isEvenRow ? colors.rowEven : colors.rowOdd).replace(
                    "FF",
                    ""
                  ),
                },
              },
              alignment: { horizontal: "left", vertical: "center" },
            };
          } else if (isNumericData) {
            // Numeric data styling - distinguish inputs from results
            const isInput = Math.abs(cellValue) < 1000000; // Simple heuristic
            cellStyle = {
              ...cellStyle,
              font: {
                color: {
                  rgb: (isInput ? colors.inputText : colors.resultText).replace(
                    "FF",
                    ""
                  ),
                },
                sz: 9,
              },
              fill: {
                patternType: "solid",
                fgColor: {
                  rgb: (isEvenRow ? colors.rowEven : colors.rowOdd).replace(
                    "FF",
                    ""
                  ),
                },
              },
              alignment: { horizontal: "right", vertical: "center" },
            };
          } else {
            // Default cell styling
            cellStyle = {
              ...cellStyle,
              font: {
                color: { rgb: colors.sectionText.replace("FF", "") },
                sz: 9,
              },
              fill: {
                patternType: "solid",
                fgColor: {
                  rgb: (isEvenRow ? colors.rowEven : colors.rowOdd).replace(
                    "FF",
                    ""
                  ),
                },
              },
              alignment: { horizontal: "left", vertical: "center" },
            };
          }

          cell.s = cellStyle;

          // Format numbers with appropriate currency and decimals
          if (typeof cellValue === "number") {
            cell.t = "n";
            if (Math.abs(cellValue) >= 1000000) {
              cell.z = '#,##0,,"M"'; // Millions format
            } else if (Math.abs(cellValue) >= 1000) {
              cell.z = '#,##0,"K"'; // Thousands format
            } else if (cellValue % 1 !== 0) {
              cell.z = "#,##0.00"; // Decimal format
            } else {
              cell.z = "#,##0"; // Integer format
            }
          }
        }
      }
    }
  };

  return (
    <>
      {currentStep}
      <ProjectTemplateWrapper
        isPreviewHidden={isPreviewHidden}
        isLeftChildrenHidden={isLeftChildrenHidden}
        leftChildren={
          <div>
            <div className="overflow-y-auto space-y-6 h-full">
              <StatementWrapper
                moduleKey="configure"
                moduleTitle="Configure Feasibility Model"
                moduleDescription="Define the reporting period, products, and model settings."
                moduleStepNumber="01"
                moduleStatus={getModuleStatus("configure")}
                formValidationFn={() =>
                  configureModuleRef.current?.validateForm() ||
                  Promise.resolve(false)
                }
                formSubmitFn={() =>
                  configureModuleRef.current?.submitForm() ||
                  Promise.resolve(false)
                }
                defaultOpen={true}
              >
                <FeasibilityConfigureModule
                  templateId={templateId}
                  templateData={freshTemplateData}
                  initializeYearsFromConfig={initializeFeasibilityYears}
                  ref={configureModuleRef}
                />
              </StatementWrapper>

              {/* Revenue & CapEx Assumptions Module */}
              <StatementWrapper
                moduleKey={revenueCapexModuleKey}
                moduleTitle="Revenue & CapEx Assumptions"
                moduleDescription="Define your capital expenditure assumptions, unit sales growth, and product scenarios."
                moduleStepNumber="02"
                moduleStatus={getModuleStatus(revenueCapexModuleKey)}
                goToNextStep={goToNextStep}
                formValidationFn={() =>
                  revenueCapexAssumptionsRef.current?.validateForm() ||
                  Promise.resolve(false)
                }
                formSubmitFn={() =>
                  revenueCapexAssumptionsRef.current?.submitForm() ||
                  Promise.resolve(false)
                }
                defaultOpen={currentStep === 1}
              >
                <RevenueCapexAssumptionsModule
                  templateId={templateId}
                  revenueCapexStatement={revenueCapexAssumptions}
                  forecastingYears={forecastingYears}
                  templateData={freshTemplateData}
                  ref={revenueCapexAssumptionsRef}
                />
              </StatementWrapper>

              {/* Financial Performance Module */}
              <StatementWrapper
                moduleKey={financialPerformanceModuleKey}
                moduleTitle="Financial Performance"
                moduleDescription="Define your tax rates, costs, and expenses for financial performance analysis."
                moduleStepNumber="03"
                moduleStatus={getModuleStatus(financialPerformanceModuleKey)}
                goToNextStep={goToNextStep}
                formValidationFn={() =>
                  financialPerformanceRef.current?.validateForm() ||
                  Promise.resolve(false)
                }
                formSubmitFn={() =>
                  financialPerformanceRef.current?.submitForm() ||
                  Promise.resolve(false)
                }
                defaultOpen={currentStep === 2}
              >
                <FinancialPerformanceModule
                  templateId={templateId}
                  financialPerformanceStatement={financialPerformance}
                  forecastingYears={forecastingYears}
                  templateData={freshTemplateData}
                  periodType={templateMetadata?.periodType}
                  ref={financialPerformanceRef}
                />
              </StatementWrapper>
            </div>
          </div>
        }
        rightChildren={
          <div className="h-full">
            <div className="space-y-6 h-full overflow-y-auto p-6">
              {/* Download Button - Only show if at least one statement has data */}
              {(hasStatementData(revenueCapexAssumptions) ||
                hasStatementData(financialPerformance)) && (
                <div className="flex justify-end mb-4 gap-x-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-9 border rounded-md"
                    onClick={hideLeftchildren}
                  >
                    <Scaling />
                  </Button>

                  <Button
                    onClick={downloadPDFStatements}
                    variant="outline"
                    className="border rounded-md"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download PDF
                  </Button>

                  <Button
                    onClick={downloadExcelStatements}
                    className="bg-[#0AA49D] border rounded-md hover:bg-[#0AA49D]"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download Excel
                  </Button>
                </div>
              )}

              {/* Revenue & CapEx Assumptions Preview */}
              {getModuleStatus(revenueCapexModuleKey).isUnlocked &&
                revenueCapexAssumptions &&
                hasStatementData(revenueCapexAssumptions) && (
                  <div id="revenue-capex-preview">
                    <RevenueCapexAssumptionsPreview
                      revenueCapexStatement={revenueCapexAssumptions}
                      templateMetadata={templateMetadata}
                      forecastingYears={forecastingYears}
                    />
                  </div>
                )}

              {/* Financial Performance Preview - Choose between yearly and quarterly */}
              {getModuleStatus(financialPerformanceModuleKey).isUnlocked &&
                financialPerformance &&
                hasStatementData(financialPerformance) && (
                  <div id="financial-performance-preview">
                    {templateMetadata?.periodType === "quarters" ? (
                      <FinancialPerformanceQuarterlyPreview
                        financialPerformanceStatement={financialPerformance}
                        templateMetadata={templateMetadata}
                        forecastingYears={forecastingYears}
                      />
                    ) : (
                      <FinancialPerformancePreview
                        financialPerformanceStatement={financialPerformance}
                        templateMetadata={templateMetadata}
                        forecastingYears={forecastingYears}
                      />
                    )}
                  </div>
                )}

              {/* Show message when no statements are available */}
              {!hasStatementData(revenueCapexAssumptions) &&
                !hasStatementData(financialPerformance) && (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center p-6">
                      <h3 className="text-lg font-medium mb-2">
                        Complete Your Feasibility Model
                      </h3>
                      <p className="text-sm text-gray-500">
                        Fill out the modules on the left to see your financial
                        projections here.
                      </p>
                    </div>
                  </div>
                )}
            </div>
          </div>
        }
      />
    </>
  );
}
