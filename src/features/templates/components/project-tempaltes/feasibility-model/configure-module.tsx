"use client";

import React, { useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
// import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"; // Commented out as unused
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Info, HelpCircleIcon, Plus, Trash2 } from "lucide-react"; // Removed unused ChevronDown, MoreHorizontal
import {
  feasibilityConfigureSchema,
  type FeasibilityConfigureFormData,
} from "@/lib/schemas";
import { useUpdateTemplateConfigMutation } from "@/store/services/statementApi";
import { useParams } from "next/navigation";
// import { useProjects } from "@/features/projects/hooks/use-project" // Commented out as unused
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";

type PeriodType = "years" | "quarters" | "months";
type NumberFormat = "actual" | "thousands" | "millions";
type Currency = "usd" | "eur" | "gbp" | "cad" | "aud" | "dzd";
type TaxRate = "annual" | "quarterly";

interface FeasibilityConfigureModuleProps {
  templateId?: string;
  templateData?: any;
  initializeYearsFromConfig?: (
    baseYear: number,
    forecastingPeriod: number,
    periodType: PeriodType
  ) => void;
}

export interface FeasibilityConfigureModuleRef {
  validateForm: () => Promise<boolean>;
  submitForm: () => Promise<boolean>;
}

export const FeasibilityConfigureModule = React.forwardRef<
  FeasibilityConfigureModuleRef,
  FeasibilityConfigureModuleProps
>(function FeasibilityConfigureModule(
  { templateId, templateData, initializeYearsFromConfig = () => {} },
  ref
) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [updateTemplateConfig] = useUpdateTemplateConfigMutation();
  const params = useParams();
  const paramId =
    templateId ||
    (typeof params.templateId === "string"
      ? params.templateId
      : Array.isArray(params.templateId)
      ? params.templateId[0]
      : undefined);

  const templateMetadata = templateData?.reportSettings || null;

  const asPeriodType = (value: string | undefined): PeriodType | undefined => {
    if (value === "years" || value === "quarters" || value === "months") {
      return value as PeriodType;
    }
    return undefined;
  };

  const asNumberFormat = (
    value: string | undefined
  ): NumberFormat | undefined => {
    if (value === "actual" || value === "thousands" || value === "millions") {
      return value as NumberFormat;
    }
    return undefined;
  };

  const asCurrency = (value: string | undefined): Currency | undefined => {
    if (
      value === "usd" ||
      value === "eur" ||
      value === "gbp" ||
      value === "cad" ||
      value === "aud" ||
      value === "dzd"
    ) {
      return value as Currency;
    }
    return undefined;
  };

  const asTaxRate = (value: string | undefined): TaxRate | undefined => {
    if (value === "annual" || value === "quarterly") {
      return value as TaxRate;
    }
    return undefined;
  };

  const form = useForm<FeasibilityConfigureFormData>({
    resolver: zodResolver(feasibilityConfigureSchema),
    defaultValues: {
      baseYear: templateMetadata?.baseYear?.toString() || "",
      periodType: asPeriodType(templateMetadata?.periodType) || "years",
      forecastingPeriod: templateMetadata?.forecastingPeriod?.toString() || "",
      numberFormat: asNumberFormat(templateMetadata?.numberFormat) || "actual",
      currency: asCurrency(templateMetadata?.currency) || "usd",
      products: templateMetadata?.products || [{ name: "", unitPrice: 0 }],
      taxRate: asTaxRate(templateMetadata?.taxRate) || "annual",
    },
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "products",
  });

  useEffect(() => {
    if (templateMetadata) {
      if (!form.formState.isDirty) {
        form.reset({
          baseYear: templateMetadata.baseYear?.toString() || "",
          periodType: asPeriodType(templateMetadata.periodType) || "years",
          forecastingPeriod:
            templateMetadata.forecastingPeriod?.toString() || "",
          numberFormat:
            asNumberFormat(templateMetadata.numberFormat) || "actual",
          currency: asCurrency(templateMetadata.currency) || "usd",
          products: templateMetadata.products || [{ name: "", unitPrice: 0 }],
          taxRate: asTaxRate(templateMetadata.taxRate) || "annual",
        });
      }
    }
  }, [templateMetadata, form]);

  const validateForm = async (): Promise<boolean> => {
    return await form.trigger();
  };

  const submitForm = async (): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      const data = form.getValues();

      const baseYear = parseInt(data.baseYear);
      const forecastingPeriod = parseInt(data.forecastingPeriod);

      if (!isNaN(baseYear) && !isNaN(forecastingPeriod)) {
        initializeYearsFromConfig(baseYear, forecastingPeriod, data.periodType);
      }

      if (paramId) {
        try {
          const response = await updateTemplateConfig({
            id: paramId,
            data: {
              name: "Feasibility Model",
              reportSettings: {
                baseYear: parseInt(data.baseYear),
                forecastingPeriod: parseInt(data.forecastingPeriod),
                // historicalPeriod: 0, // Feasibility model has no historical periods
                numberFormat: data.numberFormat,
                currency: data.currency,
                // Add custom fields for feasibility model
                periodType: data.periodType,
                products: data.products,
                taxRate: data.taxRate,
              },
            },
          }).unwrap();

          console.log("Feasibility configure module - API response:", response);

          // Note: Feasibility model doesn't need to create initial statements
          // like the 3-statement template does, so we skip the submitAllStatementData call
          console.log(
            "Feasibility configure module - Configuration saved successfully, no initial statements needed"
          );

          console.log(
            "Feasibility configure module - RTK Query should now automatically refetch due to cache invalidation"
          );

          return true;
        } catch (error) {
          console.error("Error updating template configuration:", error);
          return false;
        }
      } else {
        console.warn("No template ID available, skipping API update");
        return true;
      }
    } catch (error) {
      console.error("Error saving configuration:", error);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  React.useImperativeHandle(ref, () => ({
    validateForm,
    submitForm,
  }));

  const getMissingRequiredFields = () => {
    const errors = form.formState.errors;
    const missingFields: string[] = [];

    if (errors.baseYear) {
      missingFields.push(`Base Year: ${errors.baseYear.message}`);
    }
    if (errors.periodType) {
      missingFields.push(`Period Type: ${errors.periodType.message}`);
    }
    if (errors.forecastingPeriod) {
      missingFields.push(
        `Forecasting Period: ${errors.forecastingPeriod.message}`
      );
    }
    if (errors.numberFormat) {
      missingFields.push(`Number Format: ${errors.numberFormat.message}`);
    }
    if (errors.currency) {
      missingFields.push(`Currency: ${errors.currency.message}`);
    }
    if (errors.products) {
      missingFields.push(`Products: ${errors.products.message}`);
    }
    if (errors.taxRate) {
      missingFields.push(`Tax Rate: ${errors.taxRate.message}`);
    }

    return missingFields;
  };

  const missingFields = getMissingRequiredFields();

  return (
    <TooltipProvider>
      <div className="space-y-6 p-6">
        <h3 className="mt-3 text-sm font-normal text-gray-700">
          Configure your feasibility model settings and product information.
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

          {/* Time Periods */}
          <div>
            <div className="col-span-full">
              <h3 className="text-base font-medium inline-flex items-center gap-2">
                Time Periods
                <Tooltip>
                  <TooltipTrigger>
                    <HelpCircleIcon className="size-4" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Configure the time periods for your feasibility model</p>
                  </TooltipContent>
                </Tooltip>
              </h3>
              <p className="text-gray-600 text-sm font-normal">
                Set the base year, period type, and forecasting duration.
              </p>
            </div>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="baseYear"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>
                      Base Year <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="e.g., 2025"
                        {...field}
                        className={fieldState.error ? "border-red-500" : ""}
                      />
                    </FormControl>
                    <p className="text-xs text-gray-600 mt-1">
                      The starting year for your feasibility model
                    </p>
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
                name="periodType"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>
                      Period Type <span className="text-red-500">*</span>
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger
                          className={fieldState.error ? "border-red-500" : ""}
                        >
                          <SelectValue placeholder="Select period type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="years">Years</SelectItem>
                        <SelectItem value="quarters">Quarters</SelectItem>
                        <SelectItem value="months">Months</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-gray-600 mt-1">
                      Time period granularity
                    </p>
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
                name="forecastingPeriod"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>
                      Forecasting Period <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="e.g., 10"
                        {...field}
                        className={fieldState.error ? "border-red-500" : ""}
                      />
                    </FormControl>
                    <p className="text-xs text-gray-600 mt-1">
                      Number of periods to forecast (1-20)
                    </p>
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

          {/* Products Section */}
          <div>
            <div className="col-span-full">
              <h3 className="text-base font-medium inline-flex items-center gap-2">
                Products
                <Tooltip>
                  <TooltipTrigger>
                    <HelpCircleIcon className="size-4" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Define the products for your feasibility analysis</p>
                  </TooltipContent>
                </Tooltip>
              </h3>
              <p className="text-gray-600 text-sm font-normal">
                Add products with their unit prices for the feasibility
                analysis.
              </p>
            </div>
            <div className="mt-3 space-y-3">
              {fields.map((field, index) => (
                <div key={field.id} className="flex gap-3 items-start">
                  <FormField
                    control={form.control}
                    name={`products.${index}.name`}
                    render={({ field, fieldState }) => (
                      <FormItem className="flex-1">
                        {index === 0 && (
                          <FormLabel>
                            Product Name <span className="text-red-500">*</span>
                          </FormLabel>
                        )}
                        <FormControl>
                          <Input
                            placeholder="e.g., Product 1"
                            {...field}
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
                    name={`products.${index}.unitPrice`}
                    render={({ field, fieldState }) => (
                      <FormItem className="flex-1">
                        {index === 0 && (
                          <FormLabel>
                            Unit Price <span className="text-red-500">*</span>
                          </FormLabel>
                        )}
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="e.g., 20"
                            {...field}
                            onChange={(e) => {
                              const value = e.target.value;
                              const parsed = parseFloat(value);
                              field.onChange(isNaN(parsed) ? 0 : parsed);
                            }}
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
                  <div className="flex gap-2 mt-6">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => append({ name: "", unitPrice: 0 })}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => remove(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tax Rate Section */}
          <div>
            <div className="col-span-full">
              <h3 className="text-base font-medium inline-flex items-center gap-2">
                Tax Settings
                <Tooltip>
                  <TooltipTrigger>
                    <HelpCircleIcon className="size-4" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Configure tax rate frequency for your model</p>
                  </TooltipContent>
                </Tooltip>
              </h3>
              <p className="text-gray-600 text-sm font-normal">
                Select whether taxes are calculated annually or quarterly.
              </p>
            </div>
            <div className="mt-3">
              <FormField
                control={form.control}
                name="taxRate"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>
                      Tax Rate Frequency <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex flex-col space-y-1"
                      >
                        <div className="flex items-center space-x-3 space-y-0">
                          <RadioGroupItem value="annual" />
                          <FormLabel className="font-normal">Annual</FormLabel>
                        </div>
                        <div className="flex items-center space-x-3 space-y-0">
                          <RadioGroupItem value="quarterly" />
                          <FormLabel className="font-normal">
                            Quarterly
                          </FormLabel>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Display Settings */}
          <div>
            <div className="col-span-full">
              <h3 className="text-base font-medium inline-flex items-center gap-2">
                Display Settings
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-4 w-4 text-gray-500" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Configure how numbers and currency are displayed</p>
                  </TooltipContent>
                </Tooltip>
              </h3>
              <p className="text-gray-600 text-sm font-normal">
                Choose the number format and currency for your feasibility
                model.
              </p>
            </div>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="numberFormat"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>
                      Number Format <span className="text-red-500">*</span>
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger
                          className={fieldState.error ? "border-red-500" : ""}
                        >
                          <SelectValue placeholder="Select number format" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="actual">Actual</SelectItem>
                        <SelectItem value="thousands">Thousands</SelectItem>
                        <SelectItem value="millions">Millions</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-gray-600 mt-1">
                      How numbers are displayed in reports
                    </p>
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
                name="currency"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>
                      Currency <span className="text-red-500">*</span>
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger
                          className={fieldState.error ? "border-red-500" : ""}
                        >
                          <SelectValue placeholder="Select currency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="usd">USD - US Dollar</SelectItem>
                        <SelectItem value="eur">EUR - Euro</SelectItem>
                        <SelectItem value="gbp">GBP - British Pound</SelectItem>
                        <SelectItem value="cad">
                          CAD - Canadian Dollar
                        </SelectItem>
                        <SelectItem value="aud">
                          AUD - Australian Dollar
                        </SelectItem>
                        <SelectItem value="dzd">
                          DZD - Algerian Dinar
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-gray-600 mt-1">
                      Currency for all financial figures
                    </p>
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
        </Form>
      </div>
    </TooltipProvider>
  );
});
