import { RootState } from '../index';

// Basic selectors for UI state only (server state comes from RTK Query)
export const selectHistoricalYears = (state: RootState) => state.financial.historicalYears;
export const selectForecastingYears = (state: RootState) => state.financial.forecastingYears;
export const selectModuleStatuses = (state: RootState) => state.financial.moduleStatuses;
export const selectCurrentStep = (state: RootState) => state.financial.currentStep;

// Note: Validation selectors and template selectors are no longer needed 
// since we use RTK Query direct approach for server state.
// Individual components can validate their own data directly from RTK Query results. 