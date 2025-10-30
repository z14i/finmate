/**
 * Format a value based on the number format and negative flag
 */
export function formatValue(
  value: number | string | null | undefined, 
  numberFormat: string | undefined,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  isNegative = false
): string {
  if (value === null || value === undefined || value === '-') return '-';
  
  if (typeof value === 'number') {
    // Only use the actual value's sign, ignore isNegative flag
    const isActuallyNegative = value < 0;
    const absValue = Math.abs(value);
    let displayValue = absValue;
    let decimalPlaces = 0;
    
    // Apply number format conversion
    if (numberFormat === 'thousands') {
      displayValue = absValue / 1000;
      // Show 1 decimal place for thousands to maintain precision
      decimalPlaces = displayValue >= 100 ? 0 : 1;
    } else if (numberFormat === 'millions') {
      displayValue = absValue / 1000000;
      // Show 2 decimal places for millions to maintain precision
      decimalPlaces = displayValue >= 100 ? 1 : 2;
    } else {
      // 'actual' format doesn't need conversion - use original value exactly as is
      displayValue = absValue;
      // For actual format, preserve all decimal places without limiting
      const formattedValue = displayValue.toLocaleString(undefined, { 
        minimumFractionDigits: 0,
        maximumFractionDigits: 20 // Allow up to 20 decimal places to show exact values
      });
      
      // Only apply negative sign if the original value was negative
      return isActuallyNegative ? `-${formattedValue}` : formattedValue;
    }
    
    const formattedValue = displayValue.toLocaleString(undefined, { 
      minimumFractionDigits: 0,
      maximumFractionDigits: decimalPlaces
    });
    
    // Only apply negative sign if the original value was negative
    return isActuallyNegative ? `-${formattedValue}` : formattedValue;
  }
  
  return value.toString();
} 