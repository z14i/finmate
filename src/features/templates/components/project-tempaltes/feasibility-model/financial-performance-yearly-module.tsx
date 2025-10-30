"use client";

import { Form } from "@/components/ui/form";
import { HelpCircleIcon, Info, Plus, Trash2 } from "lucide-react";
import { useParams } from "next/navigation";
import {
  type FinancialPerformanceYearlyFormData,
  financialPerformanceYearlySchema,
} from "@/lib/schemas";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { forwardRef, useEffect, useImperativeHandle, useMemo } from "react";
import { useProjects } from "@/features/projects/hooks/use-project";
import { createStatementUtils } from "@/utils/statementUtils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ScrollableFinancialInputs } from "@/features/templates/components/project-tempaltes/feasibility-model/ScrollableFinancialInputs";

interface FinancialPerformanceYearlyModuleProps {
  templateId?: string;
  financialPerformanceStatement?: any; // Direct statement data
  forecastingYears?: string[];
  templateData?: any;
}

export interface FinancialPerformanceYearlyModuleRef {
  validateForm: () => Promise<boolean>;
  submitForm: () => Promise<boolean>;
}

export const FinancialPerformanceYearlyModule = forwardRef<
  FinancialPerformanceYearlyModuleRef,
  FinancialPerformanceYearlyModuleProps
>(function FinancialPerformanceYearlyModule(
  {
    templateId,
    financialPerformanceStatement,
    forecastingYears = [],
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    templateData,
  },
  ref
) {
  const params = useParams();
  const paramId =
    templateId ||
    (typeof params?.templateId === "string"
      ? params.templateId
      : Array.isArray(params.templateId)
      ? params.templateId[0]
      : undefined);

  const { submitStatement } = useProjects();

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const utils = useMemo(
    () => createStatementUtils([], forecastingYears), // No historical years for feasibility model
    [forecastingYears]
  );

  const structuredFinancialPerformanceData = useMemo(() => {
    if (!financialPerformanceStatement?.input) {
      const emptyData: FinancialPerformanceYearlyFormData = {
        taxRate: forecastingYears.map((year: string) => ({
          year,
          value: "",
        })),
        costs: [
          {
            name: "Cost 1",
            values: forecastingYears.map((year: string) => ({
              year,
              value: "",
            })),
          },
          {
            name: "Cost 2",
            values: forecastingYears.map((year: string) => ({
              year,
              value: "",
            })),
          },
          {
            name: "Cost 3",
            values: forecastingYears.map((year: string) => ({
              year,
              value: "",
            })),
          },
        ],
        expenses: [
          {
            name: "Expense 1",
            values: forecastingYears.map((year: string) => ({
              year,
              value: "",
            })),
          },
          {
            name: "Expense 2",
            values: forecastingYears.map((year: string) => ({
              year,
              value: "",
            })),
          },
          {
            name: "Expense 3",
            values: forecastingYears.map((year: string) => ({
              year,
              value: "",
            })),
          },
        ],
      };
      return emptyData;
    }

    // Map existing data from API
    return {
      taxRate: forecastingYears.map((year: string, index: number) => ({
        year,
        value:
          financialPerformanceStatement.input.taxRate?.[index]?.toString() ||
          "",
      })),
      costs: financialPerformanceStatement.input.costs?.map((cost: any) => ({
        name: cost.name || "",
        values: forecastingYears.map((year: string, index: number) => ({
          year,
          value: cost.values?.[index]?.toString() || "",
        })),
      })) || [
        {
          name: "Cost 1",
          values: forecastingYears.map((year: string) => ({ year, value: "" })),
        },
        {
          name: "Cost 2",
          values: forecastingYears.map((year: string) => ({ year, value: "" })),
        },
        {
          name: "Cost 3",
          values: forecastingYears.map((year: string) => ({ year, value: "" })),
        },
      ],
      expenses: financialPerformanceStatement.input.expenses?.map(
        (expense: any) => ({
          name: expense.name || "",
          values: forecastingYears.map((year: string, index: number) => ({
            year,
            value: expense.values?.[index]?.toString() || "",
          })),
        })
      ) || [
        {
          name: "Expense 1",
          values: forecastingYears.map((year: string) => ({ year, value: "" })),
        },
        {
          name: "Expense 2",
          values: forecastingYears.map((year: string) => ({ year, value: "" })),
        },
        {
          name: "Expense 3",
          values: forecastingYears.map((year: string) => ({ year, value: "" })),
        },
      ],
    };
  }, [financialPerformanceStatement, forecastingYears]);

  const form = useForm<FinancialPerformanceYearlyFormData>({
    resolver: zodResolver(financialPerformanceYearlySchema),
    defaultValues: structuredFinancialPerformanceData,
    mode: "onChange",
  });

  const taxRateArray = useFieldArray({
    control: form.control,
    name: "taxRate",
  });
  const costsArray = useFieldArray({ control: form.control, name: "costs" });
  const expensesArray = useFieldArray({
    control: form.control,
    name: "expenses",
  });

  useEffect(() => {
    form.reset(structuredFinancialPerformanceData);
  }, [structuredFinancialPerformanceData, form]);

  const validateForm = async (): Promise<boolean> => {
    return await form.trigger();
  };

  const submitForm = async (): Promise<boolean> => {
    try {
      if (paramId) {
        try {
          const formData = form.getValues();

          // Convert form data to API format
          const apiData = {
            columns: forecastingYears,
            taxRate: formData.taxRate.map((item) => Number(item.value) || 0),
            costs: formData.costs.map((cost) => ({
              name: cost.name,
              values: cost.values.map(
                (valueItem) => Number(valueItem.value) || 0
              ),
            })),
            expenses: formData.expenses.map((expense) => ({
              name: expense.name,
              values: expense.values.map(
                (valueItem) => Number(valueItem.value) || 0
              ),
            })),
          };

          const result = await submitStatement({
            id: paramId,
            statementType: "financial-performance",
            data: apiData,
          }).unwrap();

          console.log("Financial performance submitted successfully:", result);
          return true;
        } catch (apiError) {
          console.error(
            "Error submitting financial performance to API:",
            apiError
          );
          return false;
        }
      }
      return true;
    } catch (error) {
      console.error("Error saving financial performance:", error);
      return false;
    }
  };

  useImperativeHandle(ref, () => ({
    validateForm,
    submitForm,
  }));

  // Function to add a new cost item
  const addCost = () => {
    costsArray.append({
      name: `Cost ${costsArray.fields.length + 1}`,
      values: forecastingYears.map((year: string) => ({ year, value: "" })),
    });
  };

  // Function to add a new expense item
  const addExpense = () => {
    expensesArray.append({
      name: `Expense ${expensesArray.fields.length + 1}`,
      values: forecastingYears.map((year: string) => ({ year, value: "" })),
    });
  };

  // Function to get missing required fields for error display
  const getMissingRequiredFields = () => {
    const errors = form.formState.errors;
    const missingFields: string[] = [];

    // Check taxRate errors
    if (errors.taxRate && Array.isArray(errors.taxRate)) {
      errors.taxRate.forEach((error: any, index: number) => {
        if (error?.value?.message) {
          const year = forecastingYears[index] || `Year ${index + 1}`;
          missingFields.push(`Tax Rate ${year}: ${error.value.message}`);
        }
      });
    }

    // Check costs errors
    if (errors.costs && Array.isArray(errors.costs)) {
      errors.costs.forEach((costError: any, costIndex: number) => {
        if (costError?.name?.message) {
          missingFields.push(
            `Cost ${costIndex + 1} Name: ${costError.name.message}`
          );
        }
        if (costError?.values && Array.isArray(costError.values)) {
          costError.values.forEach((valueError: any, valueIndex: number) => {
            if (valueError?.value?.message) {
              const year =
                forecastingYears[valueIndex] || `Year ${valueIndex + 1}`;
              missingFields.push(
                `Cost ${costIndex + 1} ${year}: ${valueError.value.message}`
              );
            }
          });
        }
      });
    }

    // Check expenses errors
    if (errors.expenses && Array.isArray(errors.expenses)) {
      errors.expenses.forEach((expenseError: any, expenseIndex: number) => {
        if (expenseError?.name?.message) {
          missingFields.push(
            `Expense ${expenseIndex + 1} Name: ${expenseError.name.message}`
          );
        }
        if (expenseError?.values && Array.isArray(expenseError.values)) {
          expenseError.values.forEach((valueError: any, valueIndex: number) => {
            if (valueError?.value?.message) {
              const year =
                forecastingYears[valueIndex] || `Year ${valueIndex + 1}`;
              missingFields.push(
                `Expense ${expenseIndex + 1} ${year}: ${
                  valueError.value.message
                }`
              );
            }
          });
        }
      });
    }

    return missingFields;
  };

  const missingFields = getMissingRequiredFields();

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <h3 className="mt-3 text-sm font-normal text-brand-primary-text">
          Define your tax rates, costs, and expenses for the yearly financial
          performance analysis.
        </h3>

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

          {/* Tax Rate Section */}
          <div>
            <div className="col-span-full">
              <h3 className="text-base font-medium inline-flex items-center gap-2">
                Tax Rate
                <Tooltip>
                  <TooltipTrigger>
                    <HelpCircleIcon className="size-4" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Define the tax rate for each forecasting year</p>
                  </TooltipContent>
                </Tooltip>
              </h3>
              <p className="text-brand-primary-subtle text-sm font-normal">
                Enter the tax rate for each year as a decimal (e.g., 0.15 for
                15%).
              </p>
            </div>
            <div className="mt-3">
              <ScrollableFinancialInputs
                fieldArray={taxRateArray}
                fieldName="taxRate"
                label="Tax Rate"
                description="Tax rate as decimal (e.g., 0.15 for 15%)"
                required={true}
                allYears={forecastingYears}
                form={form}
                step="0.01"
                placeholder="e.g., 0.15"
              />
            </div>
          </div>

          {/* Costs Section */}
          <div>
            <div className="col-span-full">
              <h3 className="text-base font-medium inline-flex items-center gap-2">
                Costs
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-4 w-4 text-gray-500" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>
                      Define cost items and their values for each forecasting
                      year
                    </p>
                  </TooltipContent>
                </Tooltip>
              </h3>
              <p className="text-sm text-gray-600 mt-1 mb-4">
                Add and manage cost items with values for each forecasting year.
              </p>
            </div>
            <div className="mt-3 space-y-4">
              {costsArray.fields.map((field, costIndex) => (
                <div key={field.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <FormField
                      control={form.control}
                      name={`costs.${costIndex}.name`}
                      render={({ field: nameField, fieldState }) => (
                        <FormItem className="flex-1 mr-3">
                          <FormLabel>Cost Name</FormLabel>
                          <FormControl>
                            <Input
                              {...nameField}
                              placeholder="e.g., Raw Materials"
                              className={
                                fieldState.error ? "border-red-500" : ""
                              }
                            />
                          </FormControl>
                          {fieldState.error && (
                            <FormMessage className="text-xs mt-1">
                              {fieldState.error.message}
                            </FormMessage>
                          )}
                        </FormItem>
                      )}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => costsArray.remove(costIndex)}
                      disabled={costsArray.fields.length <= 1}
                      className="mt-6"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <ScrollableFinancialInputs
                    fieldArray={{
                      fields: form.watch(`costs.${costIndex}.values`),
                    }}
                    fieldName={`costs.${costIndex}.values`}
                    label="Values by Year"
                    required={true}
                    allYears={forecastingYears}
                    form={form}
                    step="1"
                    placeholder="0"
                  />
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addCost}
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Cost
              </Button>
            </div>
          </div>

          {/* Expenses Section */}
          <div>
            <div className="col-span-full">
              <h3 className="text-base font-medium inline-flex items-center gap-2">
                Expenses
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-4 w-4 text-gray-500" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>
                      Define expense items and their values for each forecasting
                      year
                    </p>
                  </TooltipContent>
                </Tooltip>
              </h3>
              <p className="text-sm text-gray-600 mt-1 mb-4">
                Add and manage expense items with values for each forecasting
                year.
              </p>
            </div>
            <div className="mt-3 space-y-4">
              {expensesArray.fields.map((field, expenseIndex) => (
                <div key={field.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <FormField
                      control={form.control}
                      name={`expenses.${expenseIndex}.name`}
                      render={({ field: nameField, fieldState }) => (
                        <FormItem className="flex-1 mr-3">
                          <FormLabel>Expense Name</FormLabel>
                          <FormControl>
                            <Input
                              {...nameField}
                              placeholder="e.g., Office Rent"
                              className={
                                fieldState.error ? "border-red-500" : ""
                              }
                            />
                          </FormControl>
                          {fieldState.error && (
                            <FormMessage className="text-xs mt-1">
                              {fieldState.error.message}
                            </FormMessage>
                          )}
                        </FormItem>
                      )}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => expensesArray.remove(expenseIndex)}
                      disabled={expensesArray.fields.length <= 1}
                      className="mt-6"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <ScrollableFinancialInputs
                    fieldArray={{
                      fields: form.watch(`expenses.${expenseIndex}.values`),
                    }}
                    fieldName={`expenses.${expenseIndex}.values`}
                    label="Values by Year"
                    required={true}
                    allYears={forecastingYears}
                    form={form}
                    step="1"
                    placeholder="0"
                  />
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addExpense}
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Expense
              </Button>
            </div>
          </div>
        </Form>
      </div>
    </TooltipProvider>
  );
});
