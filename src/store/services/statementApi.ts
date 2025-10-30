import { baseApi } from './baseApi';

export interface StatementSubmitRequest {
  columns: string[];
  // Income Statement fields
  revenue?: number[];
  cogs?: number[];
  sga?: number[];
  otherExpenses?: number[];
  depreciation?: number[];
  interestExpense?: number[];
  currentTax?: number[];
  deferredTax?: number[];
  // Cash Flow Statement fields
  cashFromAccountsReceivable?: number[];
  cashFromInventory?: number[];
  cashFromAccountsPayable?: number[];
  capitalExpenditure?: number[];
  lineOfCreditIssueRepay?: number[];
  termLoanIssueRepay?: number[];
  equityIssueBuyback?: number[];
  paymentOfDividends?: number[];
  // Balance Sheet fields
  cash?: number[];
  accountsReceivable?: number[];
  inventory?: number[];
  propertyPlantEquipment?: number[];
  accountsPayable?: number[];
  lineOfCredit?: number[];
  termLoan?: number[];
  deferredTaxes?: number[];
  equityCapital?: number[];
  retainedEarnings?: number[];
}

export interface StatementSubmitResponse {
  success: boolean;
  data?: any;
  message?: string;
}

export interface ConfigUpdateRequest {
  name: string;
  reportSettings: {
    baseYear: number;
    forecastingPeriod: number;
    historicalPeriod?: number; // Optional for templates that don't use historical periods
    numberFormat: string;
    currency: string;
    // Optional fields for different template types
    periodType?: string;
    products?: Array<{ name: string; unitPrice: number }>;
    taxRate?: string;
  };
}

export const statementApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    submitStatement: builder.mutation<StatementSubmitResponse, {
      id: string | number;
      statementType: string;
      data: StatementSubmitRequest;
    }>({
      query: ({ id, statementType, data }) => ({
        url: `/project_template/${id}/${statementType}`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['ProjectTemplate'],
    }),
    
    updateTemplateConfig: builder.mutation<StatementSubmitResponse, {
      id: string | number;
      data: ConfigUpdateRequest;
    }>({
      query: ({ id, data }) => ({
        url: `/project_template/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['ProjectTemplate'],
    }),
  }),
});

export const {
  useSubmitStatementMutation,
  useUpdateTemplateConfigMutation,
} = statementApi;
