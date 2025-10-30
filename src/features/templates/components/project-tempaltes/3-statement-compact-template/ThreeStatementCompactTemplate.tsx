"use client";

import ProjectTemplateWrapper from "@/features/templates/components/ProjectTemplateWrapper";
import { useFinancial } from "@/features/templates/hooks/use-financial";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ConfigureModule,
  type ConfigureModuleRef,
} from "@/features/templates/components/project-tempaltes/3-statement-compact-template/configure-module";
import { StatementWrapper } from "@/features/templates/components/statement-wrapper";
import {
  IncomeStatementModule,
  type IncomeStatementModuleRef,
} from "@/features/templates/components/project-tempaltes/3-statement-compact-template/income-statement-module";
import {
  CashFlowStatementModule,
  type CashFlowStatementModuleRef,
} from "@/features/templates/components/project-tempaltes/3-statement-compact-template/cash-flow-statement-module";
import {
  BalanceSheetModule,
  type BalanceSheetModuleRef,
} from "@/features/templates/components/project-tempaltes/3-statement-compact-template/balance-sheet-module";
import { Button } from "@/components/ui/button";
import { Download, Scaling } from "lucide-react";
import { useParams } from "next/navigation";
import { useProjects } from "@/features/projects/hooks/use-project";
import { pdf } from "@react-pdf/renderer";
import FinancialStatementsPDF from "@/components/pdf/FinancialStatementsPDF";
// import { createStatementUtils } from "@/utils/statementUtils"; // Commented out as unused
import { findStatementByType } from "@/config/moduleConfig";

import { IncomeStatementPreview } from "@/features/templates/components/project-tempaltes/3-statement-compact-template/statements-preview/IncomeStatementPreview";
import { CashFlowStatementPreview } from "@/features/templates/components/project-tempaltes/3-statement-compact-template/statements-preview/CashFlowStatementPreview";
import { BalanceSheetPreview } from "@/features/templates/components/project-tempaltes/3-statement-compact-template/statements-preview/BalanceSheetPreview";
import { exportToExcel } from "@/utils/excelExport";

type ThreeStatementCompactTemplateProps = {
  isPreviewHidden: boolean;
};

export default function ThreeStatementCompactTemplate({
  isPreviewHidden,
}: ThreeStatementCompactTemplateProps) {
  const params = useParams();
  const templateId = params.templateId as string;
  const [isLeftChildrenHidden, setIsLeftChildrenHidden] = useState(false);
  const hideLeftchildren = () => {
    setIsLeftChildrenHidden((prev) => !prev);
  };

  // Get fresh data from RTK Query (with automatic caching and invalidation)
  const { useFetchProjectTemplateQuery } = useProjects();
  const { data: freshTemplateData } = useFetchProjectTemplateQuery(templateId);

  // UI state from Redux - now template-agnostic
  const {
    forecastingYears,
    historicalYears,
    moduleStatuses,
    initializeFromAPIResponse,
    templateConfig,
    goToNextStep,
    initializeYearsFromConfig,
    currentStep,
  } = useFinancial(freshTemplateData);

  // Use fresh data from RTK Query instead of Redux selectors
  //   e.g : {
  //     "baseYear": 2022,
  //     "currency": "usd",
  //     "numberFormat": "actual",
  //     "historicalPeriod": 3,
  //     "forecastingPeriod": 3
  // }
  const templateMetadata = freshTemplateData?.reportSettings || null;
  //   templateConfig : {
  //     "statementModuleMap": {
  //         "income-statement": "incomeStatement",
  //         "cash-flow-statement": "cashFlowStatement",
  //         "balance-sheet": "balanceSheet"
  //     },
  //     "moduleOrder": [
  //         "configure",
  //         "incomeStatement",
  //         "cashFlowStatement",
  //         "balanceSheet"
  //     ],
  //     "requiredModules": [
  //         "configure",
  //         "incomeStatement",
  //         "cashFlowStatement",
  //         "balanceSheet"
  //     ]
  // }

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

  // For backward compatibility, extract specific statements
  const incomeStatement = statements.incomeStatement || null;
  const balanceSheet = statements.balanceSheet || null;
  const cashFlowStatement = statements.cashFlowStatement || null;

  // Load data from API if available - SINGLE SOURCE OF TRUTH
  useEffect(() => {
    if (freshTemplateData) {
      initializeFromAPIResponse(freshTemplateData);
    } else {
    }
  }, [freshTemplateData, initializeFromAPIResponse]);

  // References to the module components
  const configureModuleRef = useRef<ConfigureModuleRef>(null);
  const incomeStatementRef = useRef<IncomeStatementModuleRef>(null);
  const cashFlowStatementRef = useRef<CashFlowStatementModuleRef>(null);
  const balanceSheetRef = useRef<BalanceSheetModuleRef>(null);

  // Create statement utilities for cleaner code
  // const utils = useMemo( // Commented out as unused
  //   () => createStatementUtils(historicalYears, forecastingYears),
  //   [historicalYears, forecastingYears]
  // );

  // Helper functions for API submission using utilities
  // const allYears = utils.getAllYears(); // Commented out as it's unused

  // Function to check if a statement has data
  const hasStatementData = (statement: any) => {
    return (
      statement && statement.input && Object.keys(statement.input).length > 0
    );
  };

  // Function to download the statements as PDF using react-pdf
  const downloadPDFStatements = async () => {
    try {
      // Create the PDF document
      const documentDefinition = (
        <FinancialStatementsPDF
          incomeStatement={incomeStatement || undefined}
          cashFlowStatement={cashFlowStatement || undefined}
          balanceSheet={balanceSheet || undefined}
          templateMetadata={templateMetadata || undefined}
          forecastingYears={forecastingYears}
          historicalYears={historicalYears}
        />
      );

      // Generate PDF blob
      const blob = await pdf(documentDefinition).toBlob();

      // Trigger download
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const projectName = freshTemplateData?.name || "3-Statement Compact";
      a.download = `${projectName} - Financial Statements.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error generating PDF:", error);
    }
  };

  // Function to download the statements as Excel using the Excel export utility
  const downloadExcelStatements = async () => {
    try {
      // Define sections for each statement (matching PDF component exactly)
      const incomeStatementSections = [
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

      const cashFlowStatementSections = [
        {
          title: "Cash from Operations",
          rows: [
            {
              key: "netIncome",
              label: "Net Income",
              path: ["output", "netIncome"],
              type: "result" as const,
            },
            {
              key: "depreciation",
              label: "Depreciation",
              path: ["output", "depreciation"],
              type: "result" as const,
            },
            {
              key: "deferredTax",
              label: "Deferred Tax",
              path: ["output", "deferredTax"],
              type: "result" as const,
            },
            {
              key: "accountsReceivable",
              label: "Cash from Accounts Receivable",
              path: ["input", "accountsReceivable"],
              type: "input" as const,
            },
            {
              key: "inventory",
              label: "Cash from Inventory",
              path: ["input", "inventory"],
              type: "input" as const,
            },
            {
              key: "accountsPayable",
              label: "Cash from Accounts Payable",
              path: ["input", "accountsPayable"],
              type: "input" as const,
            },
            {
              key: "operationsSubtotal",
              label: "Subtotal",
              path: ["output", "operationsSubtotal"],
              type: "result" as const,
            },
          ],
        },
        {
          title: "Cash from Investing",
          rows: [
            {
              key: "capex",
              label: "Capital Expenditures",
              path: ["output", "capitalExpenditure"],
              type: "result" as const,
            },
            {
              key: "investingSubtotal",
              label: "Subtotal",
              path: ["output", "investingSubtotal"],
              type: "result" as const,
            },
          ],
        },
        {
          title: "Cash from Financing",
          rows: [
            {
              key: "lineOfCreditIssue",
              label: "Line of Credit Issue / (Repay)",
              path: ["input", "lineOfCreditIssue"],
              type: "input" as const,
            },
            {
              key: "termLoanIssue",
              label: "Term Loan Issue / (Repay)",
              path: ["input", "termLoanIssue"],
              type: "input" as const,
            },
            {
              key: "equityIssue",
              label: "Equity Issue / (Buyback)",
              path: ["input", "equityIssue"],
              type: "input" as const,
            },
            {
              key: "dividendsPaid",
              label: "Dividends Paid",
              path: ["output", "paymentOfDividends"],
              type: "input" as const,
            },
            {
              key: "financingSubtotal",
              label: "Subtotal",
              path: ["output", "financingSubtotal"],
              type: "result" as const,
            },
          ],
        },
        {
          title: "Cash Balance",
          rows: [
            {
              key: "beginning",
              label: "Beginning Cash",
              path: ["output", "beginning"],
              type: "result" as const,
            },
            {
              key: "changeInCash",
              label: "Change in Cash",
              path: ["output", "changeInCash"],
              type: "result" as const,
            },
            {
              key: "ending",
              label: "Ending Cash",
              path: ["output", "ending"],
              type: "main-result" as const,
            },
          ],
        },
      ];

      const balanceSheetSections = [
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

      // Prepare sheets to export with structured data
      const sheets = [];
      const allYears = [...historicalYears, ...forecastingYears];

      // Only export statements that are unlocked AND have data (matching preview logic)
      if (
        moduleStatuses.incomeStatement.isUnlocked &&
        incomeStatement &&
        hasStatementData(incomeStatement)
      ) {
        sheets.push({
          elementId: "income-statement-preview",
          sheetName: "Income Statement",
          statement: incomeStatement,
          sections: incomeStatementSections,
          isBalanceSheet: false,
        });
      }

      if (
        moduleStatuses.cashFlowStatement.isUnlocked &&
        cashFlowStatement &&
        hasStatementData(cashFlowStatement)
      ) {
        sheets.push({
          elementId: "cash-flow-statement-preview",
          sheetName: "Cash Flow Statement",
          statement: cashFlowStatement,
          sections: cashFlowStatementSections,
          isBalanceSheet: false,
        });
      }

      if (
        moduleStatuses.balanceSheet.isUnlocked &&
        balanceSheet &&
        hasStatementData(balanceSheet)
      ) {
        sheets.push({
          elementId: "balance-sheet-preview",
          sheetName: "Balance Sheet",
          statement: balanceSheet,
          sections: balanceSheetSections,
          isBalanceSheet: true,
        });
      }

      if (sheets.length === 0) {
        console.log("No statements available for Excel export");
        return;
      }

      const projectName = freshTemplateData?.name || "3-Statement Compact";
      await exportToExcel({
        projectName,
        fileName: `${projectName} - Financial Statements.xlsx`,
        sheets,
        allYears,
        historicalYears,
        templateMetadata: templateMetadata
          ? {
              currency: templateMetadata.currency,
              numberFormat: templateMetadata.numberFormat,
            }
          : undefined,
      });
    } catch (error) {
      console.error("Error generating Excel:", error);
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
                moduleTitle="Configure Report Settings"
                moduleDescription="Define the reporting period, number format, and currency."
                moduleStepNumber="01"
                moduleStatus={moduleStatuses.configure}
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
                <ConfigureModule
                  templateId={templateId}
                  templateData={freshTemplateData}
                  initializeYearsFromConfig={initializeYearsFromConfig}
                  ref={configureModuleRef}
                />
              </StatementWrapper>

              {/* Income Statement Module with enhanced StatementWrapper */}
              <StatementWrapper
                moduleKey="incomeStatement"
                moduleTitle="Income Statement"
                moduleDescription="Define income and expenditures to calculate the net profit for your business."
                moduleStepNumber="02"
                moduleStatus={moduleStatuses.incomeStatement}
                goToNextStep={goToNextStep}
                formValidationFn={() =>
                  incomeStatementRef.current?.validateForm() ||
                  Promise.resolve(false)
                }
                formSubmitFn={() =>
                  incomeStatementRef.current?.submitForm() ||
                  Promise.resolve(false)
                }
                defaultOpen={currentStep === 1}
              >
                <IncomeStatementModule
                  templateId={templateId}
                  incomeStatement={incomeStatement}
                  forecastingYears={forecastingYears}
                  historicalYears={historicalYears}
                  ref={incomeStatementRef}
                />
              </StatementWrapper>

              {/* Cash Flow Statement Module with enhanced StatementWrapper */}
              <StatementWrapper
                moduleKey="cashFlowStatement"
                moduleTitle="Cash Flow Statement"
                moduleDescription="Define cash flows from operating, investing, and financing activities to track cash movement in your business."
                moduleStepNumber="03"
                moduleStatus={moduleStatuses.cashFlowStatement}
                goToNextStep={goToNextStep}
                formValidationFn={() =>
                  cashFlowStatementRef.current?.validateForm() ||
                  Promise.resolve(false)
                }
                formSubmitFn={() =>
                  cashFlowStatementRef.current?.submitForm() ||
                  Promise.resolve(false)
                }
                defaultOpen={currentStep === 2}
              >
                <CashFlowStatementModule
                  templateId={templateId}
                  cashFlowStatement={cashFlowStatement}
                  forecastingYears={forecastingYears}
                  historicalYears={historicalYears}
                  ref={cashFlowStatementRef}
                />
              </StatementWrapper>

              {/* Balance Sheet Module with enhanced StatementWrapper */}
              <StatementWrapper
                moduleKey="balanceSheet"
                moduleTitle="Balance Sheet"
                moduleDescription="Define historical asset, liability, and equity balances as the foundation for your financial model."
                moduleStepNumber="04"
                moduleStatus={moduleStatuses.balanceSheet}
                goToNextStep={goToNextStep}
                formValidationFn={() =>
                  balanceSheetRef.current?.validateForm() ||
                  Promise.resolve(false)
                }
                formSubmitFn={() =>
                  balanceSheetRef.current?.submitForm() ||
                  Promise.resolve(false)
                }
                defaultOpen={currentStep === 3}
              >
                <BalanceSheetModule
                  templateId={templateId}
                  balanceSheet={balanceSheet}
                  historicalYears={historicalYears}
                  ref={balanceSheetRef}
                />
              </StatementWrapper>
            </div>
          </div>
        }
        rightChildren={
          <div className="h-full">
            <div className="space-y-6 h-full overflow-y-auto p-6">
              {/* Download Button - Only show if at least one statement has data */}
              {(hasStatementData(incomeStatement) ||
                hasStatementData(cashFlowStatement) ||
                hasStatementData(balanceSheet)) && (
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

              <div>
                {/* Income Statement Preview */}
                {moduleStatuses.incomeStatement.isUnlocked &&
                  incomeStatement &&
                  hasStatementData(incomeStatement) && (
                    <div id="income-statement-preview">
                      <IncomeStatementPreview
                        incomeStatement={incomeStatement}
                        templateMetadata={templateMetadata}
                        historicalYears={historicalYears}
                        forecastingYears={forecastingYears}
                      />
                    </div>
                  )}

                {/* Cash Flow Statement Preview */}
                {moduleStatuses.cashFlowStatement.isUnlocked &&
                  cashFlowStatement &&
                  hasStatementData(cashFlowStatement) && (
                    <div id="cash-flow-statement-preview">
                      <CashFlowStatementPreview
                        cashFlowStatement={cashFlowStatement}
                        templateMetadata={templateMetadata}
                        historicalYears={historicalYears}
                        forecastingYears={forecastingYears}
                      />
                    </div>
                  )}

                {/* Balance Sheet Preview */}
                {moduleStatuses.balanceSheet.isUnlocked &&
                  balanceSheet &&
                  hasStatementData(balanceSheet) && (
                    <div id="balance-sheet-preview">
                      <BalanceSheetPreview
                        balanceSheet={balanceSheet}
                        templateMetadata={templateMetadata}
                        historicalYears={historicalYears}
                        forecastingYears={forecastingYears}
                      />
                    </div>
                  )}
              </div>

              {/* Show message when no statements are available */}
              {!moduleStatuses.incomeStatement.isUnlocked &&
                !moduleStatuses.cashFlowStatement.isUnlocked &&
                !moduleStatuses.balanceSheet.isUnlocked && (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center p-6">
                      <h3 className="lg font-medium mb-2">
                        No Financial Statements Available
                      </h3>
                      <p className="text-sm text-gray-500">
                        Complete the modules on the left to see your financial
                        statements here.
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
