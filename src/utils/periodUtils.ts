/**
 * Utility functions for generating period labels (years, quarters, months)
 */

type PeriodType = 'years' | 'quarters' | 'months';

/**
 * Generate an array of forecasting period labels based on period type
 * @param periodType - Type of period (years, quarters, months)
 * @param count - Number of periods to forecast
 * @param startDate - Base date for calculations (defaults to current date)
 * @returns Array of formatted period strings
 */
export function generateForecastingPeriods(
    periodType: PeriodType, 
    count: number, 
    startDate = new Date()
): string[] {
    const currentYear = startDate.getFullYear();
    const result = [];
    
    if (periodType === 'years') {
        // Generate forecasting years
        for (let i = 0; i <= count; i++) {
            result.push(`${currentYear + i}`);
        }
    } 
    else if (periodType === 'quarters') {
        const currentQuarter = Math.floor(startDate.getMonth() / 3) + 1;
        
        // Generate forecasting quarters
        for (let i = 0; i <= count; i++) {
            const year = currentYear + Math.floor((currentQuarter - 1 + i) / 4);
            const quarter = ((currentQuarter - 1 + i) % 4) + 1;
            result.push(`Q${quarter} ${year}`);
        }
    }
    else if (periodType === 'months') {
        const currentMonth = startDate.getMonth() + 1; // 1-12
        const monthNames = [
            "Jan", "Feb", "Mar", "Apr", "May", "Jun", 
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        ];
        
        // Generate forecasting months
        for (let i = 0; i <= count; i++) {
            const monthsToAdd = currentMonth - 1 + i;
            const year = currentYear + Math.floor(monthsToAdd / 12);
            const month = (monthsToAdd % 12) + 1;
            result.push(`${monthNames[month-1]} ${year}`);
        }
    }
    
    return result;
}

/**
 * Generate an array of historical period labels based on period type
 * @param periodType - Type of period (years, quarters, months)
 * @param count - Number of historical periods
 * @param startDate - Base date for calculations (defaults to current date)
 * @returns Array of formatted period strings in chronological order
 */
export function generateHistoricalPeriods(
    periodType: PeriodType, 
    count: number, 
    startDate = new Date()
): string[] {
    const currentYear = startDate.getFullYear();
    const result = [];
    
    if (periodType === 'years') {
        // Generate historical years
        for (let i = count; i > 0; i--) {
            result.push(`${currentYear - i}`);
        }
    } 
    else if (periodType === 'quarters') {
        const currentQuarter = Math.floor(startDate.getMonth() / 3) + 1;
        
        // Generate historical quarters
        for (let i = 1; i <= count; i++) {
            let quarter = currentQuarter - i;
            let year = currentYear;
            
            while (quarter <= 0) {
                quarter += 4;
                year -= 1;
            }
            
            result.push(`Q${quarter} ${year}`);
        }
        // Reverse to maintain chronological order
        result.reverse();
    }
    else if (periodType === 'months') {
        const currentMonth = startDate.getMonth() + 1; // 1-12
        const monthNames = [
            "Jan", "Feb", "Mar", "Apr", "May", "Jun", 
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        ];
        
        // Generate historical months
        for (let i = 1; i <= count; i++) {
            let month = currentMonth - i;
            let year = currentYear;
            
            while (month <= 0) {
                month += 12;
                year -= 1;
            }
            
            result.push(`${monthNames[month-1]} ${year}`);
        }
        // Reverse to maintain chronological order
        result.reverse();
    }
    
    return result;
} 