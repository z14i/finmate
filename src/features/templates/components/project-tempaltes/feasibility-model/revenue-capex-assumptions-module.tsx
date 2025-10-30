"use client";

import { Form } from "@/components/ui/form";
import { HelpCircleIcon, Info, Plus, Trash2 } from "lucide-react";
import { useParams } from "next/navigation";
import {
  type RevenueCapexAssumptionsFormData,
  revenueCapexAssumptionsSchema,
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

interface RevenueCapexAssumptionsModuleProps {
  templateId?: string;
  revenueCapexStatement?: any; // Direct statement data
  forecastingYears?: string[];
  templateData?: any; // To access products from reportSettings
}

export interface RevenueCapexAssumptionsModuleRef {
  validateForm: () => Promise<boolean>;
  submitForm: () => Promise<boolean>;
}

export const RevenueCapexAssumptionsModule = forwardRef<
  RevenueCapexAssumptionsModuleRef,
  RevenueCapexAssumptionsModuleProps
>(function RevenueCapexAssumptionsModule(
  { templateId, revenueCapexStatement, forecastingYears = [], templateData },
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

  // Get products from template data
  const products = templateData?.reportSettings?.products || [];

  const structuredRevenueCapexData = useMemo(() => {
    if (!revenueCapexStatement?.input) {
      const emptyData: RevenueCapexAssumptionsFormData = {
        capExAssumptions: [
          { aspect: "CapEx1", amount: "" },
          { aspect: "CapEx2", amount: "" },
          { aspect: "CapEx3", amount: "" },
          { aspect: "CapEx4", amount: "" },
          { aspect: "CapEx5", amount: "" },
          { aspect: "CapEx6", amount: "" },
          { aspect: "CapEx7", amount: "" },
          { aspect: "CapEx8", amount: "" },
        ],
        unitSalesGrowth: forecastingYears.map((year: string) => ({
          year,
          value: "",
        })),
        firstYearSells: products.map((product: any) => ({
          productName: product.name,
          bestScenario: "",
          normalScenario: "",
          worstScenario: "",
        })),
      };
      return emptyData;
    }

    // Map existing data from API
    return {
      capExAssumptions: revenueCapexStatement.input.capExAssumptions?.map(
        (item: any) => ({
          aspect: item.aspect || "",
          amount: item.amount?.toString() || "",
        })
      ) || [
        { aspect: "CapEx1", amount: "" },
        { aspect: "CapEx2", amount: "" },
        { aspect: "CapEx3", amount: "" },
        { aspect: "CapEx4", amount: "" },
        { aspect: "CapEx5", amount: "" },
        { aspect: "CapEx6", amount: "" },
        { aspect: "CapEx7", amount: "" },
        { aspect: "CapEx8", amount: "" },
      ],
      unitSalesGrowth: forecastingYears.map((year: string, index: number) => ({
        year,
        value:
          revenueCapexStatement.input.unitSalesGrowth?.[index]?.toString() ||
          "",
      })),
      firstYearSells: products.map((product: any, index: number) => ({
        productName: product.name,
        bestScenario:
          revenueCapexStatement.input.firstYearSells?.[
            index
          ]?.bestScenario?.toString() || "",
        normalScenario:
          revenueCapexStatement.input.firstYearSells?.[
            index
          ]?.normalScenario?.toString() || "",
        worstScenario:
          revenueCapexStatement.input.firstYearSells?.[
            index
          ]?.worstScenario?.toString() || "",
      })),
    };
  }, [revenueCapexStatement, forecastingYears, products]);

  const form = useForm<RevenueCapexAssumptionsFormData>({
    resolver: zodResolver(revenueCapexAssumptionsSchema),
    defaultValues: structuredRevenueCapexData,
    mode: "onChange",
  });

  const capExAssumptionsArray = useFieldArray({
    control: form.control,
    name: "capExAssumptions",
  });
  const unitSalesGrowthArray = useFieldArray({
    control: form.control,
    name: "unitSalesGrowth",
  });
  const firstYearSellsArray = useFieldArray({
    control: form.control,
    name: "firstYearSells",
  });

  useEffect(() => {
    form.reset(structuredRevenueCapexData);
  }, [structuredRevenueCapexData, form]);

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
            capExAssumptions: formData.capExAssumptions.map((item) => ({
              aspect: item.aspect,
              amount: Number(item.amount) || 0,
            })),
            unitSalesGrowth: formData.unitSalesGrowth.map(
              (item) => Number(item.value) || 0
            ),
            firstYearSells: formData.firstYearSells.map((item) => ({
              bestScenario: Number(item.bestScenario) || 0,
              normalScenario: Number(item.normalScenario) || 0,
              worstScenario: Number(item.worstScenario) || 0,
            })),
          };

          const result = await submitStatement({
            id: paramId,
            statementType: "revenue-capex-assumptions",
            data: apiData,
          }).unwrap();

          console.log(
            "Revenue & CapEx assumptions submitted successfully:",
            result
          );
          return true;
        } catch (apiError) {
          console.error(
            "Error submitting revenue & capex assumptions to API:",
            apiError
          );
          return false;
        }
      }
      return true;
    } catch (error) {
      console.error("Error saving revenue & capex assumptions:", error);
      return false;
    }
  };

  useImperativeHandle(ref, () => ({
    validateForm,
    submitForm,
  }));

  // Function to get missing required fields for error display
  const getMissingRequiredFields = () => {
    const errors = form.formState.errors;
    const missingFields: string[] = [];

    // Check capExAssumptions errors
    if (errors.capExAssumptions && Array.isArray(errors.capExAssumptions)) {
      errors.capExAssumptions.forEach((error: any, index: number) => {
        if (error?.aspect?.message) {
          missingFields.push(
            `CapEx ${index + 1} Aspect: ${error.aspect.message}`
          );
        }
        if (error?.amount?.message) {
          missingFields.push(
            `CapEx ${index + 1} Amount: ${error.amount.message}`
          );
        }
      });
    }

    // Check unitSalesGrowth errors
    if (errors.unitSalesGrowth && Array.isArray(errors.unitSalesGrowth)) {
      errors.unitSalesGrowth.forEach((error: any, index: number) => {
        if (error?.value?.message) {
          const year = forecastingYears[index] || `Year ${index + 1}`;
          missingFields.push(
            `Unit Sales Growth ${year}: ${error.value.message}`
          );
        }
      });
    }

    // Check firstYearSells errors
    if (errors.firstYearSells && Array.isArray(errors.firstYearSells)) {
      errors.firstYearSells.forEach((error: any, index: number) => {
        const productName = products[index]?.name || `Product ${index + 1}`;
        if (error?.bestScenario?.message) {
          missingFields.push(
            `${productName} Best Scenario: ${error.bestScenario.message}`
          );
        }
        if (error?.normalScenario?.message) {
          missingFields.push(
            `${productName} Normal Scenario: ${error.normalScenario.message}`
          );
        }
        if (error?.worstScenario?.message) {
          missingFields.push(
            `${productName} Worst Scenario: ${error.worstScenario.message}`
          );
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
          Define your capital expenditure assumptions, unit sales growth, and
          product scenarios for the feasibility model.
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

          {/* Capital Expenditure Assumptions */}
          <div>
            <div className="col-span-full">
              <h3 className="text-base font-medium inline-flex items-center gap-2">
                Capital Expenditure Assumptions
                <Tooltip>
                  <TooltipTrigger>
                    <HelpCircleIcon className="size-4" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>
                      Define your capital expenditure assumptions for the
                      feasibility model
                    </p>
                  </TooltipContent>
                </Tooltip>
              </h3>
              <p className="text-brand-primary-subtle text-sm font-normal">
                Add and manage your capital expenditure assumptions.
              </p>
            </div>
            <div className="mt-3 space-y-3">
              {capExAssumptionsArray.fields.map((field, index) => (
                <div key={field.id} className="flex items-end gap-3">
                  <FormField
                    control={form.control}
                    name={`capExAssumptions.${index}.aspect`}
                    render={({ field: aspectField, fieldState }) => (
                      <FormItem className="flex-1">
                        <FormLabel>Aspect</FormLabel>
                        <FormControl>
                          <Input
                            {...aspectField}
                            placeholder="e.g., Equipment, Software"
                            className={fieldState.error ? "border-red-500" : ""}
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
                  <FormField
                    control={form.control}
                    name={`capExAssumptions.${index}.amount`}
                    render={({ field: amountField, fieldState }) => (
                      <FormItem className="flex-1">
                        <FormLabel>Amount</FormLabel>
                        <FormControl>
                          <Input
                            {...amountField}
                            type="number"
                            placeholder="0"
                            className={fieldState.error ? "border-red-500" : ""}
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
                    onClick={() => capExAssumptionsArray.remove(index)}
                    disabled={capExAssumptionsArray.fields.length <= 1}
                    className="mb-2"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  capExAssumptionsArray.append({ aspect: "", amount: "" })
                }
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Capital Expenditure
              </Button>
            </div>
          </div>

          {/* Unit Sales Growth */}
          <div>
            <div className="col-span-full">
              <h3 className="text-base font-medium inline-flex items-center gap-2">
                Unit Sales Growth
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-4 w-4 text-gray-500" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>
                      Define unit sales growth rates for each forecasting year
                    </p>
                  </TooltipContent>
                </Tooltip>
              </h3>
              <p className="text-sm text-gray-600 mt-1 mb-4">
                Enter the expected unit sales growth rate for each forecasting
                year (as a decimal, e.g., 0.05 for 5%).
              </p>
            </div>
            <div className="mt-3">
              <ScrollableFinancialInputs
                fieldArray={unitSalesGrowthArray}
                fieldName="unitSalesGrowth"
                label="Unit Sales Growth Rate"
                description="Growth rate as decimal (e.g., 0.05 for 5%)"
                required={true}
                allYears={forecastingYears}
                form={form}
                step="0.01"
                placeholder="e.g., 0.05"
              />
            </div>
          </div>

          {/* Product Scenarios */}
          <div>
            <div className="col-span-full">
              <h3 className="text-base font-medium inline-flex items-center gap-2">
                Product Sales Scenarios
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-4 w-4 text-gray-500" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Define first year sales scenarios for each product</p>
                  </TooltipContent>
                </Tooltip>
              </h3>
              <p className="text-sm text-gray-600 mt-1 mb-4">
                Enter the expected first year sales for each product under
                different scenarios.
              </p>
            </div>
            <div className="mt-3 space-y-4">
              {firstYearSellsArray.fields.map((field, index) => (
                <div key={field.id} className="border rounded-lg p-4">
                  <h4 className="font-medium mb-3">
                    {products[index]?.name || `Product ${index + 1}`}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name={`firstYearSells.${index}.bestScenario`}
                      render={({ field: bestField, fieldState }) => (
                        <FormItem>
                          <FormLabel>Best Scenario</FormLabel>
                          <FormControl>
                            <Input
                              {...bestField}
                              type="number"
                              placeholder="0"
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
                    <FormField
                      control={form.control}
                      name={`firstYearSells.${index}.normalScenario`}
                      render={({ field: normalField, fieldState }) => (
                        <FormItem>
                          <FormLabel>Normal Scenario</FormLabel>
                          <FormControl>
                            <Input
                              {...normalField}
                              type="number"
                              placeholder="0"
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
                    <FormField
                      control={form.control}
                      name={`firstYearSells.${index}.worstScenario`}
                      render={({ field: worstField, fieldState }) => (
                        <FormItem>
                          <FormLabel>Worst Scenario</FormLabel>
                          <FormControl>
                            <Input
                              {...worstField}
                              type="number"
                              placeholder="0"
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
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Form>
      </div>
    </TooltipProvider>
  );
});
