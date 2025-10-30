import { useCallback } from "react";
import { useSubmitStatementMutation } from "@/store/services/statementApi";
import { useFinancial } from "./use-financial";
import { CashFlowStatementFormData, IncomeStatementFormData, BalanceSheetFormData } from "@/lib/schemas";
// import { getTemplateModuleConfig } from "@/config/moduleConfig"; // Commented out as unused

export const useStatementAPI = () => {
    const [submitStatementMutation] = useSubmitStatementMutation();
    const { forecastingYears, historicalYears } = useFinancial();
    
    const generateColumns = useCallback(() => {
        // Combine all years and mark them as Actual (A) or Forecast (F)
        const markedHistorical = historicalYears.map(year => `${year}A`);
        const markedForecasting = forecastingYears.map(year => `${year}F`);
        return [...markedHistorical, ...markedForecasting];
    }, [historicalYears, forecastingYears]);
    
    const extractYearValues = useCallback((yearValueArray: Array<{year: string, value?: number | string}>) => {
        // Convert from YearValue format to simple array of values
        // preserving order based on combined years array
        const allYears = [...historicalYears, ...forecastingYears];
        const resultArray: number[] = [];
        
        allYears.forEach(year => {
            const entry = yearValueArray.find(item => item.year === year);
            // Convert null/undefined to 0 for API submission
            // Also convert string values to numbers
            const value = entry?.value;
            if (value === undefined || value === null) {
                resultArray.push(0);
            } else if (typeof value === 'string') {
                // Convert string to number, defaulting to 0 if NaN
                const numValue = parseFloat(value);
                resultArray.push(isNaN(numValue) ? 0 : numValue);
            } else {
                resultArray.push(value);
            }
        });
        
        return resultArray;
    }, [historicalYears, forecastingYears]);
    
    // Submit income statement data to API
    const submitIncomeStatementData = useCallback(async (
        templateId: string, 
        formData?: IncomeStatementFormData
    ) => {
        const columns = generateColumns();
        
        // If no form data is provided, create empty arrays for each field
        const emptyArrays = {
            revenues: [],
            cogs: [],
            sgaExpenses: [],
            otherExpenses: [],
            depreciation: [],
            interestExpense: [],
            currentTax: [],
            deferredTax: []
        };
        
        // Use form data if provided, otherwise use empty arrays
        const incomeStatement = formData || emptyArrays;
        
        const data = {
            columns,
            revenue: extractYearValues(incomeStatement.revenues),
            cogs: extractYearValues(incomeStatement.cogs),
            sga: extractYearValues(incomeStatement.sgaExpenses),
            otherExpenses: extractYearValues(incomeStatement.otherExpenses),
            depreciation: extractYearValues(incomeStatement.depreciation),
            interestExpense: extractYearValues(incomeStatement.interestExpense),
            currentTax: extractYearValues(incomeStatement.currentTax),
            deferredTax: extractYearValues(incomeStatement.deferredTax)
        };
        
        return submitStatementMutation({
            id: templateId,
            statementType: 'income-statement',
            data
        });
    }, [generateColumns, extractYearValues, submitStatementMutation]);
    
    // Submit cash flow statement data to API
    const submitCashFlowStatementData = useCallback(async (
        templateId: string,
        formData?: CashFlowStatementFormData
    ) => {
        const columns = generateColumns();
        
        // If no form data is provided, create empty arrays for each field
        const emptyArrays = {
            cashFromAccountsReceivable: [],
            cashFromInventory: [],
            cashFromAccountsPayable: [],
            capitalExpenditure: [],
            lineOfCreditIssueRepay: [],
            termLoanIssueRepay: [],
            equityIssueBuyback: [],
            paymentOfDividends: []
        };
        
        // Use form data if provided, otherwise use empty arrays
        const cashFlowStatement = formData || emptyArrays;
        
        const data = {
            columns,
            cashFromAccountsReceivable: extractYearValues(cashFlowStatement.cashFromAccountsReceivable),
            cashFromInventory: extractYearValues(cashFlowStatement.cashFromInventory),
            cashFromAccountsPayable: extractYearValues(cashFlowStatement.cashFromAccountsPayable),
            capitalExpenditure: extractYearValues(cashFlowStatement.capitalExpenditure),
            lineOfCreditIssueRepay: extractYearValues(cashFlowStatement.lineOfCreditIssueRepay),
            termLoanIssueRepay: extractYearValues(cashFlowStatement.termLoanIssueRepay),
            equityIssueBuyback: extractYearValues(cashFlowStatement.equityIssueBuyback),
            paymentOfDividends: extractYearValues(cashFlowStatement.paymentOfDividends)
        };
        
        return submitStatementMutation({
            id: templateId,
            statementType: 'cash-flow-statement',
            data
        });
    }, [generateColumns, extractYearValues, submitStatementMutation]);
    
    // Submit balance sheet data to API
    const submitBalanceSheetData = useCallback(async (
        templateId: string,
        formData?: BalanceSheetFormData
    ) => {
        const columns = generateColumns();
        
        // If no form data is provided, create empty arrays for each field
        const emptyArrays = {
            cash: [],
            accountsReceivable: [],
            inventory: [],
            propertyPlantEquipment: [],
            accountsPayable: [],
            lineOfCredit: [],
            termLoan: [],
            deferredTaxes: [],
            equityCapital: [],
            retainedEarnings: []
        };
        
        // Use form data if provided, otherwise use empty arrays
        const balanceSheet = formData || emptyArrays;
        
        const data = {
            columns,
            cash: extractYearValues(balanceSheet.cash),
            accountsReceivable: extractYearValues(balanceSheet.accountsReceivable),
            inventory: extractYearValues(balanceSheet.inventory),
            propertyPlantEquipment: extractYearValues(balanceSheet.propertyPlantEquipment),
            accountsPayable: extractYearValues(balanceSheet.accountsPayable),
            lineOfCredit: extractYearValues(balanceSheet.lineOfCredit),
            termLoan: extractYearValues(balanceSheet.termLoan),
            deferredTaxes: extractYearValues(balanceSheet.deferredTaxes),
            equityCapital: extractYearValues(balanceSheet.equityCapital),
            retainedEarnings: extractYearValues(balanceSheet.retainedEarnings)
        };
        
        return submitStatementMutation({
            id: templateId,
            statementType: 'balance-sheet',
            data
        });
    }, [generateColumns, extractYearValues, submitStatementMutation]);
    
    // Generic function to submit statement data based on type
    const submitStatementData = useCallback(async (
        templateId: string, 
        statementType: string,
        formData?: any
    ) => {
        switch (statementType) {
            case 'income-statement':
                return submitIncomeStatementData(templateId, formData);
            case 'cash-flow-statement':
                return submitCashFlowStatementData(templateId, formData);
            case 'balance-sheet':
                return submitBalanceSheetData(templateId, formData);
            default:
                throw new Error(`Unsupported statement type: ${statementType}`);
        }
    }, [submitIncomeStatementData, submitCashFlowStatementData, submitBalanceSheetData]);
    
    // Submit all statement data at once
    const submitAllStatementData = useCallback(async (templateId: string) => {
        try {
            // Submit all statements with empty/default values to establish API structure
            const results = await Promise.all([
                submitIncomeStatementData(templateId),
                submitCashFlowStatementData(templateId),
                submitBalanceSheetData(templateId)
            ]);
            
            return results;
        } catch (error) {
            console.error('Error submitting all statements:', error);
            throw error;
        }
    }, [submitIncomeStatementData, submitCashFlowStatementData, submitBalanceSheetData]);
    
    return {
        submitIncomeStatementData,
        submitCashFlowStatementData,
        submitBalanceSheetData,
        submitStatementData,
        submitAllStatementData
    };
}; 