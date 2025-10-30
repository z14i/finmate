"use client"

import React, { forwardRef, useImperativeHandle } from "react"
import {
    FinancialPerformanceYearlyModule,
    type FinancialPerformanceYearlyModuleRef,
} from "@/features/templates/components/project-tempaltes/feasibility-model/financial-performance-yearly-module"
import {
    FinancialPerformanceQuarterlyModule,
    type FinancialPerformanceQuarterlyModuleRef,
} from "@/features/templates/components/project-tempaltes/feasibility-model/financial-performance-quarterly-module"

interface FinancialPerformanceModuleProps {
    templateId?: string
    financialPerformanceStatement?: any
    forecastingYears?: string[]
    templateData?: any
    periodType?: string
}

export interface FinancialPerformanceModuleRef {
    validateForm: () => Promise<boolean>
    submitForm: () => Promise<boolean>
}

export const FinancialPerformanceModule = forwardRef<FinancialPerformanceModuleRef, FinancialPerformanceModuleProps>(
    function FinancialPerformanceModule({ 
        templateId, 
        financialPerformanceStatement, 
        forecastingYears = [], 
        templateData,
        periodType = "years"
    }, ref) {
        const yearlyModuleRef = React.useRef<FinancialPerformanceYearlyModuleRef>(null)
        const quarterlyModuleRef = React.useRef<FinancialPerformanceQuarterlyModuleRef>(null)

        useImperativeHandle(ref, () => ({
            validateForm: async () => {
                if (periodType === "years") {
                    return await yearlyModuleRef.current?.validateForm() || false
                } else if (periodType === "quarters") {
                    return await quarterlyModuleRef.current?.validateForm() || false
                }
                // Future: handle monthly validation
                return false
            },
            submitForm: async () => {
                if (periodType === "years") {
                    return await yearlyModuleRef.current?.submitForm() || false
                } else if (periodType === "quarters") {
                    return await quarterlyModuleRef.current?.submitForm() || false
                }
                // Future: handle monthly submission
                return false
            }
        }))

        // Render the appropriate module based on periodType
        if (periodType === "years") {
            return (
                <FinancialPerformanceYearlyModule
                    templateId={templateId}
                    financialPerformanceStatement={financialPerformanceStatement}
                    forecastingYears={forecastingYears}
                    templateData={templateData}
                    ref={yearlyModuleRef}
                />
            )
        }

        // Render quarterly module
        if (periodType === "quarters") {
            return (
                <FinancialPerformanceQuarterlyModule
                    templateId={templateId}
                    financialPerformanceStatement={financialPerformanceStatement}
                    forecastingYears={forecastingYears}
                    templateData={templateData}
                    ref={quarterlyModuleRef}
                />
            )
        }

        // Future: Render monthly module
        if (periodType === "months") {
            return (
                <div className="p-6 text-center">
                    <h3 className="text-lg font-medium mb-2">Monthly Financial Performance</h3>
                    <p className="text-sm text-gray-500">
                        Monthly financial performance module will be implemented in the future.
                    </p>
                </div>
            )
        }

        // Fallback
        return (
            <div className="p-6 text-center">
                <h3 className="text-lg font-medium mb-2">Financial Performance</h3>
                <p className="text-sm text-gray-500">
                    Unsupported period type: {periodType}
                </p>
            </div>
        )
    }
) 