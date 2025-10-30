/**
 * Centralized field mappings for API transformations
 * This handles the inconsistent naming between form fields and API expectations
 */

export const INCOME_STATEMENT_FIELD_MAPPING = {
  // Form field name -> API field name
  revenues: 'revenue',
  cogs: 'cogs',
  sgaExpenses: 'sga',
  otherExpenses: 'otherExpenses',
  depreciation: 'depreciation',
  interestExpense: 'interestExpense',
  currentTax: 'currentTax',
  deferredTax: 'deferredTax'
} as const;

export const CASH_FLOW_STATEMENT_FIELD_MAPPING = {
  // Form field name -> API field name
  cashFromAccountsReceivable: 'accountsReceivable',
  cashFromInventory: 'inventory', 
  cashFromAccountsPayable: 'accountsPayable',
  capitalExpenditure: 'capitalExpenditure',
  lineOfCreditIssueRepay: 'lineOfCreditIssue',
  termLoanIssueRepay: 'termLoanIssue',
  equityIssueBuyback: 'equityIssue',
  paymentOfDividends: 'paymentOfDividends'
} as const;

export const BALANCE_SHEET_FIELD_MAPPING = {
  // Form field name -> API field name
  cash: 'cash',
  accountsReceivable: 'accountsReceivable',
  inventory: 'inventory',
  propertyPlantEquipment: 'propertyPlanAndEquipment', // Fix the naming inconsistency
  accountsPayable: 'accountsPayable',
  lineOfCredit: 'lineOfCredit',
  termLoan: 'termLoan',
  deferredTaxes: 'deferredTax',
  equityCapital: 'equityCapital',
  retainedEarnings: 'retainedEarnings'
} as const;

/**
 * Transform form data to API format using field mappings
 */
export const transformFormToAPI = <T extends Record<string, any>>(
  formData: T,
  fieldMapping: Record<string, string>,
  extractYearValues: (yearValueArray: Array<{year: string, value?: number}>) => number[]
) => {
  const apiData: Record<string, number[]> = {};
  
  Object.entries(formData).forEach(([formFieldName, yearValueArray]) => {
    const apiFieldName = fieldMapping[formFieldName] || formFieldName;
    apiData[apiFieldName] = extractYearValues(yearValueArray);
  });
  
  return apiData;
};

/**
 * Transform API data to form format using reverse field mappings
 */
export const transformAPIToForm = <T extends Record<string, number[]>>(
  apiData: T,
  fieldMapping: Record<string, string>,
  createYearValueArray: (apiValues?: number[], yearsToUse?: string[]) => Array<{year: string, value?: number}>,
  yearsToUse?: string[]
) => {
  const formData: Record<string, Array<{year: string, value?: number}>> = {};
  
  // Create reverse mapping (API field name -> form field name)
  const reverseMapping = Object.fromEntries(
    Object.entries(fieldMapping).map(([formField, apiField]) => [apiField, formField])
  );
  
  Object.entries(apiData).forEach(([apiFieldName, values]) => {
    const formFieldName = reverseMapping[apiFieldName] || apiFieldName;
    formData[formFieldName] = createYearValueArray(values, yearsToUse);
  });
  
  return formData;
}; 