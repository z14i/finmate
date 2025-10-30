import React from "react"
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer"

// Define interfaces that match the actual Redux store data structure
interface StatementInput {
  columns?: string[]
  revenue?: number[]
  cogs?: number[]
  sga?: number[]
  otherExpenses?: number[]
  depreciation?: number[]
  interestExpense?: number[]
  currentTax?: number[]
  deferredTax?: number[]
  // Cash flow fields
  cashFromAccountsReceivable?: number[]
  cashFromInventory?: number[]
  cashFromAccountsPayable?: number[]
  capitalExpenditure?: number[]
  lineOfCreditIssueRepay?: number[]
  termLoanIssueRepay?: number[]
  equityIssueBuyback?: number[]
  paymentOfDividends?: number[]
  // Balance sheet fields
  accountsReceivable?: number[]
  inventory?: number[]
  propertyPlantEquipment?: number[]
  propertyPlanAndEquipment?: number[]
  accountsPayable?: number[]
  lineOfCredit?: number[]
  termLoan?: number[]
  equityCapital?: number[]
  retainedEarnings?: number[]
  cash?: number[]
  [key: string]: any
}

interface StatementOutput {
  grossProfit?: number[]
  ebitda?: number[]
  ebit?: number[]
  ebt?: number[]
  netIncome?: number[]
  totalTax?: number[]
  // Cash flow output
  operationsSubtotal?: (number | undefined)[]
  investingSubtotal?: (number | undefined)[]
  financingSubtotal?: (number | undefined)[]
  changeInCash?: (number | undefined)[]
  beginning?: (number | undefined)[]
  ending?: (number | undefined)[]
  // Balance sheet output
  totalAssets?: number[]
  totalLiabilities?: number[]
  totalEquity?: number[]
  endingCash?: number[]
  revenue?: number[]
  cogs?: number[]
  depreciation?: number[]
  capitalExpenditure?: number[]
  paymentOfDividends?: number[]
  cash?: number[]
  accountsReceivable?: number[]
  inventory?: number[]
  propertyPlanAndEquipment?: number[]
  accountsPayable?: number[]
  lineOfCredit?: number[]
  termLoan?: number[]
  equityCapital?: number[]
  retainedEarnings?: number[]
  deferredTax?: number[]
  shareholdersEquity?: number[]
  totalLiabilitiesAndEquity?: number[]
  sga?: number[]
  otherExpenses?: number[]
  interestExpense?: number[]
  currentTax?: number[]
  [key: string]: any
}

interface APITemplateStatement {
  input?: StatementInput
  output?: StatementOutput
  [key: string]: any
}

interface FinancialStatementsPDFProps {
  incomeStatement?: APITemplateStatement
  cashFlowStatement?: APITemplateStatement
  balanceSheet?: APITemplateStatement
  templateMetadata?: {
    currency?: string
    numberFormat?: string
  }
  forecastingYears: string[]
  historicalYears: string[]
}

interface RowDefinition {
  key: string;
  label: string;
  path: string[];
  type: 'input' | 'result' | 'main-result';
}

// PDF Styles - Optimized for dynamic page breaks
const styles = StyleSheet.create({
  page: {
    flexDirection: "column",
    backgroundColor: "#FFFFFF",
    padding: 30,
    fontSize: 10,
    fontFamily: "Helvetica",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#265875",
  },
  // Statement header - allows page breaks
  statementHeader: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#f1f2f4",
    borderRadius: 8,
    marginBottom: 10,
  },
  statementTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000000",
    marginBottom: 6,
  },
  currencyInfo: {
    fontSize: 9,
    color: "#5a6673",
    fontStyle: "italic",
  },
  // Table styles - removed large containers
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#02211F",
    minHeight: 32,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    backgroundColor: "#ecefef",
    minHeight: 28,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 2,
  },
  tableRow: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    minHeight: 28,
    alignItems: "center",
    marginBottom: 1,
    borderBottomWidth: "0.5px",
    borderBottomStyle: "solid",
    borderBottomColor: "#E5E7EB",
  },
  tableRowMainResult: {
    flexDirection: "row",
    backgroundColor: "#CEEDEB",
    minHeight: 32,
    alignItems: "center",
    marginBottom: 2,
    marginTop: 2,
    borderTopWidth: "1px",
    borderTopStyle: "solid",
    borderTopColor: "#E5E7EB",
    borderBottomWidth: "1px",
    borderBottomStyle: "solid",
    borderBottomColor: "#E5E7EB",
  },
  // Column styles with fixed widths
  colLabel: {
    width: "35%",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  colData: {
    width: "10.83%", // 65% / 6 columns
    paddingHorizontal: 6,
    paddingVertical: 6,
    alignItems: "center",
  },
  // Text styles
  headerText: {
    fontSize: 10,
    fontWeight: "bold",
    textAlign: "center",
    color: "#FFFFFF",
  },
  headerTextForecast: {
    fontSize: 10,
    fontWeight: "bold",
    textAlign: "center",
    color: "#EDFCB7",
  },
  labelText: {
    fontSize: 9,
    textAlign: "left",
    color: "#434d56",
    fontWeight: "normal",
  },
  labelTextBold: {
    fontSize: 9,
    textAlign: "left",
    color: "#434d56",
    fontWeight: "bold",
  },
  labelTextMainResult: {
    fontSize: 10,
    textAlign: "left",
    color: "#434d56",
    fontWeight: "bold",
  },
  inputText: {
    fontSize: 9,
    textAlign: "right",
    color: "#0AA49D",
  },
  resultText: {
    fontSize: 9,
    textAlign: "right",
    color: "#155E75",
  },
  mainResultText: {
    fontSize: 9,
    textAlign: "right",
    color: "#02211F",
    fontWeight: "bold",
  },
  sectionHeaderText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#434d56",
    paddingLeft: 10,
  },
})

// Format number function
const formatNumber = (value: number | undefined, numberFormat?: string): string => {
  if (value === undefined || value === null) return "-"
  
  const isNegative = value < 0;
  const absValue = Math.abs(value);
  let displayValue = absValue;
  
  if (numberFormat === 'thousands') {
    displayValue = absValue / 1000;
  } else if (numberFormat === 'millions') {
    displayValue = absValue / 1000000;
  }
  
  const formattedValue = displayValue.toLocaleString(undefined, { 
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
  
  return isNegative ? `-${formattedValue}` : formattedValue;
}

// Helper function for Balance Sheet cell types
const determineCellTypeForBalanceSheet = (
  row: any,
  year: string,
  historicalYears: string[],
  allYears: string[],
  statement: any
): "input" | "result" | "main-result" => {
  if (row.type === 'main-result') return 'main-result';
  
  if (historicalYears.includes(year)) {
    const fieldName = row.path[1];
    const yearIndex = allYears.indexOf(year);
    
    if (statement.input && 
        statement.input[fieldName] && 
        statement.input[fieldName][yearIndex] !== undefined) {
      return 'input';
    }
  }
  
  return 'result';
};

// Component for rendering individual table cells
const TableCell = ({ value, type, numberFormat }: { 
  value: any, 
  type: "input" | "result" | "main-result", 
  numberFormat?: string 
}) => {
  let textStyle;
  
  switch (type) {
    case "input":
      textStyle = styles.inputText;
      break;
    case "result":
      textStyle = styles.resultText;
      break;
    case "main-result":
      textStyle = styles.mainResultText;
      break;
    default:
      textStyle = styles.resultText;
  }

  return (
    <View style={styles.colData}>
      <Text style={textStyle}>{formatNumber(value, numberFormat)}</Text>
    </View>
  );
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
const TableHeader = ({ years, historicalYears }: { years: string[], historicalYears: string[] }) => (
  <View style={styles.tableHeader}>
    <View style={styles.colLabel}>
      <Text style={styles.headerText}>Year</Text>
    </View>
    {years.map((year, index) => (
      <View key={year} style={styles.colData}>
        <Text style={index >= historicalYears.length ? 
          styles.headerTextForecast : 
          styles.headerText}>
          {year}{index >= historicalYears.length ? "F" : "A"}
        </Text>
      </View>
    ))}
  </View>
);

// Component for rendering data rows
const DataRow = ({ 
  row, 
  statement, 
  allYears, 
  historicalYears, 
  numberFormat, 
  isBalanceSheet = false 
}: { 
  row: RowDefinition, 
  statement: any, 
  allYears: string[], 
  historicalYears: string[], 
  numberFormat?: string,
  isBalanceSheet?: boolean 
}) => {
  // Get values for this row across all years
  const values = allYears.map((year, yearIndex) => {
    const pathCopy = [...row.path];
    const lastPart = pathCopy.pop() as string;
    const obj = pathCopy.reduce((acc, curr) => (acc && acc[curr]) ? acc[curr] : {}, statement);
    return obj && obj[lastPart] ? obj[lastPart][yearIndex] : null;
  });

  // Determine cell types
  const cellTypes = isBalanceSheet 
    ? allYears.map((year) => determineCellTypeForBalanceSheet(row, year, historicalYears, allYears, statement))
    : allYears.map(() => row.type);

  // Determine row style and label style
  const isMainResult = row.type === 'main-result';
  const isResult = row.type === 'result';
  
  const rowStyle = isMainResult ? styles.tableRowMainResult : styles.tableRow;
  const labelStyle = isMainResult 
    ? styles.labelTextMainResult
    : isResult 
      ? styles.labelTextBold
      : styles.labelText;

  // Handle indentation for balance sheet
  const isTotal = row.key.startsWith('total') || row.key === 'shareholdersEquity';
  const finalLabelStyle = (isBalanceSheet && !isTotal) 
    ? { ...labelStyle, paddingLeft: 20 } 
    : labelStyle;

  return (
    <View style={rowStyle}>
      <View style={styles.colLabel}>
        <Text style={finalLabelStyle}>{row.label}</Text>
      </View>
      {values.map((value, valueIndex) => (
        <TableCell
          key={valueIndex}
          value={value}
          type={cellTypes[valueIndex]}
          numberFormat={numberFormat}
        />
      ))}
    </View>
  );
};

const FinancialStatementsPDF: React.FC<FinancialStatementsPDFProps> = ({
  incomeStatement,
  cashFlowStatement,
  balanceSheet,
  templateMetadata,
  forecastingYears,
  historicalYears,
}) => {
  const allYears = [...historicalYears, ...forecastingYears]
  const currency = templateMetadata?.currency?.toUpperCase() || "USD"
  const numberFormat = templateMetadata?.numberFormat || "thousands"

  // Helper function to check if statement has data
  const hasStatementData = (statement: any) => {
    return statement && statement.input && Object.keys(statement.input).length > 0;
  };

  // Define sections for each statement
  const incomeStatementSections = [
    {
      title: "Revenue & COGS Forecast",
      rows: [
        { key: "revenue", label: "Revenue", path: ["input", "revenue"], type: "input" as const },
        { key: "cogs", label: "Cost of Goods Sold (COGS)", path: ["input", "cogs"], type: "input" as const },
        { key: "grossProfit", label: "Gross Profit", path: ["output", "grossProfit"], type: "result" as const }
      ]
    },
    {
      title: "OPEX & EBITDA Forecast",
      rows: [
        { key: "sga", label: "SG&A", path: ["input", "sga"], type: "input" as const },
        { key: "otherExpenses", label: "Other Expenses", path: ["input", "otherExpenses"], type: "input" as const },
        { key: "ebitda", label: "EBITDA", path: ["output", "ebitda"], type: "result" as const }
      ]
    },
    {
      title: "Depreciation & Operating Profit (EBIT)",
      rows: [
        { key: "depreciation", label: "Depreciation", path: ["input", "depreciation"], type: "input" as const },
        { key: "ebit", label: "EBIT", path: ["output", "ebit"], type: "result" as const }
      ]
    },
    {
      title: "Interest Expense & Pre-Tax Profit",
      rows: [
        { key: "interestExpense", label: "Interest Expense", path: ["input", "interestExpense"], type: "input" as const },
        { key: "ebt", label: "EBT", path: ["output", "ebt"], type: "result" as const }
      ]
    },
    {
      title: "Tax Calculation",
      rows: [
        { key: "currentTax", label: "Current Tax", path: ["input", "currentTax"], type: "input" as const },
        { key: "deferredTax", label: "Deferred Tax", path: ["input", "deferredTax"], type: "input" as const },
        { key: "totalTax", label: "Total Tax", path: ["output", "totalTax"], type: "result" as const },
        { key: "netIncome", label: "Net Income", path: ["output", "netIncome"], type: "main-result" as const }
      ]
    }
  ];

  const cashFlowStatementSections = [
    {
      title: "Cash from Operations",
      rows: [
        { key: "netIncome", label: "Net Income", path: ["output", "netIncome"], type: "result" as const },
        { key: "depreciation", label: "Depreciation", path: ["output", "depreciation"], type: "result" as const },
        { key: "deferredTax", label: "Deferred Tax", path: ["output", "deferredTax"], type: "result" as const },
        { key: "accountsReceivable", label: "Cash from Accounts Receivable", path: ["input", "accountsReceivable"], type: "input" as const },
        { key: "inventory", label: "Cash from Inventory", path: ["input", "inventory"], type: "input" as const },
        { key: "accountsPayable", label: "Cash from Accounts Payable", path: ["input", "accountsPayable"], type: "input" as const },
        { key: "operationsSubtotal", label: "Subtotal", path: ["output", "operationsSubtotal"], type: "result" as const }
      ]
    },
    {
      title: "Cash from Investing",
      rows: [
        { key: "capex", label: "Capital Expenditures", path: ["output", "capitalExpenditure"], type: "result" as const },
        { key: "investingSubtotal", label: "Subtotal", path: ["output", "investingSubtotal"], type: "result" as const }
      ]
    },
    {
      title: "Cash from Financing",
      rows: [
        { key: "lineOfCreditIssue", label: "Line of Credit Issue / (Repay)", path: ["input", "lineOfCreditIssue"], type: "input" as const },
        { key: "termLoanIssue", label: "Term Loan Issue / (Repay)", path: ["input", "termLoanIssue"], type: "input" as const },
        { key: "equityIssue", label: "Equity Issue / (Buyback)", path: ["input", "equityIssue"], type: "input" as const },
        { key: "dividendsPaid", label: "Dividends Paid", path: ["output", "paymentOfDividends"], type: "input" as const },
        { key: "financingSubtotal", label: "Subtotal", path: ["output", "financingSubtotal"], type: "result" as const }
      ]
    },
    {
      title: "Cash Balance",
      rows: [
        { key: "beginning", label: "Beginning Cash", path: ["output", "beginning"], type: "result" as const },
        { key: "changeInCash", label: "Change in Cash", path: ["output", "changeInCash"], type: "result" as const },
        { key: "ending", label: "Ending Cash", path: ["output", "ending"], type: "main-result" as const }
      ]
    }
  ];

  const balanceSheetSections = [
    {
      title: "ASSETS",
      rows: [
        { key: "cash", label: "Cash", path: ["output", "cash"], type: "result" as const },
        { key: "accountsReceivable", label: "Accounts Receivable", path: ["output", "accountsReceivable"], type: "result" as const },
        { key: "inventory", label: "Inventory", path: ["output", "inventory"], type: "result" as const },
        { key: "propertyPlantEquipment", label: "Property, Plant & Equipment", path: ["output", "propertyPlanAndEquipment"], type: "result" as const },
        { key: "totalAssets", label: "Total Assets", path: ["output", "totalAssets"], type: "main-result" as const }
      ]
    },
    {
      title: "LIABILITIES",
      rows: [
        { key: "accountsPayable", label: "Accounts Payable", path: ["output", "accountsPayable"], type: "result" as const },
        { key: "lineOfCredit", label: "Line of Credit", path: ["output", "lineOfCredit"], type: "result" as const },
        { key: "termLoan", label: "Term Loan", path: ["output", "termLoan"], type: "result" as const },
        { key: "deferredTax", label: "Deferred Taxes", path: ["output", "deferredTax"], type: "result" as const },
        { key: "totalLiabilities", label: "Total Liabilities", path: ["output", "totalLiabilities"], type: "main-result" as const }
      ]
    },
    {
      title: "EQUITY",
      rows: [
        { key: "equityCapital", label: "Equity Capital", path: ["output", "equityCapital"], type: "result" as const },
        { key: "retainedEarnings", label: "Retained Earnings", path: ["output", "retainedEarnings"], type: "result" as const },
        { key: "shareholdersEquity", label: "Shareholders' Equity", path: ["output", "shareholdersEquity"], type: "main-result" as const },
        { key: "totalLiabilitiesAndEquity", label: "Total Liabilities & Equity", path: ["output", "totalLiabilitiesAndEquity"], type: "main-result" as const }
      ]
    }
  ];

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>3-Statement Compact</Text>
        
        {/* Income Statement */}
        {incomeStatement && hasStatementData(incomeStatement) && (
          <>
            <View style={styles.statementHeader}>
              <Text style={styles.statementTitle}>Income Statement</Text>
              <Text style={styles.currencyInfo}>
                All figures in {currency} {numberFormat}
              </Text>
            </View>
            
            <TableHeader years={allYears} historicalYears={historicalYears} />
            
            {incomeStatementSections.map((section, sectionIndex) => (
              <React.Fragment key={sectionIndex}>
                <SectionHeader title={section.title} />
                {section.rows.map((row, rowIndex) => (
                  <DataRow
                    key={rowIndex}
                    row={row}
                    statement={incomeStatement}
                    allYears={allYears}
                    historicalYears={historicalYears}
                    numberFormat={numberFormat}
                  />
                ))}
              </React.Fragment>
            ))}
          </>
        )}

        {/* Cash Flow Statement */}
        {cashFlowStatement && hasStatementData(cashFlowStatement) && (
          <>
            <View style={styles.statementHeader}>
              <Text style={styles.statementTitle}>Cash Flow Statement</Text>
              <Text style={styles.currencyInfo}>
                All figures in {currency} {numberFormat}
              </Text>
            </View>
            
            <TableHeader years={allYears} historicalYears={historicalYears} />
            
            {cashFlowStatementSections.map((section, sectionIndex) => (
              <React.Fragment key={sectionIndex}>
                <SectionHeader title={section.title} />
                {section.rows.map((row, rowIndex) => (
                  <DataRow
                    key={rowIndex}
                    row={row}
                    statement={cashFlowStatement}
                    allYears={allYears}
                    historicalYears={historicalYears}
                    numberFormat={numberFormat}
                  />
                ))}
              </React.Fragment>
            ))}
          </>
        )}

        {/* Balance Sheet */}
        {balanceSheet && hasStatementData(balanceSheet) && (
          <>
            <View style={styles.statementHeader}>
              <Text style={styles.statementTitle}>Balance Sheet</Text>
              <Text style={styles.currencyInfo}>
                All figures in {currency} {numberFormat}
              </Text>
            </View>
            
            <TableHeader years={allYears} historicalYears={historicalYears} />
            
            {balanceSheetSections.map((section, sectionIndex) => (
              <React.Fragment key={sectionIndex}>
                <SectionHeader title={section.title} />
                {section.rows.map((row, rowIndex) => (
                  <DataRow
                    key={rowIndex}
                    row={row}
                    statement={balanceSheet}
                    allYears={allYears}
                    historicalYears={historicalYears}
                    numberFormat={numberFormat}
                    isBalanceSheet={true}
                  />
                ))}
              </React.Fragment>
            ))}
          </>
        )}
      </Page>
    </Document>
  )
}

export default FinancialStatementsPDF