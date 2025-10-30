import { z } from "zod"

// Configure Module Schema
export const configureSchema = z.object({
    baseYear: z
        .string()
        .min(1, "Base year is required")
        .refine((val) => {
            const num = Number.parseInt(val)
            return !isNaN(num) && num >= 2000 && num <= 2100
        }, "Must be a valid year between 2000 and 2100"),
    historicalPeriods: z
        .string()
        .min(1, "Historical periods is required")
        .refine((val) => {
            const num = Number.parseInt(val)
            return !isNaN(num) && num >= 0 && num <= 10
        }, "Must be a number between 0 and 10"),
    forecastingPeriods: z
        .string()
        .min(1, "Forecasting periods is required")
        .refine((val) => {
            const num = Number.parseInt(val)
            return !isNaN(num) && num >= 1 && num <= 10
        }, "Must be a number between 1 and 10"),
    numberFormat: z.enum(["actual", "thousands", "millions"], {
        required_error: "Please select a number format",
    }),
    currency: z.enum(["usd", "eur", "gbp", "cad", "aud", "dzd"], {
        required_error: "Please select a currency",
    }),
})

// Individual year value schema - base version (optional fields)
const baseYearValueSchema = z.object({
    year: z.string(),
    value: z.union([z.string(), z.number()]).optional(),
})

// Required year value schema - for required fields
const requiredYearValueSchema = z.object({
    year: z.string(),
    value: z
        .union([z.string(), z.number()])
        .refine((val) => {
            if (val === "" || val === null || val === undefined) {
                return false
            }
            const num = Number(val)
            return !isNaN(num) && num > 0
        }, {
            message: "This field is required and must be greater than 0",
        }),
})

// Income Statement Schema with proper field-level validation
export const incomeStatementSchema = z.object({
    revenues: z.array(requiredYearValueSchema),
    cogs: z.array(requiredYearValueSchema),
    sgaExpenses: z.array(requiredYearValueSchema),
    otherExpenses: z.array(baseYearValueSchema),
    depreciation: z.array(requiredYearValueSchema),
    interestExpense: z.array(requiredYearValueSchema),
    currentTax: z.array(requiredYearValueSchema),
    deferredTax: z.array(requiredYearValueSchema),
})

// Cash Flow Statement Schema with field-level validation
export const cashFlowStatementSchema = z.object({
    cashFromAccountsReceivable: z.array(requiredYearValueSchema),
    cashFromInventory: z.array(requiredYearValueSchema),
    cashFromAccountsPayable: z.array(requiredYearValueSchema),
    capitalExpenditure: z.array(requiredYearValueSchema),
    lineOfCreditIssueRepay: z.array(requiredYearValueSchema),
    termLoanIssueRepay: z.array(requiredYearValueSchema),
    equityIssueBuyback: z.array(requiredYearValueSchema),
    paymentOfDividends: z.array(requiredYearValueSchema),
})

// Balance Sheet Schema with enhanced validation
export const balanceSheetSchema = z.object({
    cash: z.array(requiredYearValueSchema),
    accountsReceivable: z.array(requiredYearValueSchema),
    inventory: z.array(requiredYearValueSchema),
    propertyPlantEquipment: z.array(requiredYearValueSchema),
    // Liabilities
    accountsPayable: z.array(requiredYearValueSchema),
    lineOfCredit: z.array(requiredYearValueSchema),
    termLoan: z.array(requiredYearValueSchema),
    deferredTaxes: z.array(requiredYearValueSchema),
    // Equity
    equityCapital: z.array(requiredYearValueSchema),
    retainedEarnings: z.array(requiredYearValueSchema),
})

// Feasibility Model Schema
export const feasibilityConfigureSchema = z.object({
    baseYear: z
        .string()
        .min(1, "Base year is required")
        .refine((val) => {
            const num = Number.parseInt(val)
            return !isNaN(num) && num >= 2000 && num <= 2100
        }, "Must be a valid year between 2000 and 2100"),
    periodType: z.enum(["years", "quarters", "months"], {
        required_error: "Please select a period type",
    }),
    forecastingPeriod: z
        .string()
        .min(1, "Forecasting period is required")
        .refine((val) => {
            const num = Number.parseInt(val)
            return !isNaN(num) && num >= 1 && num <= 20
        }, "Must be a number between 1 and 20"),
    numberFormat: z.enum(["actual", "thousands", "millions"], {
        required_error: "Please select a number format",
    }),
    currency: z.enum(["usd", "eur", "gbp", "cad", "aud", "dzd"], {
        required_error: "Please select a currency",
    }),
    products: z.array(z.object({
        name: z.string().min(1, "Product name is required"),
        unitPrice: z.number().min(0, "Unit price must be positive")
    })).min(1, "At least one product is required"),
    taxRate: z.enum(["annual", "quarterly"], {
        required_error: "Please select a tax rate frequency",
    }),
})

export type ConfigureFormData = z.infer<typeof configureSchema>
export type FeasibilityConfigureFormData = z.infer<typeof feasibilityConfigureSchema>

// Revenue & CapEx Assumptions Schema
export const revenueCapexAssumptionsSchema = z.object({
  capExAssumptions: z.array(z.object({
    aspect: z.string().min(1, "Aspect name is required"),
    amount: z.string().min(1, "Amount is required").refine((val) => {
      const num = Number(val)
      return !isNaN(num) && num >= 0
    }, "Must be a valid positive number")
  })).min(1, "At least one capital expenditure assumption is required"),
  unitSalesGrowth: z.array(z.object({
    year: z.string(),
    value: z.string().refine((val) => {
      const num = Number(val)
      return !isNaN(num) && num >= 0 && num <= 1
    }, "Must be a valid growth rate between 0 and 1 (e.g., 0.1 for 10%)")
  })),
  firstYearSells: z.array(z.object({
    productName: z.string(),
    bestScenario: z.string().min(1, "Best scenario is required").refine((val) => {
      const num = Number(val)
      return !isNaN(num) && num >= 0
    }, "Must be a valid positive number"),
    normalScenario: z.string().min(1, "Normal scenario is required").refine((val) => {
      const num = Number(val)
      return !isNaN(num) && num >= 0
    }, "Must be a valid positive number"),
    worstScenario: z.string().min(1, "Worst scenario is required").refine((val) => {
      const num = Number(val)
      return !isNaN(num) && num >= 0
    }, "Must be a valid positive number")
  }))
})

export type RevenueCapexAssumptionsFormData = z.infer<typeof revenueCapexAssumptionsSchema>

// Financial Performance Yearly Schema
export const financialPerformanceYearlySchema = z.object({
  taxRate: z.array(z.object({
    year: z.string(),
    value: z.string().refine((val) => {
      const num = Number(val)
      return !isNaN(num) && num >= 0 && num <= 1
    }, "Must be a valid tax rate between 0 and 1 (e.g., 0.15 for 15%)")
  })),
  costs: z.array(z.object({
    name: z.string().min(1, "Cost name is required"),
    values: z.array(z.object({
      year: z.string(),
      value: z.string().refine((val) => {
        const num = Number(val)
        return !isNaN(num) && num >= 0
      }, "Must be a valid positive number")
    }))
  })).min(1, "At least one cost item is required"),
  expenses: z.array(z.object({
    name: z.string().min(1, "Expense name is required"),
    values: z.array(z.object({
      year: z.string(),
      value: z.string().refine((val) => {
        const num = Number(val)
        return !isNaN(num) && num >= 0
      }, "Must be a valid positive number")
    }))
  })).min(1, "At least one expense item is required")
})

export type FinancialPerformanceYearlyFormData = z.infer<typeof financialPerformanceYearlySchema>
export type IncomeStatementFormData = z.infer<typeof incomeStatementSchema>
export type CashFlowStatementFormData = z.infer<typeof cashFlowStatementSchema>
export type BalanceSheetFormData = z.infer<typeof balanceSheetSchema>
