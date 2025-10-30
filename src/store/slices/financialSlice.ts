import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// API Response Types
export interface YearValue {
    year: string
    value?: number
}

export interface APITemplateStatement {
    id?: number
    name?: string
    slug?: string
    type?: string
    input?: {
        columns?: string[]
        // Income Statement
        revenue?: number[]
        cogs?: number[]
        sga?: number[]
        otherExpenses?: number[]
        depreciation?: number[]
        interestExpense?: number[]
        currentTax?: number[]
        deferredTax?: number[]
        // Cash Flow Statement
        cashFromAccountsReceivable?: number[]
        cashFromInventory?: number[]
        cashFromAccountsPayable?: number[]
        capitalExpenditure?: number[]
        lineOfCreditIssueRepay?: number[]
        termLoanIssueRepay?: number[]
        equityIssueBuyback?: number[]
        paymentOfDividends?: number[]
        // Balance Sheet
        cash?: number[]
        accountsReceivable?: number[]
        inventory?: number[]
        propertyPlantEquipment?: number[]
        accountsPayable?: number[]
        lineOfCredit?: number[]
        termLoan?: number[]
        deferredTaxes?: number[]
        equityCapital?: number[]
        retainedEarnings?: number[]
    }
    output?: {
        columns?: string[]
        // Income Statement
        grossProfit?: number[]
        ebitda?: number[]
        ebit?: number[]
        ebt?: number[]
        netIncome?: number[]
        totalTax?: number[]
        // Cash Flow Statement
        operatingCashFlow?: number[]
        investingCashFlow?: number[]
        financingCashFlow?: number[]
        netCashFlow?: number[]
        // Balance Sheet
        totalAssets?: number[]
        totalLiabilities?: number[]
        totalEquity?: number[]
    }
    createdAt?: string
    updatedAt?: string
    projectTemplateId?: number
}

export interface APITemplate {
    id?: number
    name?: string
    highlight?: string
    description?: string
    slug?: string
    statements?: Array<{
        name?: string
        slug?: string
        previewFile?: string
    }>
    requiredPlanId?: number
    createdAt?: string
    updatedAt?: string
}

export interface APIProjectTemplate {
    id?: number
    projectId?: number
    userId?: number
    name?: string
    slug?: string
    reportSettings?: {
        baseYear?: number
        currency?: string
        numberFormat?: string
        historicalPeriod?: number
        forecastingPeriod?: number
    }
    createdAt?: string
    updatedAt?: string
    templateId?: number
    templateStatements?: APITemplateStatement[]
    template?: APITemplate
}

export interface ModuleStatus {
    isCompleted: boolean
    isUnlocked: boolean
    completionPercentage: number
    // Removed isLocked - it's redundant with isUnlocked
    // Module states:
    // - isUnlocked: false = LOCKED (user cannot interact)
    // - isUnlocked: true, isCompleted: false = ACTIVE (user can fill)
    // - isUnlocked: true, isCompleted: true = COMPLETED (user can edit)
}

export interface FinancialState {
    // UI state only (server state comes from RTK Query)
    forecastingYears: string[]
    historicalYears: string[]
    currentStep: number
    moduleStatuses: Record<string, ModuleStatus>
}

const initialModuleStatuses: Record<string, ModuleStatus> = {
    configure: { isCompleted: false, isUnlocked: true, completionPercentage: 0 },
    incomeStatement: { isCompleted: false, isUnlocked: false, completionPercentage: 0 },
    cashFlowStatement: { isCompleted: false, isUnlocked: false, completionPercentage: 0 },
    balanceSheet: { isCompleted: false, isUnlocked: false, completionPercentage: 0 },
}

const initialState: FinancialState = {
    forecastingYears: [],
    historicalYears: [],
    currentStep: 0,
    moduleStatuses: initialModuleStatuses,
}

export const financialSlice = createSlice({
    name: 'financial',
    initialState,
    reducers: {
        
        // Update module statuses
        updateModuleStatuses: (state, action: PayloadAction<Record<string, Partial<ModuleStatus>>>) => {
            const updates = action.payload;
            
            // Process each module key in the updates
            Object.keys(updates).forEach(moduleKey => {
                // If the module doesn't exist yet, create it
                if (!state.moduleStatuses[moduleKey]) {
                    state.moduleStatuses[moduleKey] = {
                        isCompleted: false,
                        isUnlocked: false,
                        completionPercentage: 0
                    };
                }
                
                // Update the module with the new values
                state.moduleStatuses[moduleKey] = {
                    ...state.moduleStatuses[moduleKey],
                    ...updates[moduleKey]
                };
            });
        },
        
        // Initialize years arrays
        initializeYears: (state, action: PayloadAction<{ forecastingYears: string[], historicalYears: string[] }>) => {
            const { forecastingYears, historicalYears } = action.payload;
            state.forecastingYears = forecastingYears;
            state.historicalYears = historicalYears;
        },
        
        // Navigation and step management
        setCurrentStep: (state, action: PayloadAction<number>) => {
            state.currentStep = action.payload;
        },
        
        goToNextStep: (state) => {
            state.currentStep += 1;
        },
        
        // Reset the entire state
        resetState: (state) => {
            state.forecastingYears = [];
            state.historicalYears = [];
            state.currentStep = 0;
            state.moduleStatuses = initialModuleStatuses;
        }
    }
});

export const {
    updateModuleStatuses,
    initializeYears,
    setCurrentStep,
    goToNextStep,
    resetState
} = financialSlice.actions;

export default financialSlice.reducer; 