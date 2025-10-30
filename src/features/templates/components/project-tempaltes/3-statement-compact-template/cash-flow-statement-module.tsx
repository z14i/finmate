"use client";

import { Form } from "@/components/ui/form";
import { HelpCircleIcon, Info } from "lucide-react";
import { useParams } from "next/navigation";
import {
  type CashFlowStatementFormData,
  cashFlowStatementSchema,
} from "@/lib/schemas";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
} from "react";
import { useProjects } from "@/features/projects/hooks/use-project";
import { createStatementUtils } from "@/utils/statementUtils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { RenderFinancialInputs } from "@/features/templates/components/RenderFinancialInputs";

interface CashFlowStatementModuleProps {
  templateId?: string;
  cashFlowStatement?: any; // Direct cash flow statement data instead of entire template
  forecastingYears?: string[];
  historicalYears?: string[];
}

export interface CashFlowStatementModuleRef {
  validateForm: () => Promise<boolean>;
  submitForm: () => Promise<boolean>;
}

export const CashFlowStatementModule = forwardRef<
  CashFlowStatementModuleRef,
  CashFlowStatementModuleProps
>(function CashFlowStatementModule(
  {
    templateId,
    cashFlowStatement,
    forecastingYears = [],
    historicalYears = [],
  },
  ref
) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isSubmitting, setIsSubmitting] = useState(false);
  const params = useParams();
  const paramId =
    templateId ||
    (typeof params.templateId === "string"
      ? params.templateId
      : Array.isArray(params.templateId)
      ? params.templateId[0]
      : undefined);
  const { submitStatement } = useProjects();

  const utils = useMemo(
    () => createStatementUtils(historicalYears, forecastingYears),
    [historicalYears, forecastingYears]
  );

  const structuredCashFlowStatement = useMemo(() => {
    if (!cashFlowStatement?.input) {
      const emptyData: CashFlowStatementFormData = {
        cashFromAccountsReceivable: utils
          .getAllYears()
          .map((year: string) => ({ year, value: "" })),
        cashFromInventory: utils
          .getAllYears()
          .map((year: string) => ({ year, value: "" })),
        cashFromAccountsPayable: utils
          .getAllYears()
          .map((year: string) => ({ year, value: "" })),
        capitalExpenditure: utils
          .getAllYears()
          .map((year: string) => ({ year, value: "" })),
        lineOfCreditIssueRepay: utils
          .getAllYears()
          .map((year: string) => ({ year, value: "" })),
        termLoanIssueRepay: utils
          .getAllYears()
          .map((year: string) => ({ year, value: "" })),
        equityIssueBuyback: utils
          .getAllYears()
          .map((year: string) => ({ year, value: "" })),
        paymentOfDividends: utils
          .getAllYears()
          .map((year: string) => ({ year, value: "" })),
      };
      return emptyData;
    }
    return {
      cashFromAccountsReceivable: utils
        .getAllYears()
        .map((year: string, index: number) => ({
          year,
          value:
            cashFlowStatement.input.cashFromAccountsReceivable?.[index] ?? "",
        })),
      cashFromInventory: utils
        .getAllYears()
        .map((year: string, index: number) => ({
          year,
          value: cashFlowStatement.input.cashFromInventory?.[index] ?? "",
        })),
      cashFromAccountsPayable: utils
        .getAllYears()
        .map((year: string, index: number) => ({
          year,
          value: cashFlowStatement.input.cashFromAccountsPayable?.[index] ?? "",
        })),
      capitalExpenditure: utils
        .getAllYears()
        .map((year: string, index: number) => ({
          year,
          value: cashFlowStatement.input.capitalExpenditure?.[index] ?? "",
        })),
      lineOfCreditIssueRepay: utils
        .getAllYears()
        .map((year: string, index: number) => ({
          year,
          value: cashFlowStatement.input.lineOfCreditIssueRepay?.[index] ?? "",
        })),
      termLoanIssueRepay: utils
        .getAllYears()
        .map((year: string, index: number) => ({
          year,
          value: cashFlowStatement.input.termLoanIssueRepay?.[index] ?? "",
        })),
      equityIssueBuyback: utils
        .getAllYears()
        .map((year: string, index: number) => ({
          year,
          value: cashFlowStatement.input.equityIssueBuyback?.[index] ?? "",
        })),
      paymentOfDividends: utils
        .getAllYears()
        .map((year: string, index: number) => ({
          year,
          value: cashFlowStatement.input.paymentOfDividends?.[index] ?? "",
        })),
    };
  }, [cashFlowStatement, utils]);

  const allYears = utils.getAllYears();

  const form = useForm<CashFlowStatementFormData>({
    resolver: zodResolver(cashFlowStatementSchema),
    defaultValues: structuredCashFlowStatement,
    mode: "onChange",
  });

  const cashFromAccountsReceivableArray = useFieldArray({
    control: form.control,
    name: "cashFromAccountsReceivable",
  });
  const cashFromInventoryArray = useFieldArray({
    control: form.control,
    name: "cashFromInventory",
  });
  const cashFromAccountsPayableArray = useFieldArray({
    control: form.control,
    name: "cashFromAccountsPayable",
  });
  const capitalExpenditureArray = useFieldArray({
    control: form.control,
    name: "capitalExpenditure",
  });
  const lineOfCreditIssueRepayArray = useFieldArray({
    control: form.control,
    name: "lineOfCreditIssueRepay",
  });
  const termLoanIssueRepayArray = useFieldArray({
    control: form.control,
    name: "termLoanIssueRepay",
  });
  const equityIssueBuybackArray = useFieldArray({
    control: form.control,
    name: "equityIssueBuyback",
  });
  const paymentOfDividendsArray = useFieldArray({
    control: form.control,
    name: "paymentOfDividends",
  });

  useEffect(() => {
    form.reset(structuredCashFlowStatement);
  }, [structuredCashFlowStatement, form]);

  const validateForm = async (): Promise<boolean> => {
    return await form.trigger();
  };

  const submitForm = async (): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      const isValid = await form.trigger();
      if (!isValid) {
        console.log("Form validation failed");
        return false;
      }

      if (paramId) {
        try {
          const formData = form.getValues();
          // Convert form data to API format
          const convertToNumbers = (
            yearValueArray: Array<{ year: string; value?: string | number }>
          ) => {
            return yearValueArray.map((item) => {
              const numValue = Number(item.value);
              return isNaN(numValue) ? 0 : numValue;
            });
          };

          const firstHistoricalYear =
            historicalYears.length > 0
              ? Number.parseInt(historicalYears[0])
              : new Date().getFullYear();

          const apiData = {
            columns: utils.generateColumns(),
            accountsReceivable: convertToNumbers(
              formData.cashFromAccountsReceivable
            ),
            inventory: convertToNumbers(formData.cashFromInventory),
            accountsPayable: convertToNumbers(formData.cashFromAccountsPayable),
            capitalExpenditure: convertToNumbers(formData.capitalExpenditure),
            lineOfCreditIssue: convertToNumbers(
              formData.lineOfCreditIssueRepay
            ),
            termLoanIssue: convertToNumbers(formData.termLoanIssueRepay),
            equityIssue: convertToNumbers(formData.equityIssueBuyback),
            paymentOfDividends: convertToNumbers(formData.paymentOfDividends),
            beginningOfTheYear: firstHistoricalYear,
          };

          const result = await submitStatement({
            id: paramId,
            statementType: "cash-flow-statement",
            data: apiData,
          }).unwrap();

          console.log("Cash flow statement submitted successfully:", result);
          return true;
        } catch (apiError) {
          console.error(
            "Error submitting cash flow statement to API:",
            apiError
          );
          return false;
        }
      }
      return true;
    } catch (error) {
      console.error("Error saving cash flow statement:", error);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  useImperativeHandle(ref, () => ({
    validateForm,
    submitForm,
  }));

  // Fixed function to properly access nested error structure
  const getMissingRequiredFields = () => {
    const errors = form.formState.errors;
    const missingFields: string[] = [];

    // Field name mapping for better display
    const fieldLabels: Record<string, string> = {
      cashFromAccountsReceivable: "Cash From Accounts Receivable",
      cashFromInventory: "Cash From Inventory",
      cashFromAccountsPayable: "Cash From Accounts Payable",
      capitalExpenditure: "Capital Expenditure",
      lineOfCreditIssueRepay: "Line Of Credit Issue/Repay",
      termLoanIssueRepay: "Term Loan Issue/Repay",
      equityIssueBuyback: "Equity Issue/Buyback",
      paymentOfDividends: "Payment Of Dividends",
    };

    Object.keys(errors).forEach((fieldKey) => {
      const fieldErrors = errors[fieldKey as keyof typeof errors] as any;

      if (Array.isArray(fieldErrors)) {
        fieldErrors.forEach((error: any, index: number) => {
          // Check if error exists and has the nested structure
          if (error && error.value && error.value.message) {
            const fieldLabel = fieldLabels[fieldKey] || fieldKey;
            const year = allYears[index] || `Year ${index + 1}`;
            missingFields.push(`${fieldLabel} ${year}: ${error.value.message}`);
          }
          // Fallback for direct error structure
          else if (error && error.message) {
            const fieldLabel = fieldLabels[fieldKey] || fieldKey;
            const year = allYears[index] || `Year ${index + 1}`;
            missingFields.push(`${fieldLabel} ${year}: ${error.message}`);
          }
        });
      }
    });

    return missingFields;
  };

  const missingFields = getMissingRequiredFields();

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <h3 className="mt-3 text-sm font-normal text-brand-primary-text">
          Define cash flow from operating, investing, and financing activities.
        </h3>

        {/* Debug info - remove this in production */}
        {process.env.NODE_ENV === "development" && (
          <details className="p-2 bg-gray-100 rounded text-xs">
            <summary>Debug: Form Errors</summary>
            <pre>{JSON.stringify(form.formState.errors, null, 2)}</pre>
          </details>
        )}

        <Form {...form}>
          {(Object.keys(form.formState.errors).length > 0 ||
            missingFields.length > 0) && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm font-medium text-red-800 mb-2">
                Please fix the following errors:
              </p>
              {missingFields.length > 0 && (
                <ul className="text-sm text-red-600 space-y-1 mb-2">
                  {missingFields.map((field, index) => (
                    <li key={index}>• {field}</li>
                  ))}
                </ul>
              )}
              {form.formState.errors.root && (
                <p className="text-sm text-red-600">
                  • {form.formState.errors.root.message}
                </p>
              )}
            </div>
          )}

          {/* Operating Activities */}
          <div>
            <div className="col-span-full">
              <h3 className="text-base font-medium inline-flex items-center gap-2">
                Operating Activities
                <Tooltip>
                  <TooltipTrigger>
                    <HelpCircleIcon className="size-4" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Cash flows from day-to-day business operations</p>
                  </TooltipContent>
                </Tooltip>
              </h3>
              <p className="text-gray-600 text-sm font-normal">
                Cash flows from working capital changes and operating
                activities.
              </p>
            </div>
            <div className="mt-3">
              <RenderFinancialInputs
                fieldArray={cashFromAccountsReceivableArray}
                fieldName="cashFromAccountsReceivable"
                label="Cash from Accounts Receivable"
                description="Changes in accounts receivable"
                required={true}
                allYears={allYears}
                utils={utils}
                form={form}
              />
              <RenderFinancialInputs
                fieldArray={cashFromInventoryArray}
                fieldName="cashFromInventory"
                label="Cash from Inventory"
                description="Changes in inventory levels"
                allYears={allYears}
                required={true}
                utils={utils}
                form={form}
              />
              <RenderFinancialInputs
                fieldArray={cashFromAccountsPayableArray}
                fieldName="cashFromAccountsPayable"
                label="Cash from Accounts Payable"
                description="Changes in accounts payable"
                allYears={allYears}
                required={true}
                utils={utils}
                form={form}
              />
            </div>
          </div>

          {/* Investing Activities */}
          <div>
            <div className="col-span-full">
              <h3 className="text-base font-medium inline-flex items-center gap-2">
                Investing Activities
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-4 w-4 text-gray-500" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Cash flows from investment in assets</p>
                  </TooltipContent>
                </Tooltip>
              </h3>
              <p className="text-gray-600 text-sm font-normal">
                Cash flows from purchases and sales of long-term assets.
              </p>
            </div>
            <div className="mt-3">
              <RenderFinancialInputs
                fieldArray={capitalExpenditureArray}
                fieldName="capitalExpenditure"
                label="Capital Expenditure"
                description="Investment in property, plant, and equipment"
                allYears={allYears}
                required={true}
                utils={utils}
                form={form}
              />
            </div>
          </div>

          {/* Financing Activities */}
          <div>
            <div className="col-span-full">
              <h3 className="text-base font-medium inline-flex items-center gap-2">
                Financing Activities
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-4 w-4 text-gray-500" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Cash flows from financing operations</p>
                  </TooltipContent>
                </Tooltip>
              </h3>
              <p className="text-gray-600 text-sm font-normal">
                Cash flows from debt and equity financing activities.
              </p>
            </div>
            <div className="mt-3">
              <RenderFinancialInputs
                fieldArray={lineOfCreditIssueRepayArray}
                fieldName="lineOfCreditIssueRepay"
                label="Line of Credit Issue/Repay"
                description="Net borrowing or repayment of line of credit"
                allYears={allYears}
                required={true}
                utils={utils}
                form={form}
              />
              <RenderFinancialInputs
                fieldArray={termLoanIssueRepayArray}
                fieldName="termLoanIssueRepay"
                label="Term Loan Issue/Repay"
                description="Net borrowing or repayment of term loans"
                allYears={allYears}
                required={true}
                utils={utils}
                form={form}
              />
              <RenderFinancialInputs
                fieldArray={equityIssueBuybackArray}
                fieldName="equityIssueBuyback"
                label="Equity Issue/Buyback"
                description="Net equity issuance or share buybacks"
                allYears={allYears}
                required={true}
                utils={utils}
                form={form}
              />
              <RenderFinancialInputs
                fieldArray={paymentOfDividendsArray}
                fieldName="paymentOfDividends"
                label="Payment of Dividends"
                description="Cash dividends paid to shareholders"
                allYears={allYears}
                required={true}
                utils={utils}
                form={form}
              />
            </div>
          </div>
        </Form>
      </div>
    </TooltipProvider>
  );
});
