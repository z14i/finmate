"use client"

import { Form } from "@/components/ui/form"
import { HelpCircleIcon, Info } from "lucide-react"
import { useParams } from "next/navigation"
import { type IncomeStatementFormData, incomeStatementSchema } from "@/lib/schemas"
import { useFieldArray, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { forwardRef, useEffect, useImperativeHandle, useMemo } from "react"
import { useProjects } from "@/features/projects/hooks/use-project"
import { createStatementUtils } from "@/utils/statementUtils"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { RenderFinancialInputs } from "@/features/templates/components/RenderFinancialInputs"

interface IncomeStatementModuleProps {
    templateId?: string
    incomeStatement?: any // Direct income statement data instead of entire template
    forecastingYears?: string[]
    historicalYears?: string[]
}

export interface IncomeStatementModuleRef {
    validateForm: () => Promise<boolean>
    submitForm: () => Promise<boolean>
}

export const IncomeStatementModule = forwardRef<IncomeStatementModuleRef, IncomeStatementModuleProps>(
    function IncomeStatementModule({ templateId, incomeStatement, forecastingYears = [], historicalYears = [] }, ref) {
        const params = useParams()
        const paramId = templateId || 
            (typeof params?.templateId === "string"
                ? params.templateId
                : Array.isArray(params.templateId)
                    ? params.templateId[0]
                    : undefined)
        
        const { submitStatement } = useProjects()

        const utils = useMemo(
            () => createStatementUtils(historicalYears, forecastingYears),
            [historicalYears, forecastingYears],
        )

        const structuredIncomeStatement = useMemo(() => {
            if (!incomeStatement?.input) {
                const emptyData: IncomeStatementFormData = {
                    revenues: utils.getAllYears().map((year: string) => ({ year, value: "" })),
                    cogs: utils.getAllYears().map((year: string) => ({ year, value: "" })),
                    sgaExpenses: utils.getAllYears().map((year: string) => ({ year, value: "" })),
                    otherExpenses: utils.getAllYears().map((year: string) => ({ year, value: "" })),
                    depreciation: utils.getAllYears().map((year: string) => ({ year, value: "" })),
                    interestExpense: utils.getAllYears().map((year: string) => ({ year, value: "" })),
                    currentTax: utils.getAllYears().map((year: string) => ({ year, value: "" })),
                    deferredTax: utils.getAllYears().map((year: string) => ({ year, value: "" })),
                }
                return emptyData
            }
            return {
                revenues: utils.getAllYears().map((year: string, index: number) => ({
                    year,
                    value: incomeStatement.input.revenue?.[index] ?? "",
                })),
                cogs: utils.getAllYears().map((year: string, index: number) => ({
                    year,
                    value: incomeStatement.input.cogs?.[index] ?? "",
                })),
                sgaExpenses: utils.getAllYears().map((year: string, index: number) => ({
                    year,
                    value: incomeStatement.input.sga?.[index] ?? "",
                })),
                otherExpenses: utils.getAllYears().map((year: string, index: number) => ({
                    year,
                    value: incomeStatement.input.otherExpenses?.[index] ?? "",
                })),
                depreciation: utils.getAllYears().map((year: string, index: number) => ({
                    year,
                    value: incomeStatement.input.depreciation?.[index] ?? "",
                })),
                interestExpense: utils.getAllYears().map((year: string, index: number) => ({
                    year,
                    value: incomeStatement.input.interestExpense?.[index] ?? "",
                })),
                currentTax: utils.getAllYears().map((year: string, index: number) => ({
                    year,
                    value: incomeStatement.input.currentTax?.[index] ?? "",
                })),
                deferredTax: utils.getAllYears().map((year: string, index: number) => ({
                    year,
                    value: incomeStatement.input.deferredTax?.[index] ?? "",
                })),
            }
        }, [incomeStatement, utils])

        const allYears = utils.getAllYears()
     

        const form = useForm<IncomeStatementFormData>({
            resolver: zodResolver(incomeStatementSchema),
            defaultValues: structuredIncomeStatement,
            mode: "onChange",
        })

        const revenuesArray = useFieldArray({ control: form.control, name: "revenues" })
        const cogsArray = useFieldArray({ control: form.control, name: "cogs" })
        const sgaExpensesArray = useFieldArray({ control: form.control, name: "sgaExpenses" })
        const otherExpensesArray = useFieldArray({ control: form.control, name: "otherExpenses" })
        const depreciationArray = useFieldArray({ control: form.control, name: "depreciation" })
        const interestExpenseArray = useFieldArray({ control: form.control, name: "interestExpense" })
        const currentTaxArray = useFieldArray({ control: form.control, name: "currentTax" })
        const deferredTaxArray = useFieldArray({ control: form.control, name: "deferredTax" })

        useEffect(() => {
            form.reset(structuredIncomeStatement)
        }, [structuredIncomeStatement, form])

        const validateForm = async (): Promise<boolean> => {
            return await form.trigger()
        }

        const submitForm = async (): Promise<boolean> => {
            try {
                if (paramId) {
                    try {
                        const formData = form.getValues()
                        // Convert form data to API format
                        const convertToNumbers = (yearValueArray: Array<{ year: string; value?: string | number }>) => {
                            return yearValueArray.map((item) => {
                                const numValue = Number(item.value)
                                return isNaN(numValue) ? 0 : numValue
                            })
                        }

                        const apiData = {
                            columns: utils.generateColumns(),
                            revenue: convertToNumbers(formData.revenues),
                            cogs: convertToNumbers(formData.cogs),
                            sga: convertToNumbers(formData.sgaExpenses),
                            otherExpenses: convertToNumbers(formData.otherExpenses),
                            depreciation: convertToNumbers(formData.depreciation),
                            interestExpense: convertToNumbers(formData.interestExpense),
                            currentTax: convertToNumbers(formData.currentTax),
                            deferredTax: convertToNumbers(formData.deferredTax),
                        }

                        const result = await submitStatement({
                            id: paramId,
                            statementType: "income-statement",
                            data: apiData,
                        }).unwrap()

                        console.log("Income statement submitted successfully:", result)
                        return true
                    } catch (apiError) {
                        console.error("Error submitting income statement to API:", apiError)
                        return false
                    }
                }
                return true
            } catch (error) {
                console.error("Error saving income statement:", error)
                return false
            }
        }

        useImperativeHandle(ref, () => ({
            validateForm,
            submitForm,
        }))

        // Fixed function to properly access nested error structure
        const getMissingRequiredFields = () => {
            const errors = form.formState.errors
            const missingFields: string[] = []

            // Field name mapping for better display
            const fieldLabels: Record<string, string> = {
                revenues: "Revenues",
                cogs: "Cogs",
                sgaExpenses: "Sga Expenses",
                otherExpenses: "Other Expenses",
                depreciation: "Depreciation",
                interestExpense: "Interest Expense",
                currentTax: "Current Tax",
                deferredTax: "Deferred Tax",
            }

            Object.keys(errors).forEach((fieldKey) => {
                const fieldErrors = errors[fieldKey as keyof typeof errors] as any

                if (Array.isArray(fieldErrors)) {
                    fieldErrors.forEach((error: any, index: number) => {
                        // Check if error exists and has the nested structure
                        if (error && error.value && error.value.message) {
                            const fieldLabel = fieldLabels[fieldKey] || fieldKey
                            const year = allYears[index] || `Year ${index + 1}`
                            missingFields.push(`${fieldLabel} ${year}: ${error.value.message}`)
                        }
                        // Fallback for direct error structure
                        else if (error && error.message) {
                            const fieldLabel = fieldLabels[fieldKey] || fieldKey
                            const year = allYears[index] || `Year ${index + 1}`
                            missingFields.push(`${fieldLabel} ${year}: ${error.message}`)
                        }
                    })
                }
            })

            return missingFields
        }

        const missingFields = getMissingRequiredFields()

        return (
            <TooltipProvider>
                <div className="space-y-6">
                    <h3 className="mt-3 text-sm font-normal text-brand-primary-text">
                        Define income and expenditures to calculate the net profit for your business.
                    </h3>

                    {/* Debug info - remove this in production */}
                    {process.env.NODE_ENV === "development" && (
                        <details className="p-2 bg-gray-100 rounded text-xs">
                            <summary>Debug: Form Errors</summary>
                            <pre>{JSON.stringify(form.formState.errors, null, 2)}</pre>
                        </details>
                    )}

                    <Form {...form}>
                        {(Object.keys(form.formState.errors).length > 0 || missingFields.length > 0) && (
                            <div className="p-4 bg-red-50 border border-red-200 rounded-md">
                                <p className="text-sm font-medium text-red-800 mb-2">Please fix the following errors:</p>
                                {missingFields.length > 0 && (
                                    <ul className="text-sm text-red-600 space-y-1 mb-2">
                                        {missingFields.map((field, index) => (
                                            <li key={index}>• {field}</li>
                                        ))}
                                    </ul>
                                )}
                                {form.formState.errors.root && (
                                    <p className="text-sm text-red-600">• {form.formState.errors.root.message}</p>
                                )}
                            </div>
                        )}

                        {/* Revenue and COGS */}
                        <div>
                            <div className="col-span-full">
                                <h3 className="text-base font-medium inline-flex items-center gap-2">
                                    Revenue & COGS
                                    <Tooltip>
                                        <TooltipTrigger>
                                            <HelpCircleIcon className="size-4" />
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>Revenue and Cost of Goods Sold information</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </h3>
                                <p className="text-brand-primary-subtle text-sm font-normal">
                                    Define your projected top-line revenue and associated COGS.
                                </p>
                            </div>
                            <div className="mt-3">
                                <RenderFinancialInputs
                                    fieldArray={revenuesArray}
                                    fieldName="revenues"
                                    label="Revenue"
                                    description=""
                                    required={true}
                                    allYears={allYears}
                                    utils={utils}
                                    form={form}
                                />
                                <RenderFinancialInputs
                                    fieldArray={cogsArray}
                                    fieldName="cogs"
                                    label="Cost of Goods Sold (COGS)"
                                    description=""
                                    required={true}
                                    allYears={allYears}
                                    utils={utils}
                                    form={form}
                                />
                            </div>
                        </div>

                        {/* OPEX & EBITDA */}
                        <div>
                            <div className="col-span-full flex items-center justify-between">
                                <div className="flex items-center">
                                    <h3 className="text-base font-medium inline-flex items-center gap-2">
                                        OPEX & EBITDA
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <Info className="h-4 w-4 text-gray-500" />
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>Operating expenses information</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </h3>
                                </div>
                            </div>
                            <p className="text-sm text-gray-600 mt-1 mb-4">
                                Enter your operating expenses (e.g., salaries, rent, marketing) to calculate EBITDA (Earnings Before
                                Interest, Taxes, Depreciation, and Amortization).
                            </p>
                            <div className="mt-3">
                                <RenderFinancialInputs
                                    fieldArray={sgaExpensesArray}
                                    fieldName="sgaExpenses"
                                    label="Selling, General & Administrative (SG&A)"
                                    description="Expenses related to selling products and managing the business"
                                    required={true}
                                    allYears={allYears}
                                    utils={utils}
                                    form={form}
                                />
                                <RenderFinancialInputs
                                    fieldArray={otherExpensesArray}
                                    fieldName="otherExpenses"
                                    label="Other Operating Expenses"
                                    description="Any other operating expenses not included in SG&A"
                                    required={false}
                                    allYears={allYears}
                                    utils={utils}
                                    form={form}
                                />
                            </div>
                        </div>

                        {/* Depreciation & Operating Profit */}
                        <div>
                            <div className="col-span-full flex items-center justify-between">
                                <div className="flex items-center">
                                    <h3 className="text-base font-medium inline-flex items-center gap-2">
                                        Depreciation & Operating Profit (EBIT)
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <Info className="h-4 w-4 text-gray-500" />
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>Depreciation information</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </h3>
                                </div>
                            </div>
                            <p className="text-sm text-gray-600 mt-1 mb-4">
                                Enter your Depreciation expenses to calculate EBIT (Earnings Before Interest and Taxes). This reflects
                                profit from core operations before financing and tax costs.
                            </p>
                            <div className="mt-3">
                                <RenderFinancialInputs
                                    fieldArray={depreciationArray}
                                    fieldName="depreciation"
                                    label="Depreciation"
                                    description="Reduction in value of tangible assets over their useful life"
                                    required={true}
                                    allYears={allYears}
                                    utils={utils}
                                    form={form}
                                />
                            </div>
                        </div>

                        {/* Interest Expense & Pre-Tax Profit */}
                        <div>
                            <div className="col-span-full flex items-center justify-between">
                                <div className="flex items-center">
                                    <h3 className="text-base font-medium inline-flex items-center gap-2">
                                        Interest Expense & Pre-Tax Profit
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <Info className="h-4 w-4 text-gray-500" />
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>Interest expense information</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </h3>
                                </div>
                            </div>
                            <p className="text-sm text-gray-600 mt-1 mb-4">
                                Enter your Interest Expense to calculate EBT (Earnings Before Tax). This shows your profit after
                                operating costs and financing expenses, but before taxes.
                            </p>
                            <div className="mt-3">
                                <RenderFinancialInputs
                                    fieldArray={interestExpenseArray}
                                    fieldName="interestExpense"
                                    label="Interest Expense"
                                    description="Cost of borrowing money from lenders"
                                    required={true}
                                    allYears={allYears}
                                    utils={utils}
                                    form={form}
                                />
                            </div>
                        </div>

                        {/* Tax Calculation */}
                        <div>
                            <div className="col-span-full flex items-center justify-between">
                                <div className="flex items-center">
                                    <h3 className="text-base font-medium inline-flex items-center gap-2">
                                        Tax Calculation
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <Info className="h-4 w-4 text-gray-500" />
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>Tax calculation information</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </h3>
                                </div>
                            </div>
                            <p className="text-sm text-gray-600 mt-1 mb-4">
                                Define applicable tax rate for final profit calculation.
                            </p>
                            <div className="mt-3">
                                <RenderFinancialInputs
                                    fieldArray={currentTaxArray}
                                    fieldName="currentTax"
                                    label="Current Tax"
                                    description="Taxes due for the current period"
                                    allYears={allYears}
                                    utils={utils}
                                    form={form}
                                />
                                <RenderFinancialInputs
                                    fieldArray={deferredTaxArray}
                                    fieldName="deferredTax"
                                    label="Deferred Tax"
                                    description="Tax liabilities or assets created due to timing differences"
                                    allYears={allYears}
                                    utils={utils}
                                    form={form}
                                />
                            </div>
                        </div>
                    </Form>
                </div>
            </TooltipProvider>
        )
    },
)
