"use client";

import { Form } from "@/components/ui/form";
import { HelpCircleIcon, Info } from "lucide-react";
import { useParams } from "next/navigation";
import { type BalanceSheetFormData, balanceSheetSchema } from "@/lib/schemas";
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

interface BalanceSheetModuleProps {
  templateId?: string;
  balanceSheet?: any; // Direct balance sheet data instead of entire template
  historicalYears?: string[];
}

export interface BalanceSheetModuleRef {
  validateForm: () => Promise<boolean>;
  submitForm: () => Promise<boolean>;
}

export const BalanceSheetModule = forwardRef<
  BalanceSheetModuleRef,
  BalanceSheetModuleProps
>(function BalanceSheetModule(
  { templateId, balanceSheet, historicalYears = [] },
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
    () => createStatementUtils(historicalYears, []),
    [historicalYears]
  );

  const structuredBalanceSheet = useMemo(() => {
    if (!balanceSheet?.input) {
      const emptyData: BalanceSheetFormData = {
        cash: historicalYears.map((year: string) => ({ year, value: "" })),
        accountsReceivable: historicalYears.map((year: string) => ({
          year,
          value: "",
        })),
        inventory: historicalYears.map((year: string) => ({ year, value: "" })),
        propertyPlantEquipment: historicalYears.map((year: string) => ({
          year,
          value: "",
        })),
        accountsPayable: historicalYears.map((year: string) => ({
          year,
          value: "",
        })),
        lineOfCredit: historicalYears.map((year: string) => ({
          year,
          value: "",
        })),
        termLoan: historicalYears.map((year: string) => ({ year, value: "" })),
        deferredTaxes: historicalYears.map((year: string) => ({
          year,
          value: "",
        })),
        equityCapital: historicalYears.map((year: string) => ({
          year,
          value: "",
        })),
        retainedEarnings: historicalYears.map((year: string) => ({
          year,
          value: "",
        })),
      };
      return emptyData;
    }
    return {
      cash: historicalYears.map((year: string, index: number) => ({
        year,
        // Auto-populate cash from cash flow statement ending cash if available
        value:
          balanceSheet.output?.cash?.[index] ||
          balanceSheet.input.cash?.[index] ||
          "",
      })),
      accountsReceivable: historicalYears.map(
        (year: string, index: number) => ({
          year,
          value: balanceSheet.input.accountsReceivable?.[index] ?? "",
        })
      ),
      inventory: historicalYears.map((year: string, index: number) => ({
        year,
        value: balanceSheet.input.inventory?.[index] ?? "",
      })),
      propertyPlantEquipment: historicalYears.map(
        (year: string, index: number) => ({
          year,
          // Fix field mapping: API returns 'propertyPlanAndEquipment', not 'propertyPlantEquipment'
          value:
            balanceSheet.output?.propertyPlanAndEquipment?.[index] ||
            balanceSheet.input.propertyPlanAndEquipment?.[index] ||
            "",
        })
      ),
      accountsPayable: historicalYears.map((year: string, index: number) => ({
        year,
        value: balanceSheet.input.accountsPayable?.[index] ?? "",
      })),
      lineOfCredit: historicalYears.map((year: string, index: number) => ({
        year,
        value: balanceSheet.input.lineOfCredit?.[index] ?? "",
      })),
      termLoan: historicalYears.map((year: string, index: number) => ({
        year,
        value: balanceSheet.input.termLoan?.[index] ?? "",
      })),
      deferredTaxes: historicalYears.map((year: string, index: number) => ({
        year,
        value: balanceSheet.input.deferredTax?.[index] ?? "",
      })),
      equityCapital: historicalYears.map((year: string, index: number) => ({
        year,
        value: balanceSheet.input.equityCapital?.[index] ?? "",
      })),
      retainedEarnings: historicalYears.map((year: string, index: number) => ({
        year,
        value: balanceSheet.input.retainedEarnings?.[index] ?? "",
      })),
    };
  }, [balanceSheet?.input, balanceSheet?.output, historicalYears]);

  const allYears = historicalYears;

  const form = useForm<BalanceSheetFormData>({
    resolver: zodResolver(balanceSheetSchema),
    defaultValues: structuredBalanceSheet,
    mode: "onChange",
  });

  const cashArray = useFieldArray({ control: form.control, name: "cash" });
  const accountsReceivableArray = useFieldArray({
    control: form.control,
    name: "accountsReceivable",
  });
  const inventoryArray = useFieldArray({
    control: form.control,
    name: "inventory",
  });
  const propertyPlantEquipmentArray = useFieldArray({
    control: form.control,
    name: "propertyPlantEquipment",
  });
  const accountsPayableArray = useFieldArray({
    control: form.control,
    name: "accountsPayable",
  });
  const lineOfCreditArray = useFieldArray({
    control: form.control,
    name: "lineOfCredit",
  });
  const termLoanArray = useFieldArray({
    control: form.control,
    name: "termLoan",
  });
  const deferredTaxesArray = useFieldArray({
    control: form.control,
    name: "deferredTaxes",
  });
  const equityCapitalArray = useFieldArray({
    control: form.control,
    name: "equityCapital",
  });
  const retainedEarningsArray = useFieldArray({
    control: form.control,
    name: "retainedEarnings",
  });

  useEffect(() => {
    form.reset(structuredBalanceSheet);
  }, [structuredBalanceSheet]);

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

          const apiData = {
            columns: utils.generateHistoricalColumns(),
            accountsReceivable: convertToNumbers(formData.accountsReceivable),
            inventory: convertToNumbers(formData.inventory),
            propertyPlanAndEquipment: convertToNumbers(
              formData.propertyPlantEquipment
            ),
            accountsPayable: convertToNumbers(formData.accountsPayable),
            lineOfCredit: convertToNumbers(formData.lineOfCredit),
            termLoan: convertToNumbers(formData.termLoan),
            deferredTax: convertToNumbers(formData.deferredTaxes),
            equityCapital: convertToNumbers(formData.equityCapital),
            retainedEarnings: convertToNumbers(formData.retainedEarnings),
          };

          const result = await submitStatement({
            id: paramId,
            statementType: "balance-sheet",
            data: apiData,
          }).unwrap();

          console.log("Balance sheet submitted successfully:", result);
          return true;
        } catch (apiError) {
          console.error("Error submitting balance sheet to API:", apiError);
          return false;
        }
      }
      return true;
    } catch (error) {
      console.error("Error saving balance sheet:", error);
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
      cash: "Cash",
      accountsReceivable: "Accounts Receivable",
      inventory: "Inventory",
      propertyPlantEquipment: "Property Plant Equipment",
      accountsPayable: "Accounts Payable",
      lineOfCredit: "Line Of Credit",
      termLoan: "Term Loan",
      deferredTaxes: "Deferred Taxes",
      equityCapital: "Equity Capital",
      retainedEarnings: "Retained Earnings",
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
        <h3 className="mt-3 text-sm font-normal text-gray-700">
          Define the financial position of your business at specific points in
          time.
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

          {/* Assets */}
          <div>
            <div className="col-span-full">
              <h3 className="text-base font-medium inline-flex items-center gap-2">
                Assets
                <Tooltip>
                  <TooltipTrigger>
                    <HelpCircleIcon className="size-4" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Resources owned by the business</p>
                  </TooltipContent>
                </Tooltip>
              </h3>
              <p className="text-gray-600 text-sm font-normal">
                Current and non-current assets of the business.
              </p>
            </div>
            <div className="mt-3">
              <RenderFinancialInputs
                fieldArray={cashArray}
                fieldName="cash"
                label="Cash"
                description={
                  balanceSheet?.output?.cash
                    ? "Cash and cash equivalents (auto-calculated from Cash Flow Statement)"
                    : "Cash and cash equivalents"
                }
                required={true}
                allYears={allYears}
                utils={utils}
                form={form}
                readOnly={!!balanceSheet?.output?.cash}
              />
              <RenderFinancialInputs
                fieldArray={accountsReceivableArray}
                fieldName="accountsReceivable"
                label="Accounts Receivable"
                description="Money owed by customers"
                allYears={allYears}
                required={true}
                utils={utils}
                form={form}
              />
              <RenderFinancialInputs
                fieldArray={inventoryArray}
                fieldName="inventory"
                label="Inventory"
                description="Goods held for sale"
                allYears={allYears}
                required={true}
                utils={utils}
                form={form}
              />
              <RenderFinancialInputs
                fieldArray={propertyPlantEquipmentArray}
                fieldName="propertyPlantEquipment"
                label="Property, Plant & Equipment"
                description={
                  balanceSheet?.output?.propertyPlanAndEquipment
                    ? "Fixed assets used in operations (auto-calculated from Cash Flow Statement)"
                    : "Fixed assets used in operations"
                }
                allYears={allYears}
                required={true}
                utils={utils}
                form={form}
                readOnly={!!balanceSheet?.output?.propertyPlanAndEquipment}
              />
            </div>
          </div>

          {/* Liabilities */}
          <div>
            <div className="col-span-full">
              <h3 className="text-base font-medium inline-flex items-center gap-2">
                Liabilities
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-4 w-4 text-gray-500" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Debts and obligations of the business</p>
                  </TooltipContent>
                </Tooltip>
              </h3>
              <p className="text-gray-600 text-sm font-normal">
                Current and non-current liabilities of the business.
              </p>
            </div>
            <div className="mt-3">
              <RenderFinancialInputs
                fieldArray={accountsPayableArray}
                fieldName="accountsPayable"
                label="Accounts Payable"
                description="Money owed to suppliers"
                allYears={allYears}
                required={true}
                utils={utils}
                form={form}
              />
              <RenderFinancialInputs
                fieldArray={lineOfCreditArray}
                fieldName="lineOfCredit"
                label="Line of Credit"
                description="Short-term borrowing facility"
                allYears={allYears}
                required={true}
                utils={utils}
                form={form}
              />
              <RenderFinancialInputs
                fieldArray={termLoanArray}
                fieldName="termLoan"
                label="Term Loan"
                description="Long-term debt obligations"
                allYears={allYears}
                required={true}
                utils={utils}
                form={form}
              />
              <RenderFinancialInputs
                fieldArray={deferredTaxesArray}
                fieldName="deferredTaxes"
                label="Deferred Taxes"
                description="Tax liabilities for future periods"
                allYears={allYears}
                required={true}
                utils={utils}
                form={form}
              />
            </div>
          </div>

          {/* Equity */}
          <div>
            <div className="col-span-full">
              <h3 className="text-base font-medium inline-flex items-center gap-2">
                Equity
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-4 w-4 text-gray-500" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Owner's stake in the business</p>
                  </TooltipContent>
                </Tooltip>
              </h3>
              <p className="text-gray-600 text-sm font-normal">
                Owner's equity and retained earnings.
              </p>
            </div>
            <div className="mt-3">
              <RenderFinancialInputs
                fieldArray={equityCapitalArray}
                fieldName="equityCapital"
                label="Equity Capital"
                description="Owner's investment in the business"
                allYears={allYears}
                required={true}
                utils={utils}
                form={form}
              />
              <RenderFinancialInputs
                fieldArray={retainedEarningsArray}
                fieldName="retainedEarnings"
                label="Retained Earnings"
                description="Accumulated profits retained in the business"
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
