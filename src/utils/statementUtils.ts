import { YearValue } from '@/store/slices/financialSlice';

/**
 * Creates utility functions for financial statement operations
 * This centralizes all the duplicate logic across statement modules
 */
export const createStatementUtils = (historicalYears: string[], forecastingYears: string[]) => {
  const allYears = [...historicalYears, ...forecastingYears];
  
  return {
    /**
     * Generate columns with A/F markers for API submission
     */
    generateColumns: () => {
      const markedHistorical = historicalYears.map(year => `${year}A`);
      const markedForecasting = forecastingYears.map(year => `${year}F`);
      return [...markedHistorical, ...markedForecasting];
    },

    /**
     * Extract values from YearValue arrays for API submission
     */
    extractYearValues: (yearValueArray: Array<{year: string, value?: number}>) => {
      const resultArray: number[] = [];
      
      allYears.forEach(year => {
        const entry = yearValueArray.find(item => item.year === year);
        // Convert null/undefined to 0 for API submission
        resultArray.push(entry?.value ?? 0);
      });
      
      return resultArray;
    },

    /**
     * Create YearValue array from API values
     */
    createYearValueArray: (apiValues?: number[], yearsToUse: string[] = allYears): YearValue[] => {
      if (!apiValues) return yearsToUse.map(year => ({ year, value: undefined }));
      
      return yearsToUse.map((year, index) => ({
        year,
        value: apiValues[index]??""
      }));
    },

    /**
     * Create YearValue array with required values (for schema fields that require numbers)
     */
    createRequiredYearValueArray: (apiValues?: number[], yearsToUse: string[] = allYears) => {
      return yearsToUse.map((year, index) => ({
        year,
        value: apiValues?.[index] ?? 0 // Default to 0 for required fields
      }));
    },

    /**
     * Get all years for display (historical + forecasting)
     */
    getAllYears: () => allYears,

    /**
     * Get only historical years
     */
    getHistoricalYears: () => historicalYears,

    /**
     * Get only forecasting years  
     */
    getForecastingYears: () => forecastingYears,

    /**
     * Create year label with A/F suffix
     */
    createYearLabel: (year: string) => 
      `${year}${historicalYears.includes(year) ? 'A' : 'F'}`,

    /**
     * Extract values for balance sheet (historical years only)
     */
    extractHistoricalYearValues: (yearValueArray: Array<{year: string, value?: number}>) => {
      const resultArray: number[] = [];
      
      historicalYears.forEach(year => {
        const entry = yearValueArray.find(item => item.year === year);
        resultArray.push(entry?.value ?? 0);
      });
      
      return resultArray;
    },

    /**
     * Generate columns for balance sheet (historical only)
     */
    generateHistoricalColumns: () => {
      return historicalYears.map(year => `${year}A`);
    }
  };
}; 