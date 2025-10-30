import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

// Define interfaces that match the feasibility model data structure
interface RevenueCapexInput {
  columns?: string[];
  firstYearSells?: Array<{
    bestScenario: number;
    worstScenario: number;
    normalScenario: number;
  }>;
  unitSalesGrowth?: number[];
  capExAssumptions?: Array<{
    amount: number;
    aspect: string;
  }>;
  [key: string]: any;
}

interface RevenueCapexOutput {
  columns?: string[];
  capExTotal?: number;
  endingValue?: number[];
  amortization?: number[];
  openingCapex?: number[];
  unitSalesGrowth?: number[];
  avgProductPrices?: number[];
  productsScenarios?: Array<{
    revenue: number[];
    productName: string;
    productUnitPrice: number;
    projectedBestScenarios: number[];
    projectedWorstScenarios: number[];
    projectedNormalScenarios: number[];
  }>;
  totalProductsRevenues?: number[];
  [key: string]: any;
}

interface FinancialPerformanceInput {
  columns?: string[];
  taxRate?: number;
  costs?: Array<{
    name: string;
    values: number[];
  }>;
  expenses?: Array<{
    name: string;
    values: number[];
  }>;
  [key: string]: any;
}

interface FinancialPerformanceOutput {
  revenue?: number[];
  cogs?: number[];
  grossProfit?: number[];
  totalExpenses?: number[];
  ebitda?: number[];
  amortization?: number[];
  amortizationTotal?: number;
  earningsBeforeTax?: number[];
  taxes?: number[];
  netProfit?: number[];
  netProfitPercentage?: number[];
  adjustedNP?: number[];
  irr?: number;
  costRevenuRatio?: number[];
  [key: string]: any;
}

interface RevenueCapexStatement {
  input?: RevenueCapexInput;
  output?: RevenueCapexOutput;
  [key: string]: any;
}

interface FinancialPerformanceStatement {
  input?: FinancialPerformanceInput;
  output?: FinancialPerformanceOutput;
  [key: string]: any;
}

interface FeasibilityModelPDFProps {
  revenueCapexStatement?: RevenueCapexStatement;
  financialPerformanceStatement?: FinancialPerformanceStatement;
  templateMetadata?: {
    currency?: string;
    numberFormat?: string;
    periodType?: string;
  };
  forecastingYears: string[];
}

interface RowDefinition {
  key: string;
  label: string;
  path: string[];
  type: "input" | "result" | "main-result";
  isSingleValue?: boolean;
  isPercentage?: boolean;
}

// PDF Styles - Optimized for dynamic page breaks and wider tables
const styles = StyleSheet.create({
  page: {
    flexDirection: "column",
    backgroundColor: "#FFFFFF",
    padding: 20, // Reduced padding for more space
    fontSize: 9, // Slightly smaller font for more space
    fontFamily: "Helvetica",
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
    color: "#265875",
  },
  // Statement header - allows page breaks
  statementHeader: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#f1f2f4",
    borderRadius: 6,
    marginBottom: 8,
  },
  statementTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#000000",
    marginBottom: 4,
  },
  currencyInfo: {
    fontSize: 8,
    color: "#5a6673",
    fontStyle: "italic",
  },
  // Table styles - wider and more flexible
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#02211F",
    minHeight: 28,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    backgroundColor: "#ecefef",
    minHeight: 24,
    alignItems: "center",
    marginTop: 6,
    marginBottom: 1,
  },
  tableRow: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    minHeight: 24,
    alignItems: "center",
    marginBottom: 0.5,
    borderBottomWidth: "0.3px",
    borderBottomStyle: "solid",
    borderBottomColor: "#E5E7EB",
  },
  tableRowMainResult: {
    flexDirection: "row",
    backgroundColor: "#CEEDEB",
    minHeight: 28,
    alignItems: "center",
    marginBottom: 1,
    marginTop: 1,
    borderTopWidth: "0.5px",
    borderTopStyle: "solid",
    borderTopColor: "#E5E7EB",
    borderBottomWidth: "0.5px",
    borderBottomStyle: "solid",
    borderBottomColor: "#E5E7EB",
  },
  // Dynamic column styles that adjust based on number of years
  colLabel: {
    width: "25%", // Reduced label width to give more space to data columns
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  colData: {
    // This will be calculated dynamically based on number of years
    paddingHorizontal: 3,
    paddingVertical: 4,
    alignItems: "center",
    minWidth: 45, // Minimum width to prevent overlapping
  },
  // Text styles - smaller for better fit
  headerText: {
    fontSize: 8,
    fontWeight: "bold",
    textAlign: "center",
    color: "#FFFFFF",
  },
  headerTextForecast: {
    fontSize: 8,
    fontWeight: "bold",
    textAlign: "center",
    color: "#EDFCB7",
  },
  labelText: {
    fontSize: 8,
    textAlign: "left",
    color: "#434d56",
    fontWeight: "normal",
  },
  labelTextBold: {
    fontSize: 8,
    textAlign: "left",
    color: "#434d56",
    fontWeight: "bold",
  },
  labelTextMainResult: {
    fontSize: 9,
    textAlign: "left",
    color: "#434d56",
    fontWeight: "bold",
  },
  inputText: {
    fontSize: 7,
    textAlign: "right",
    color: "#0AA49D",
  },
  resultText: {
    fontSize: 7,
    textAlign: "right",
    color: "#155E75",
  },
  mainResultText: {
    fontSize: 8,
    textAlign: "right",
    color: "#02211F",
    fontWeight: "bold",
  },
  sectionHeaderText: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#434d56",
    paddingLeft: 6,
  },
});

// Format number function with updated decimal handling
const formatNumber = (
  value: number | undefined,
  numberFormat?: string,
  isPercentage?: boolean
): string => {
  if (value === undefined || value === null) return "-";

  // Special handling for percentage fields
  if (isPercentage) {
    return value === 0 ? "-" : `${(value * 100).toFixed(1)}%`;
  }

  const isNegative = value < 0;
  const absValue = Math.abs(value);
  let displayValue = absValue;
  let decimalPlaces = 0;

  if (numberFormat === "thousands") {
    displayValue = absValue / 1000;
    decimalPlaces = displayValue >= 100 ? 0 : 1;
  } else if (numberFormat === "millions") {
    displayValue = absValue / 1000000;
    decimalPlaces = displayValue >= 100 ? 1 : 2;
  } else {
    // 'actual' format doesn't need conversion - use original value exactly as is
    displayValue = absValue;
    // For actual format, preserve all decimal places without limiting
    const formattedValue = displayValue.toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 20, // Allow up to 20 decimal places to show exact values
    });

    return isNegative ? `-${formattedValue}` : formattedValue;
  }

  const formattedValue = displayValue.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimalPlaces,
  });

  return isNegative ? `-${formattedValue}` : formattedValue;
};

// Component for rendering section headers
const SectionHeader = ({ title }: { title: string }) => (
  <View style={styles.sectionHeader}>
    <View style={{ width: "100%", paddingVertical: 4 }}>
      <Text style={styles.sectionHeaderText}>{title}</Text>
    </View>
  </View>
);

// Component for rendering table headers
const TableHeader = ({ years }: { years: string[] }) => {
  const labelWidth = 25; // Label takes 25%
  const dataWidth = 75 / years.length; // Remaining 75% divided by number of years
  return (
    <View style={styles.tableHeader}>
      <View style={[styles.colLabel, { width: `${labelWidth}%` }]}>
        <Text style={styles.headerText}>Year</Text>
      </View>
      {years.map((year) => (
        <View key={year} style={[styles.colData, { width: `${dataWidth}%` }]}>
          <Text style={styles.headerTextForecast}>{year}F</Text>
        </View>
      ))}
    </View>
  );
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

// Component for rendering data rows
const DataRow = ({
  row,
  statement,
  allYears,
  numberFormat,
}: {
  row: RowDefinition;
  statement: any;
  allYears: string[];
  numberFormat?: string;
}) => {
  const labelWidth = 25; // Label takes 25%
  const dataWidth = 75 / allYears.length; // Remaining 75% divided by number of years
  // Get values for this row across all years
  const values = allYears.map((year, yearIndex) => {
    if (row.isSingleValue) {
      // For single values, show value only in first column
      if (yearIndex === 0) {
        return getValueFromPath(statement, row.path);
      } else {
        return null; // Empty for other years
      }
    } else {
      // Handle product scenarios specially
      if (row.path.includes("productsScenarios")) {
        const productIndex = parseInt(row.path[2]);
        const productsScenarios = statement?.output?.productsScenarios || [];
        const product = productsScenarios[productIndex];

        if (product) {
          const fieldName = row.path[3];
          const fieldValue = product[fieldName];

          if (Array.isArray(fieldValue)) {
            return fieldValue[yearIndex] || null;
          }
          return fieldValue || null;
        }
        return null;
      }

      // Handle costs and expenses specially
      if (row.path.includes("expenses") || row.path.includes("costs")) {
        const itemType = row.path[1]; // 'expenses' or 'costs'
        const itemIndex = parseInt(row.path[2]);
        const items = statement?.input?.[itemType] || [];

        if (items[itemIndex] && items[itemIndex].values) {
          return items[itemIndex].values[yearIndex] || null;
        }
        return null;
      }

      // Handle regular array values
      const arrayValue = getValueFromPath(statement, row.path);
      if (Array.isArray(arrayValue)) {
        return arrayValue[yearIndex] || null;
      }

      return null;
    }
  });

  // Determine row style and label style
  const isMainResult = row.type === "main-result";
  const isResult = row.type === "result";

  const rowStyle = isMainResult ? styles.tableRowMainResult : styles.tableRow;
  const labelStyle = isMainResult
    ? styles.labelTextMainResult
    : isResult
    ? styles.labelTextBold
    : styles.labelText;

  return (
    <View style={rowStyle}>
      <View style={[styles.colLabel, { width: `${labelWidth}%` }]}>
        <Text style={labelStyle}>{row.label}</Text>
      </View>
      {values.map((value, valueIndex) => (
        <View
          key={valueIndex}
          style={[styles.colData, { width: `${dataWidth}%` }]}
        >
          <Text
            style={
              row.type === "input"
                ? styles.inputText
                : row.type === "result"
                ? styles.resultText
                : styles.mainResultText
            }
          >
            {formatNumber(value, numberFormat, row.isPercentage)}
          </Text>
        </View>
      ))}
    </View>
  );
};

const FeasibilityModelPDF: React.FC<FeasibilityModelPDFProps> = ({
  revenueCapexStatement,
  financialPerformanceStatement,
  templateMetadata,
  forecastingYears,
}) => {
  const currency = templateMetadata?.currency?.toUpperCase() || "USD";
  const numberFormat = templateMetadata?.numberFormat || "thousands";
  const periodType = templateMetadata?.periodType || "years";

  // Helper function to check if statement has data
  const hasStatementData = (statement: any) => {
    return (
      statement && statement.input && Object.keys(statement.input).length > 0
    );
  };

  // Helper function to get product scenario rows dynamically
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const getProductScenarioRows = (statement: any) => {
    const productsScenarios = statement?.output?.productsScenarios || [];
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

  // Helper function to get product sections dynamically
  const getProductSections = (statement: any) => {
    const productsScenarios = statement?.output?.productsScenarios || [];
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

  // Helper function to get product revenue rows dynamically
  const getProductRevenueRows = (statement: any) => {
    const productsScenarios = statement?.output?.productsScenarios || [];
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

  // Helper function to get expense rows dynamically
  const getExpenseRows = (statement: any) => {
    const expenses = statement?.input?.expenses || [];
    return expenses.map((expense: any, index: number) => ({
      key: `expense_${index}`,
      label: expense.name || `Expense ${index + 1}`,
      path: ["input", "expenses", index.toString(), "values"],
      type: "input" as const,
    }));
  };

  // Helper function to get cost rows dynamically
  const getCostRows = (statement: any) => {
    const costs = statement?.input?.costs || [];
    return costs.map((cost: any, index: number) => ({
      key: `cost_${index}`,
      label: cost.name || `Cost ${index + 1}`,
      path: ["input", "costs", index.toString(), "values"],
      type: "input" as const,
    }));
  };

  // Define sections for Revenue & CapEx Assumptions
  const revenueCapexSections = revenueCapexStatement
    ? [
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
        ...getProductSections(revenueCapexStatement),
        {
          title: "REVENUE",
          rows: getProductRevenueRows(revenueCapexStatement),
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
      ]
    : [];

  // Define sections for Financial Performance
  const financialPerformanceSections = financialPerformanceStatement
    ? [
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
          rows: getCostRows(financialPerformanceStatement),
        },
        {
          title: "EXPENSES & EBITDA",
          rows: [
            ...getExpenseRows(financialPerformanceStatement),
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
              isPercentage: true,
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
              isSingleValue: true,
              isPercentage: true,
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
              isPercentage: true,
            },
          ],
        },
      ]
    : [];

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>Feasibility Model</Text>

        {/* Revenue & CapEx Assumptions */}
        {revenueCapexStatement && hasStatementData(revenueCapexStatement) && (
          <>
            <View style={styles.statementHeader}>
              <Text style={styles.statementTitle}>
                Revenue & CapEx Assumptions
              </Text>
              <Text style={styles.currencyInfo}>
                All figures in {currency} {numberFormat}
              </Text>
            </View>

            <TableHeader years={forecastingYears} />

            {revenueCapexSections.map((section, sectionIndex) => (
              <React.Fragment key={sectionIndex}>
                <SectionHeader title={section.title} />
                {section.rows.map((row: RowDefinition, rowIndex: number) => (
                  <DataRow
                    key={rowIndex}
                    row={row}
                    statement={revenueCapexStatement}
                    allYears={forecastingYears}
                    numberFormat={numberFormat}
                  />
                ))}
              </React.Fragment>
            ))}
          </>
        )}

        {/* Financial Performance */}
        {financialPerformanceStatement &&
          hasStatementData(financialPerformanceStatement) && (
            <>
              <View style={styles.statementHeader}>
                <Text style={styles.statementTitle}>
                  Financial Performance{" "}
                  {periodType === "quarters" ? "(Quarterly)" : ""}
                </Text>
                <Text style={styles.currencyInfo}>
                  All figures in {currency} {numberFormat}
                </Text>
              </View>

              <TableHeader
                years={
                  periodType === "quarters"
                    ? financialPerformanceStatement?.input?.columns ||
                      forecastingYears
                    : forecastingYears
                }
              />

              {financialPerformanceSections.map((section, sectionIndex) => (
                <React.Fragment key={sectionIndex}>
                  <SectionHeader title={section.title} />
                  {section.rows.map((row: RowDefinition, rowIndex: number) => (
                    <DataRow
                      key={rowIndex}
                      row={row}
                      statement={financialPerformanceStatement}
                      allYears={
                        periodType === "quarters"
                          ? financialPerformanceStatement?.input?.columns ||
                            forecastingYears
                          : forecastingYears
                      }
                      numberFormat={numberFormat}
                    />
                  ))}
                </React.Fragment>
              ))}
            </>
          )}
      </Page>
    </Document>
  );
};

export default FeasibilityModelPDF;
