"use client"

import React, { forwardRef, useImperativeHandle, useCallback, useEffect } from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Trash2, Plus, Info } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useFinancial } from "@/features/templates/hooks/use-financial"
import { useProjects } from "@/features/projects/hooks/use-project"
import { useParams } from "next/navigation"
import { ScrollableQuarterlyInputs } from "./ScrollableQuarterlyInputs"

interface FinancialPerformanceQuarterlyModuleProps {
    templateId?: string
    financialPerformanceStatement?: any
    forecastingYears?: string[]
    templateData?: any
}

export interface FinancialPerformanceQuarterlyModuleRef {
    validateForm: () => Promise<boolean>
    submitForm: () => Promise<boolean>
}

// Generate quarterly columns for all years
const generateQuarterlyColumns = (years: string[]) => {
    const quarters = ['Q1', 'Q2', 'Q3', 'Q4']
    return years.flatMap(year => 
        quarters.map(quarter => `${quarter}-${year}`)
    )
}

export const FinancialPerformanceQuarterlyModule = forwardRef<FinancialPerformanceQuarterlyModuleRef, FinancialPerformanceQuarterlyModuleProps>(
    function FinancialPerformanceQuarterlyModule({ 
        templateId, 
        financialPerformanceStatement, 
        forecastingYears = [], 
        templateData 
    }, ref) {
        const params = useParams()
        const paramId = templateId || 
            (typeof params?.templateId === "string"
                ? params.templateId
                : Array.isArray(params.templateId)
                    ? params.templateId[0]
                    : undefined)
        
        const { validateAndUnlockNextModule } = useFinancial(templateData)
        const { submitStatement } = useProjects()

        // Generate quarterly columns
        const quarterlyColumns = generateQuarterlyColumns(forecastingYears)

        // Create dynamic schema based on quarterly columns
        const createQuarterlySchema = () => {
            const quarterlyTaxRateSchema = z.object(
                quarterlyColumns.reduce((acc, column) => {
                    acc[column] = z.number().min(0).max(1)
                    return acc
                }, {} as Record<string, z.ZodNumber>)
            )

            const quarterlyValuesSchema = z.object(
                quarterlyColumns.reduce((acc, column) => {
                    acc[column] = z.number().min(0)
                    return acc
                }, {} as Record<string, z.ZodNumber>)
            )

            return z.object({
                taxRate: quarterlyTaxRateSchema,
                costs: z.array(z.object({
                    name: z.string().min(1, "Cost name is required"),
                    values: quarterlyValuesSchema
                })).min(1, "At least one cost is required"),
                expenses: z.array(z.object({
                    name: z.string().min(1, "Expense name is required"),
                    values: quarterlyValuesSchema
                })).min(1, "At least one expense is required")
            })
        }

        const schema = createQuarterlySchema()
        type FormData = z.infer<typeof schema>

        // Initialize form with default values
        const getDefaultValues = (): FormData => {
            const defaultQuarterlyValues = quarterlyColumns.reduce((acc, column) => {
                acc[column] = 0
                return acc
            }, {} as Record<string, number>)

            return {
                taxRate: { ...defaultQuarterlyValues },
                costs: [{ name: "", values: { ...defaultQuarterlyValues } }],
                expenses: [{ name: "", values: { ...defaultQuarterlyValues } }]
            }
        }

        // Extract existing data from API response
        const extractExistingData = (statement: any): FormData => {
            if (!statement?.input) return getDefaultValues()

            const data = statement.input
            console.log("Extracting quarterly data from API response:", data)
            const defaultQuarterlyValues = quarterlyColumns.reduce((acc, column) => {
                acc[column] = 0
                return acc
            }, {} as Record<string, number>)

            // Extract tax rate quarterly data
            const taxRateData = { ...defaultQuarterlyValues }
            if (data.taxRate && Array.isArray(data.taxRate) && data.columns) {
                data.columns.forEach((column: string, index: number) => {
                    if (quarterlyColumns.includes(column) && data.taxRate[index] !== undefined) {
                        taxRateData[column] = data.taxRate[index]
                    }
                })
            }

            // Extract costs quarterly data
            const costsData = data.costs?.map((cost: any) => {
                const costValues = { ...defaultQuarterlyValues }
                if (cost.values && Array.isArray(cost.values) && data.columns) {
                    data.columns.forEach((column: string, index: number) => {
                        if (quarterlyColumns.includes(column) && cost.values[index] !== undefined) {
                            costValues[column] = cost.values[index]
                        }
                    })
                }
                return {
                    name: cost.name || "",
                    values: costValues
                }
            }) || [{ name: "", values: { ...defaultQuarterlyValues } }]

            // Extract expenses quarterly data
            const expensesData = data.expenses?.map((expense: any) => {
                const expenseValues = { ...defaultQuarterlyValues }
                if (expense.values && Array.isArray(expense.values) && data.columns) {
                    data.columns.forEach((column: string, index: number) => {
                        if (quarterlyColumns.includes(column) && expense.values[index] !== undefined) {
                            expenseValues[column] = expense.values[index]
                        }
                    })
                }
                return {
                    name: expense.name || "",
                    values: expenseValues
                }
            }) || [{ name: "", values: { ...defaultQuarterlyValues } }]

            return {
                taxRate: taxRateData,
                costs: costsData,
                expenses: expensesData
            }
        }

        const form = useForm<FormData>({
            resolver: zodResolver(schema),
            defaultValues: financialPerformanceStatement 
                ? extractExistingData(financialPerformanceStatement)
                : getDefaultValues()
        })

        // Reset form when statement data changes
        useEffect(() => {
            const newData = financialPerformanceStatement 
                ? extractExistingData(financialPerformanceStatement)
                : getDefaultValues()
            form.reset(newData)
        }, [financialPerformanceStatement, form])

        const {
            fields: costFields,
            append: appendCost,
            remove: removeCost,
        } = useFieldArray({
            control: form.control,
            name: "costs",
        })

        const {
            fields: expenseFields,
            append: appendExpense,
            remove: removeExpense,
        } = useFieldArray({
            control: form.control,
            name: "expenses",
        })

        const validateForm = useCallback(async (): Promise<boolean> => {
            const result = await form.trigger()
            return result
        }, [form])

        const submitForm = useCallback(async (): Promise<boolean> => {
            try {
                if (paramId) {
                    try {
                        const formData = form.getValues()

                        // Transform tax rate data to array format
                        const taxRateArray = quarterlyColumns.map(column => formData.taxRate[column])

                        // Transform costs data
                        const costsData = formData.costs.map(cost => ({
                            name: cost.name,
                            values: quarterlyColumns.map(column => cost.values[column])
                        }))

                        // Transform expenses data
                        const expensesData = formData.expenses.map(expense => ({
                            name: expense.name,
                            values: quarterlyColumns.map(column => expense.values[column])
                        }))

                        const apiData = {
                            columns: quarterlyColumns,
                            taxRate: taxRateArray,
                            costs: costsData,
                            expenses: expensesData
                        }

                        const result = await submitStatement({
                            id: paramId,
                            statementType: "financial-performance",
                            data: apiData,
                        }).unwrap()

                        console.log("Quarterly financial performance submitted successfully:", result)
                        validateAndUnlockNextModule('financial-performance')
                        return true
                    } catch (apiError) {
                        console.error("Error submitting quarterly financial performance to API:", apiError)
                        return false
                    }
                }
                return true
            } catch (error) {
                console.error("Error saving quarterly financial performance:", error)
                return false
            }
        }, [form, paramId, submitStatement, validateAndUnlockNextModule, quarterlyColumns])

        useImperativeHandle(ref, () => ({
            validateForm,
            submitForm
        }))

        const handleNumberChange = (field: any, value: string) => {
            const parsed = parseFloat(value)
            field.onChange(isNaN(parsed) ? 0 : parsed)
        }

        return (
            <TooltipProvider>
                <div className="space-y-6">
                    <Form {...form}>
                    <form className="space-y-6">
                        {/* Tax Rate Section */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Quarterly Tax Rates</CardTitle>
                                <CardDescription>
                                    Enter the tax rate for each quarter (0-1, e.g., 0.15 for 15%)
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="mt-3">
                                    <ScrollableQuarterlyInputs
                                        fieldArray={{ fields: form.watch('taxRate') }}
                                        fieldName="taxRate"
                                        label="Tax Rate by Quarter"
                                        description="Tax rate as decimal (e.g., 0.15 for 15%)"
                                        required={true}
                                        allYears={forecastingYears}
                                        form={form}
                                        step="0.01"
                                        placeholder="e.g., 0.15"
                                        onNumberChange={handleNumberChange}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Costs Section */}
                        <div>
                            <div className="col-span-full">
                                <h3 className="text-base font-medium inline-flex items-center gap-2">
                                    Quarterly Operating Costs
                                    <Tooltip>
                                        <TooltipTrigger>
                                            <Info className="h-4 w-4 text-gray-500" />
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>Define cost items and their quarterly values for each forecasting year</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </h3>
                                <p className="text-sm text-gray-600 mt-1 mb-4">
                                    Add and manage cost items with quarterly values for each forecasting year.
                                </p>
                            </div>
                            <div className="mt-3 space-y-4">
                                {costFields.map((field, index) => (
                                    <div key={field.id} className="border rounded-lg p-4 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <FormField
                                                control={form.control}
                                                name={`costs.${index}.name`}
                                                render={({ field }) => (
                                                    <FormItem className="flex-1 mr-4">
                                                        <FormLabel>Cost Name</FormLabel>
                                                        <FormControl>
                                                            <Input
                                                                placeholder="Enter cost name"
                                                                {...field}
                                                            />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => removeCost(index)}
                                                disabled={costFields.length <= 1}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                                Delete Cost
                                            </Button>
                                        </div>

                                        <ScrollableQuarterlyInputs
                                            fieldArray={{ fields: form.watch(`costs.${index}.values`) }}
                                            fieldName={`costs.${index}.values`}
                                            label="Values by Quarter"
                                            required={true}
                                            allYears={forecastingYears}
                                            form={form}
                                            step="0.01"
                                            placeholder="0"
                                            onNumberChange={handleNumberChange}
                                        />
                                    </div>
                                ))}
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => appendCost({ 
                                        name: "", 
                                        values: quarterlyColumns.reduce((acc, column) => {
                                            acc[column] = 0
                                            return acc
                                        }, {} as Record<string, number>)
                                    })}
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
                                    Quarterly Operating Expenses
                                    <Tooltip>
                                        <TooltipTrigger>
                                            <Info className="h-4 w-4 text-gray-500" />
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>Define expense items and their quarterly values for each forecasting year</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </h3>
                                <p className="text-sm text-gray-600 mt-1 mb-4">
                                    Add and manage expense items with quarterly values for each forecasting year.
                                </p>
                            </div>
                            <div className="mt-3 space-y-4">
                                {expenseFields.map((field, index) => (
                                    <div key={field.id} className="border rounded-lg p-4 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <FormField
                                                control={form.control}
                                                name={`expenses.${index}.name`}
                                                render={({ field }) => (
                                                    <FormItem className="flex-1 mr-4">
                                                        <FormLabel>Expense Name</FormLabel>
                                                        <FormControl>
                                                            <Input
                                                                placeholder="Enter expense name"
                                                                {...field}
                                                            />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => removeExpense(index)}
                                                disabled={expenseFields.length <= 1}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                                Delete Expense
                                            </Button>
                                        </div>

                                        <ScrollableQuarterlyInputs
                                            fieldArray={{ fields: form.watch(`expenses.${index}.values`) }}
                                            fieldName={`expenses.${index}.values`}
                                            label="Values by Quarter"
                                            required={true}
                                            allYears={forecastingYears}
                                            form={form}
                                            step="0.01"
                                            placeholder="0"
                                            onNumberChange={handleNumberChange}
                                        />
                                    </div>
                                ))}
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => appendExpense({ 
                                        name: "", 
                                        values: quarterlyColumns.reduce((acc, column) => {
                                            acc[column] = 0
                                            return acc
                                        }, {} as Record<string, number>)
                                    })}
                                    className="w-full"
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Expense
                                </Button>
                            </div>
                        </div>
                    </form>
                </Form>
            </div>
            </TooltipProvider>
        )
    }
) 