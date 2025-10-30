import {useDispatch, useSelector} from 'react-redux';
import {
    goToNextStep,
    initializeYears,
    ModuleStatus,
    resetState,
    setCurrentStep,
    updateModuleStatuses
} from '@/store/slices/financialSlice';
import {
    selectCurrentStep,
    selectForecastingYears,
    selectHistoricalYears,
    selectModuleStatuses
} from '@/store/selectors/financialSelectors';
import {useCallback, useMemo} from 'react';
import {createTemplateModuleConfig, ModuleKey, TemplateModuleConfig} from '@/config/moduleConfig';


// Template-agnostic hook - now accepts templateData for dynamic behavior
export const useFinancial = (templateData?: any) => {
    const dispatch = useDispatch();

    // Get UI state from Redux store (NOT server state)
    const historicalYears = useSelector(selectHistoricalYears);
    const forecastingYears = useSelector(selectForecastingYears);
    const moduleStatuses = useSelector(selectModuleStatuses);
    const currentStep = useSelector(selectCurrentStep);

    // Get template configuration dynamically
    const templateConfig = useMemo(() => {
        return createTemplateModuleConfig(templateData);
    }, [templateData?.statements]);

    // Reset the entire state
    const reset = useCallback(() => {
        dispatch(resetState());
    }, [dispatch]);

    // Initialize years arrays based on base year and periods
    const initializeYearsFromConfig = useCallback((baseYear: number, historicalPeriod: number, forecastingPeriod: number) => {
        // Historical years start from the base year and go forward (base year is included)
        const historicalYears = Array.from({length: historicalPeriod}, (_, i) =>
            (baseYear + i).toString()
        );

        // Forecasting years continue after historical years end
        const forecastingYears = Array.from({length: forecastingPeriod}, (_, i) =>
            (baseYear + historicalPeriod + i).toString()
        );

        dispatch(initializeYears({historicalYears, forecastingYears}));
    }, [dispatch]);

    // Update module status
    const updateModuleStatus = useCallback((
        moduleType: ModuleKey,
        status: { isCompleted?: boolean, isUnlocked?: boolean, completionPercentage?: number }
    ) => {
        dispatch(updateModuleStatuses({[moduleType]: status}));
    }, [dispatch]);

    // Set the current step in the wizard
    const setStep = useCallback((step: number) => {
        dispatch(setCurrentStep(step));
    }, [dispatch]);

    // Go to the next step in the wizard
    const goToNext = useCallback(() => {
        dispatch(goToNextStep());
    }, [dispatch]);

    // Helper: Create module status object
    const createModuleStatus = useCallback((isCompleted: boolean, isUnlocked: boolean): ModuleStatus => ({
        isCompleted,
        isUnlocked,
        completionPercentage: isCompleted ? 100 : 0
    }), []);

    // Helper: Get completed statement slugs
    const getCompletedStatements = useCallback((templateStatements: any[]) => {
        return new Set(templateStatements.map((stmt: any) => stmt.type || stmt.name || stmt.slug));
    }, []);

    // Helper: Initialize configure module
    const initializeConfigureModule = useCallback((hasReportSettings: boolean) => {
        return hasReportSettings
            ? createModuleStatus(true, false)  // Completed and locked (unlocked=false means locked)
            : createModuleStatus(false, true); // Unlocked for editing
    }, [createModuleStatus]);

    // Helper: Initialize statement modules (now template-agnostic)
    const initializeStatementModules = useCallback((
        expectedStatements: any[],
        completedStatements: Set<string>,
        hasReportSettings: boolean,
        config: TemplateModuleConfig
    ) => {
        const moduleUpdates: Record<string, ModuleStatus> = {};

        if (!hasReportSettings) {
            // Configure not completed, lock all statements
            expectedStatements.forEach(statement => {
                const moduleKey = config.statementModuleMap[statement.slug];
                if (moduleKey) {
                    moduleUpdates[moduleKey] = createModuleStatus(false, false);
                }
            });
            return moduleUpdates;
        }

        // Process statements in order
        for (let i = 0; i < expectedStatements.length; i++) {
            const statement = expectedStatements[i];
            const moduleKey = config.statementModuleMap[statement.slug];
            if (!moduleKey) continue;

            const isCompleted = completedStatements.has(statement.slug);
            const isPrevCompleted = i === 0 || completedStatements.has(expectedStatements[i - 1].slug);

            if (isCompleted) {
                moduleUpdates[moduleKey] = createModuleStatus(true, true);
            } else if (i === 0 || isPrevCompleted) {
                moduleUpdates[moduleKey] = createModuleStatus(false, true);
            } else {
                moduleUpdates[moduleKey] = createModuleStatus(false, false);
            }
        }

        return moduleUpdates;
    }, [createModuleStatus]);

    // Helper: Calculate current step (now template-agnostic)
    const calculateCurrentStep = useCallback((moduleUpdates: Record<string, ModuleStatus>, config: TemplateModuleConfig) => {
        for (let i = 0; i < config.moduleOrder.length; i++) {
            const moduleKey = config.moduleOrder[i];
            const moduleStatus = moduleUpdates[moduleKey];

            if (moduleStatus?.isUnlocked && !moduleStatus?.isCompleted) {
                return i;
            }
        }
        return config.moduleOrder.length - 1;
    }, []);

    // Initialize UI state from API response (now template-agnostic)
    const initializeFromAPIResponse = useCallback((apiResponse: any) => {
        const {reportSettings, templateStatements = [], template} = apiResponse;

        // Get template configuration dynamically from API response
        const config = createTemplateModuleConfig(apiResponse);

        // Initialize years if configuration exists
        if (reportSettings?.baseYear && reportSettings?.forecastingPeriod) {
            const historicalPeriod = reportSettings.historicalPeriod || 0; // Default to 0 for feasibility model
            initializeYearsFromConfig(reportSettings.baseYear, historicalPeriod, reportSettings.forecastingPeriod);
        }

        const expectedStatements = template?.statements || [];
        const completedStatements = getCompletedStatements(templateStatements);
        const hasReportSettings = Boolean(reportSettings?.baseYear);

        console.log("Expected statements order:", expectedStatements);
        console.log("Completed statements:", Array.from(completedStatements));

        // Initialize all modules using template configuration
        const moduleUpdates = {
            configure: initializeConfigureModule(hasReportSettings),
            ...initializeStatementModules(expectedStatements, completedStatements, hasReportSettings, config)
        };

        console.log("Final module updates:", moduleUpdates);

        // Apply updates and set current step
        dispatch(updateModuleStatuses(moduleUpdates));
        const currentStepIndex = calculateCurrentStep(moduleUpdates, config);
        console.log("Setting current step to:", currentStepIndex);
        dispatch(setCurrentStep(currentStepIndex));
    }, [dispatch, initializeYearsFromConfig, getCompletedStatements, initializeConfigureModule, initializeStatementModules, calculateCurrentStep]);

    // Validate a module and unlock the next one if valid (OPTIONAL - API is single source of truth)
    const validateAndUnlockNextModule = useCallback((currentModule: ModuleKey, templateStatements?: any[]) => {
        console.log("validateAndUnlockNextModule called for:", currentModule);
        console.log("NOTE: API is now the single source of truth. This function provides optimistic updates but the next API refetch will be authoritative.");

        // Use provided templateStatements or fallback to templateData
        const statements = templateStatements || templateData?.template?.statements;

        if (!statements) {
            console.warn("No template statements available for validation");
            return true;
        }

        // Get template configuration from the statements
        const config = createTemplateModuleConfig({template: {statements}});

        // Optimistic update - will be overridden by next API fetch if different
        const moduleUpdates: Record<string, Partial<ModuleStatus>> = {
            [currentModule]: {
                isCompleted: true,
                completionPercentage: 100,
                isUnlocked: currentModule !== 'configure' // Lock configure after completion, keep statements unlocked
            }
        };

        // Find the next module to unlock
        const currentIndex = config.moduleOrder.indexOf(currentModule);
        const nextIndex = currentIndex + 1;

        if (nextIndex < config.moduleOrder.length) {
            const nextModule = config.moduleOrder[nextIndex];
            moduleUpdates[nextModule] = {
                isUnlocked: true,
                isCompleted: false,
                completionPercentage: 0
            };
            console.log(`Optimistically unlocking next module: ${nextModule}`);
        }

        dispatch(updateModuleStatuses(moduleUpdates));
        console.log("Optimistic module updates applied:", moduleUpdates);
        return true;
    }, [dispatch, templateData]);

    return {
        // State
        historicalYears,
        forecastingYears,
        moduleStatuses,
        currentStep,
        templateConfig, // Expose template config for components

        // Actions
        reset,
        initializeYearsFromConfig,
        updateModuleStatus,
        setStep,
        goToNext,
        initializeFromAPIResponse,
        validateAndUnlockNextModule,

        // Aliases for backward compatibility
        setCurrentStep: setStep,
        goToNextStep: goToNext,
    };
}; 