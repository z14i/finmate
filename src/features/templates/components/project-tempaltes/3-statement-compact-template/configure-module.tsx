"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
// import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"; // Commented out as unused
// import { Button } from "@/components/ui/button"; // Commented out as unused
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
// import { ChevronDown, Info, MoreHorizontal, HelpCircleIcon } from "lucide-react" // Commented out as unused
import { Info, HelpCircleIcon } from "lucide-react";
import { configureSchema, type ConfigureFormData } from "@/lib/schemas";
import { useUpdateTemplateConfigMutation } from "@/store/services/statementApi";
import { useParams } from "next/navigation";
// import { useProjects } from "@/features/projects/hooks/use-project" // Commented out as unused
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";

type NumberFormat = "actual" | "thousands" | "millions";
type Currency = "usd" | "eur" | "gbp" | "cad" | "aud" | "dzd";

interface ConfigureModuleProps {
  templateId?: string;
  templateData?: any;
  initializeYearsFromConfig?: (
    baseYear: number,
    historicalCount: number,
    forecastingCount: number
  ) => void;
}

export interface ConfigureModuleRef {
  validateForm: () => Promise<boolean>;
  submitForm: () => Promise<boolean>;
}

export const ConfigureModule = React.forwardRef<
  ConfigureModuleRef,
  ConfigureModuleProps
>(function ConfigureModule(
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

  const form = useForm<ConfigureFormData>({
    resolver: zodResolver(configureSchema),
    defaultValues: {
      baseYear: templateMetadata?.baseYear?.toString() || "",
      historicalPeriods: templateMetadata?.historicalPeriod?.toString() || "",
      forecastingPeriods: templateMetadata?.forecastingPeriod?.toString() || "",
      numberFormat: asNumberFormat(templateMetadata?.numberFormat) || "actual",
      currency: asCurrency(templateMetadata?.currency) || "usd",
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (templateMetadata) {
      if (!form.formState.isDirty) {
        form.reset({
          baseYear: templateMetadata.baseYear?.toString() || "",
          historicalPeriods:
            templateMetadata.historicalPeriod?.toString() || "",
          forecastingPeriods:
            templateMetadata.forecastingPeriod?.toString() || "",
          numberFormat:
            asNumberFormat(templateMetadata.numberFormat) || "actual",
          currency: asCurrency(templateMetadata.currency) || "usd",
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
      const historicalCount = parseInt(data.historicalPeriods);
      const forecastingCount = parseInt(data.forecastingPeriods);

      if (
        !isNaN(baseYear) &&
        !isNaN(historicalCount) &&
        !isNaN(forecastingCount)
      ) {
        initializeYearsFromConfig(baseYear, historicalCount, forecastingCount);
      }

      if (paramId) {
        try {
          const response = await updateTemplateConfig({
            id: paramId,
            data: {
              name:
                templateData?.template?.name || "Statement Compact Template",
              reportSettings: {
                baseYear: parseInt(data.baseYear),
                forecastingPeriod: parseInt(data.forecastingPeriods),
                historicalPeriod: parseInt(data.historicalPeriods),
                numberFormat: data.numberFormat,
                currency: data.currency,
              },
            },
          }).unwrap();

          console.log("Configure module - API response:", response);

          // Note: Initial statements are now created on-demand when users access each module
          // rather than pre-creating them during configuration
          console.log("Configure module - Configuration saved successfully");

          console.log(
            "Configure module - RTK Query should now automatically refetch due to cache invalidation"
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
    if (errors.historicalPeriods) {
      missingFields.push(
        `Historical Periods: ${errors.historicalPeriods.message}`
      );
    }
    if (errors.forecastingPeriods) {
      missingFields.push(
        `Forecasting Periods: ${errors.forecastingPeriods.message}`
      );
    }
    if (errors.numberFormat) {
      missingFields.push(`Number Format: ${errors.numberFormat.message}`);
    }
    if (errors.currency) {
      missingFields.push(`Currency: ${errors.currency.message}`);
    }

    return missingFields;
  };

  const missingFields = getMissingRequiredFields();

  return (
    <TooltipProvider>
      <div className="space-y-6 p-6">
        <h3 className="mt-3 text-sm font-normal text-gray-700">
          Configure your financial model settings and time periods.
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
                    <p>Configure the time periods for your financial model</p>
                  </TooltipContent>
                </Tooltip>
              </h3>
              <p className="text-gray-600 text-sm font-normal">
                Set the base year and number of historical and forecasting
                periods.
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
                        placeholder="e.g., 2023"
                        {...field}
                        className={fieldState.error ? "border-red-500" : ""}
                      />
                    </FormControl>
                    <p className="text-xs text-gray-600 mt-1">
                      The starting year for your financial model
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
                name="historicalPeriods"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>
                      Historical Periods <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="e.g., 3"
                        {...field}
                        className={fieldState.error ? "border-red-500" : ""}
                      />
                    </FormControl>
                    <p className="text-xs text-gray-600 mt-1">
                      Number of historical years (0-10)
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
                name="forecastingPeriods"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>
                      Forecasting Periods{" "}
                      <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="e.g., 5"
                        {...field}
                        className={fieldState.error ? "border-red-500" : ""}
                      />
                    </FormControl>
                    <p className="text-xs text-gray-600 mt-1">
                      Number of future years (1-10)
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
                Choose the number format and currency for your financial
                statements.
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
