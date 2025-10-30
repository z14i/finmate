import * as XLSX from 'xlsx-js-style';
import { saveAs } from 'file-saver';

// Define color scheme matching PDF exactly
export const EXCEL_COLORS = {
  headerBg: "FF02211F",        // Dark green header background
  headerText: "FFFFFFFF",      // White text
  headerForecastText: "FFEDFCB7", // Light green forecast text
  sectionBg: "FFECEFEF",       // Light gray section background
  sectionText: "FF434D56",     // Dark gray section text
  mainResultBg: "FFCEEDEB",    // Light teal main result background
  mainResultText: "FF02211F",  // Dark green main result text
  inputText: "FF0AA49D",       // Teal input text
  resultText: "FF155E75",      // Dark cyan result text
  borderColor: "FFE5E7EB",     // Light gray borders
  rowEven: "FFFFFFFF",         // White even rows
  rowOdd: "FFF9FAFB"          // Very light gray odd rows
};

interface RowDefinition {
  key: string;
  label: string;
  path: string[];
  type: 'input' | 'result' | 'main-result';
}

interface SectionDefinition {
  title: string;
  rows: RowDefinition[];
}

export interface ExcelExportOptions {
  projectName?: string;
  fileName?: string;
  sheets: Array<{
    elementId: string;
    sheetName: string;
    statement?: any;
    sections?: SectionDefinition[];
    isBalanceSheet?: boolean;
  }>;
  allYears?: string[];
  historicalYears?: string[];
  templateMetadata?: {
    currency?: string;
    numberFormat?: string;
  };
}

// Format number function matching the number-format.ts logic exactly
// Note: This function is currently unused but kept for potential future use
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const formatNumber = (value: number | undefined, numberFormat?: string): string => {
  if (value === undefined || value === null) return "-"
  
  const isActuallyNegative = value < 0;
  const absValue = Math.abs(value);
  let displayValue = absValue;
  let decimalPlaces = 0;
  
  // Apply number format conversion (matching number-format.ts)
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

// Helper function for Balance Sheet cell types - matching PDF component exactly
const determineCellTypeForBalanceSheet = (
  row: RowDefinition,
  year: string,
  historicalYears: string[],
  allYears: string[],
  statement: any
): "input" | "result" | "main-result" => {
  if (row.type === 'main-result') return 'main-result';
  
  if (historicalYears.includes(year)) {
    const fieldName = row.path[1];
    const yearIndex = allYears.indexOf(year);
    
    if (statement.input && 
        statement.input[fieldName] && 
        statement.input[fieldName][yearIndex] !== undefined) {
      return 'input';
    }
  }
  
  return 'result';
};

export class ExcelExporter {
  private workbook: XLSX.WorkBook;

  constructor() {
    this.workbook = XLSX.utils.book_new();
  }

  async exportToExcel(options: ExcelExportOptions): Promise<void> {
    try {
      // Export each sheet using structured data if available
      for (const sheet of options.sheets) {
        if (sheet.sections && sheet.statement && options.allYears && options.historicalYears) {
          // Use structured data export (matching PDF component)
          await this.exportStatementToSheet(
            sheet.sheetName, 
            sheet.statement, 
            sheet.sections, 
            options.allYears, 
            options.historicalYears,
            options.templateMetadata,
            sheet.isBalanceSheet || false
          );
        } else {
          // Fallback to HTML table extraction
          await this.exportTableToSheet(sheet.elementId, sheet.sheetName);
        }
      }

      // If no data was exported, create empty sheet
      if (this.workbook.SheetNames.length === 0) {
        const emptySheet = XLSX.utils.aoa_to_sheet([['No data available for export']]);
        XLSX.utils.book_append_sheet(this.workbook, emptySheet, 'Report');
      }

      // Generate and download XLSX file with styling
      const excelBuffer = XLSX.write(this.workbook, { 
        bookType: 'xlsx', 
        type: 'array',
        cellStyles: true
      });
      
      const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
      const fileName = options.fileName || `${options.projectName || 'Financial Statements'}.xlsx`;
      saveAs(blob, fileName);


    } catch (error) {
      console.error('Error generating structured XLSX:', error);
      throw error;
    }
  }

  // NEW: Export statement directly from data (matching PDF component exactly)
  private async exportStatementToSheet(
    sheetName: string, 
    statement: any, 
    sections: SectionDefinition[],
    allYears: string[],
    historicalYears: string[],
    templateMetadata?: {
      currency?: string;
      numberFormat?: string;
    },
    isBalanceSheet: boolean = false
  ): Promise<void> {
    try {
      
      // Create sheet data structure
      const sheetData: any[][] = [];
      let currentRow = 0;

      // Add statement title
      sheetData[currentRow] = [sheetName];
      currentRow += 1;
      
      // Add currency info
      const currency = templateMetadata?.currency?.toUpperCase() || "USD";
      const numberFormat = templateMetadata?.numberFormat || "thousands";
      sheetData[currentRow] = [`All figures in ${currency} ${numberFormat}`];
      currentRow += 2; // Add extra space

      // Add header row with years (matching PDF component)
      const headerRow = ['Year'];
      allYears.forEach(year => {
        const isForecast = !historicalYears.includes(year);
        headerRow.push(`${year}${isForecast ? 'F' : 'A'}`);
      });
      sheetData[currentRow] = headerRow;
      currentRow += 1;

      // Process each section (matching PDF component structure)
      for (const section of sections) {
        // Add section header
        sheetData[currentRow] = [section.title];
        currentRow += 1;

        // Process each row in the section
        for (const row of section.rows) {
          const rowData = [row.label];
          
          // Get values for each year (matching PDF component logic)
          for (let yearIndex = 0; yearIndex < allYears.length; yearIndex++) {
            const pathCopy = [...row.path];
            const lastPart = pathCopy.pop() as string;
            const obj = pathCopy.reduce((acc, curr) => (acc && acc[curr]) ? acc[curr] : {}, statement);
            const rawValue = obj && obj[lastPart] ? obj[lastPart][yearIndex] : null;
            
            // Convert the value based on number format (matching formatNumber logic)
            let convertedValue = rawValue;
            if (typeof rawValue === 'number' && numberFormat) {
              if (numberFormat === 'thousands') {
                convertedValue = rawValue / 1000;
              } else if (numberFormat === 'millions') {
                convertedValue = rawValue / 1000000;
              }
              // For 'actual' format, keep the original value
            }
            
            rowData.push(convertedValue);
          }
          
          sheetData[currentRow] = rowData;
          currentRow += 1;
        }
      }

      // Create worksheet from data
      const worksheet = XLSX.utils.aoa_to_sheet(sheetData);

      // Apply styling matching PDF component
      this.applyStructuredWorksheetStyling(
        worksheet, 
        sheetData, 
        allYears, 
        historicalYears, 
        statement, 
        sections, 
        isBalanceSheet,
        numberFormat
      );

      // Add the sheet to workbook
      XLSX.utils.book_append_sheet(this.workbook, worksheet, sheetName);

    } catch (error) {
      console.error(`Error processing statement for ${sheetName}:`, error);
    }
  }

  // NEW: Apply styling that matches PDF component exactly
  private applyStructuredWorksheetStyling(
    worksheet: XLSX.WorkSheet, 
    sheetData: any[][], 
    allYears: string[], 
    historicalYears: string[],
    statement: any,
    sections: SectionDefinition[],
    isBalanceSheet: boolean,
    numberFormat: string
  ): void {
    if (!worksheet['!ref']) return;

    const range = XLSX.utils.decode_range(worksheet['!ref']);
    
    // Set column widths (matching PDF component proportions)
    const colWidths: any[] = [];
    colWidths.push({ width: 35 }); // Label column - 35% like PDF
    for (let col = 1; col <= allYears.length; col++) {
      colWidths.push({ width: 12 }); // Data columns - equal width
    }
    worksheet['!cols'] = colWidths;

    // Set row heights for better readability
    const rowHeights: any[] = [];
    for (let row = 0; row <= range.e.r; row++) {
      rowHeights.push({ hpt: 24 }); // Consistent height
    }
    worksheet['!rows'] = rowHeights;

    // Create a mapping of row numbers to their types for easier styling
    const rowMapping: Array<{
      type: 'title' | 'currency' | 'header' | 'section-header' | 'data-row';
      sectionIndex?: number;
      rowIndex?: number;
      rowDefinition?: RowDefinition;
    }> = [];

    let currentRowIndex = 0;
    
    // Title row
    rowMapping[currentRowIndex++] = { type: 'title' };
    
    // Currency info row
    rowMapping[currentRowIndex++] = { type: 'currency' };
    
    // Empty row
    rowMapping[currentRowIndex++] = { type: 'currency' }; // Skip empty row
    
    // Header row
    rowMapping[currentRowIndex++] = { type: 'header' };
    
    // Process sections
    sections.forEach((section, sectionIndex) => {
      // Section header
      rowMapping[currentRowIndex++] = { 
        type: 'section-header',
        sectionIndex 
      };
      
      // Section rows
      section.rows.forEach((rowDef, rowIndex) => {
        rowMapping[currentRowIndex++] = {
          type: 'data-row',
          sectionIndex,
          rowIndex,
          rowDefinition: rowDef
        };
      });
    });

    // Apply cell styling using the mapping
    for (let row = 0; row <= range.e.r; row++) {
      for (let col = 0; col <= range.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
        const cell = worksheet[cellAddress];
        
        if (!cell) continue;

        const cellValue = sheetData[row] && sheetData[row][col];
        const cellText = String(cellValue || '').trim();

        // Skip empty cells
        if (!cellText) continue;

        const rowInfo = rowMapping[row];
        if (!rowInfo) continue;

        // Determine cell type for data cells
        let cellType: "input" | "result" | "main-result" = "result";
        if (rowInfo.type === 'data-row' && rowInfo.rowDefinition && col > 0) {
          const yearIndex = col - 1;
          const year = allYears[yearIndex];
          
          if (isBalanceSheet) {
            cellType = determineCellTypeForBalanceSheet(rowInfo.rowDefinition, year, historicalYears, allYears, statement);
          } else {
            cellType = rowInfo.rowDefinition.type;
          }
        }

        // Apply styling based on row type and position
        let cellStyle: any = {
          border: {
            top: { style: "thin", color: { rgb: EXCEL_COLORS.borderColor.replace('FF', '') } },
            bottom: { style: "thin", color: { rgb: EXCEL_COLORS.borderColor.replace('FF', '') } },
            left: { style: "thin", color: { rgb: EXCEL_COLORS.borderColor.replace('FF', '') } },
            right: { style: "thin", color: { rgb: EXCEL_COLORS.borderColor.replace('FF', '') } }
          }
        };

        if (rowInfo.type === 'title') {
          // Statement title styling
          cellStyle = {
            ...cellStyle,
            font: { bold: true, color: { rgb: "000000" }, sz: 16 },
            fill: { patternType: "solid", fgColor: { rgb: "FFFFFF" } },
            alignment: { horizontal: "left", vertical: "center" }
          };
        } else if (rowInfo.type === 'currency') {
          // Currency info styling
          cellStyle = {
            ...cellStyle,
            font: { italic: true, color: { rgb: "5A6673" }, sz: 9 },
            fill: { patternType: "solid", fgColor: { rgb: "FFFFFF" } },
            alignment: { horizontal: "left", vertical: "center" }
          };
        } else if (rowInfo.type === 'header') {
          // Year header styling (matching PDF tableHeader)
          const yearIndex = col - 1;
          const isForecast = yearIndex >= 0 && yearIndex >= historicalYears.length;
          
          cellStyle = {
            ...cellStyle,
            font: { 
              bold: true, 
              color: { rgb: isForecast ? EXCEL_COLORS.headerForecastText.replace('FF', '') : EXCEL_COLORS.headerText.replace('FF', '') }, 
              sz: 10 
            },
            fill: { patternType: "solid", fgColor: { rgb: EXCEL_COLORS.headerBg.replace('FF', '') } },
            alignment: { horizontal: "center", vertical: "center" }
          };
        } else if (rowInfo.type === 'section-header') {
          // Section header styling (matching PDF sectionHeader)
          cellStyle = {
            ...cellStyle,
            font: { bold: true, color: { rgb: EXCEL_COLORS.sectionText.replace('FF', '') }, sz: 10 },
            fill: { patternType: "solid", fgColor: { rgb: EXCEL_COLORS.sectionBg.replace('FF', '') } },
            alignment: { horizontal: "left", vertical: "center" }
          };
        } else if (rowInfo.type === 'data-row' && rowInfo.rowDefinition && col === 0) {
          // Label column styling (matching preview components exactly)
          const isMainResult = rowInfo.rowDefinition.type === 'main-result';
          const isResult = rowInfo.rowDefinition.type === 'result';
          // const isInput = rowInfo.rowDefinition.type === 'input'; // Commented out as unused
          
          // No indentation - all labels displayed normally
          cellStyle = {
            ...cellStyle,
            font: { 
              bold: isResult || isMainResult, // Bold for result and main-result, normal for input
              color: { rgb: EXCEL_COLORS.sectionText.replace('FF', '') }, // Always #434d56
              sz: 9 
            },
            fill: { 
              patternType: "solid", 
              fgColor: { rgb: isMainResult ? EXCEL_COLORS.mainResultBg.replace('FF', '') : "FFFFFF" } // Green bg only for main-result
            },
            alignment: { 
              horizontal: "left", 
              vertical: "center"
            }
          };
        } else if (rowInfo.type === 'data-row' && rowInfo.rowDefinition && col > 0) {
          // Data cell styling based on type (matching TableCell component exactly)
          const isMainResult = cellType === 'main-result';
          // const isResult = cellType === 'result'; // Commented out as unused
          const isInput = cellType === 'input';
          
          let textColor = EXCEL_COLORS.resultText.replace('FF', ''); // Default: #155E75 (dark cyan)
          if (isInput) {
            textColor = EXCEL_COLORS.inputText.replace('FF', ''); // #0AA49D (teal)
          } else if (isMainResult) {
            textColor = EXCEL_COLORS.mainResultText.replace('FF', ''); // #02211F (dark green)
          }
          
          cellStyle = {
            ...cellStyle,
            font: { 
              bold: isMainResult, // Bold only for main-result
              color: { rgb: textColor }, 
              sz: 9 
            },
            fill: { 
              patternType: "solid", 
              fgColor: { rgb: isMainResult ? EXCEL_COLORS.mainResultBg.replace('FF', '') : "FFFFFF" } // Green bg only for main-result
            },
            alignment: { horizontal: "right", vertical: "center" }
          };

          // Format numbers properly (matching number-format.ts logic)
          if (typeof cellValue === 'number') {
            cell.t = 'n';
            
            // Convert the value based on number format (matching formatNumber logic)
            const isActuallyNegative = cellValue < 0;
            const absValue = Math.abs(cellValue);
            let displayValue = absValue;
            
            if (numberFormat === 'thousands') {
              displayValue = absValue / 1000;
              // Show 1 decimal place for thousands to maintain precision
              const decimalPlaces = displayValue >= 100 ? 0 : 1;
              cell.v = isActuallyNegative ? -displayValue : displayValue;
              cell.z = decimalPlaces > 0 ? '#,##0.0' : '#,##0';
            } else if (numberFormat === 'millions') {
              displayValue = absValue / 1000000;
              // Show 2 decimal places for millions to maintain precision
              const decimalPlaces = displayValue >= 100 ? 1 : 2;
              cell.v = isActuallyNegative ? -displayValue : displayValue;
              cell.z = decimalPlaces === 2 ? '#,##0.00' : '#,##0.0';
            } else {
              // 'actual' format - use original value exactly as is
              cell.v = cellValue;
              cell.z = '#,##0.00##################'; // Allow up to 20 decimal places
            }
          }
        }

        cell.s = cellStyle;
      }
    }
  }

  private async exportTableToSheet(elementId: string, sheetName: string): Promise<void> {
    const element = document.getElementById(elementId);
    if (!element) {
      console.warn(`Element ${elementId} not found`);
      return;
    }

    try {
      // Find all tables in the element
      const tables = element.querySelectorAll('table');
      
      if (tables.length === 0) {
        console.warn(`No tables found in ${elementId}`);
        return;
      }

      // Convert tables to structured data
      const sheetData: any[][] = [];
      let currentRow = 0;

      tables.forEach((table, tableIndex) => {
        // Add table title/section if available with enhanced formatting
        const sectionTitle = this.findSectionTitle(table);
        if (sectionTitle) {
          sheetData[currentRow] = ['▎ ' + sectionTitle.toUpperCase()];
          currentRow += 1;
          // Add empty row for spacing
          sheetData[currentRow] = [];
          currentRow += 1;
        }

        // Process table headers (including hierarchical headers)
        const headers = this.extractTableHeaders(table);
        headers.forEach(headerRow => {
          sheetData[currentRow] = headerRow;
          currentRow += 1;
        });

        // Process table body
        const tbody = table.querySelector('tbody');
        if (tbody) {
          const rows = tbody.querySelectorAll('tr');
          rows.forEach(row => {
            const cells = row.querySelectorAll('td, th');
            const rowData: any[] = [];
            
            cells.forEach(cell => {
              const cellText = cell.textContent?.trim() || '';
              // Try to parse as number if it looks like one
              const numValue = parseFloat(cellText.replace(/[,\s]/g, ''));
              rowData.push(isNaN(numValue) ? cellText : numValue);
            });
            
            sheetData[currentRow] = rowData;
            currentRow += 1;
          });
        }

        // Add styled section separator between tables
        if (tableIndex < tables.length - 1) {
          sheetData[currentRow] = [];
          currentRow += 1;
          // Add a separator row
          sheetData[currentRow] = ['', '═'.repeat(20), '', '', '', ''];
          currentRow += 2;
        }
      });

      // Create worksheet from data
      const worksheet = XLSX.utils.aoa_to_sheet(sheetData);

      // Apply styling to preserve visual structure
      this.applyWorksheetStyling(worksheet, sheetData);

      // Add the sheet to workbook
      XLSX.utils.book_append_sheet(this.workbook, worksheet, sheetName);

    } catch (error) {
      console.error(`Error processing table ${elementId}:`, error);
    }
  }

  private extractTableHeaders(table: HTMLTableElement): any[][] {
    const thead = table.querySelector('thead');
    if (!thead) return [];

    const headerRows: any[][] = [];
    const rows = thead.querySelectorAll('tr');

    rows.forEach(row => {
      const cells = row.querySelectorAll('th, td');
      const rowData: any[] = [];

      cells.forEach(cell => {
        const cellText = cell.textContent?.trim() || '';
        const colspan = parseInt(cell.getAttribute('colspan') || '1');
        
        // Add the cell value
        rowData.push(cellText);
        
        // Add empty cells for colspan
        for (let i = 1; i < colspan; i++) {
          rowData.push('');
        }
      });

      headerRows.push(rowData);
    });

    return headerRows;
  }

  private findSectionTitle(table: HTMLTableElement): string | null {
    // Look for section titles in various ways
    const container = table.closest('[class*="statement"], [class*="preview"], [class*="section"]');
    if (container) {
      // Look for heading elements
      const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
      if (headings.length > 0) {
        return headings[0].textContent?.trim() || null;
      }
      
      // Look for title attributes or data attributes
      const titleAttr = container.getAttribute('data-title') || container.getAttribute('title');
      if (titleAttr) return titleAttr;
    }

    // Look for preceding heading
    let current = table.previousElementSibling;
    while (current) {
      if (current.tagName.match(/^H[1-6]$/)) {
        return current.textContent?.trim() || null;
      }
      current = current.previousElementSibling;
    }

    return null;
  }

  // Fallback method for HTML table extraction (legacy support)
  private applyWorksheetStyling(worksheet: XLSX.WorkSheet, data: any[][]): void {
    if (!worksheet['!ref']) return;

    const range = XLSX.utils.decode_range(worksheet['!ref']);
    
    // Set column widths
    const colWidths: any[] = [];
    for (let col = 0; col <= range.e.c; col++) {
      let maxWidth = 12;
      for (let row = 0; row <= range.e.r; row++) {
        const cell = data[row] && data[row][col];
        if (cell) {
          const cellLength = cell.toString().length;
          maxWidth = Math.max(maxWidth, Math.min(cellLength * 1.3, 35));
        }
      }
      colWidths.push({ width: maxWidth });
    }
    worksheet['!cols'] = colWidths;

    // Set row heights for better readability
    const rowHeights: any[] = [];
    for (let row = 0; row <= range.e.r; row++) {
      rowHeights.push({ hpt: 24 });
    }
    worksheet['!rows'] = rowHeights;

    // Apply basic cell styling for HTML fallback
    for (let row = 0; row <= range.e.r; row++) {
      for (let col = 0; col <= range.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
        const cell = worksheet[cellAddress];
        
        if (cell) {
          const cellValue = data[row] && data[row][col];
          const cellText = String(cellValue || '').trim();

          if (!cellText) continue;

          // Basic styling for HTML table fallback
          const isHeader = cellText.match(/^\d{4}[AF]?$/) || cellText === 'Year';
          const isNumericData = typeof cellValue === 'number' && col > 0;

          let cellStyle: any = {
            border: {
              top: { style: "thin", color: { rgb: EXCEL_COLORS.borderColor.replace('FF', '') } },
              bottom: { style: "thin", color: { rgb: EXCEL_COLORS.borderColor.replace('FF', '') } },
              left: { style: "thin", color: { rgb: EXCEL_COLORS.borderColor.replace('FF', '') } },
              right: { style: "thin", color: { rgb: EXCEL_COLORS.borderColor.replace('FF', '') } }
            }
          };

          if (isHeader) {
            cellStyle = {
              ...cellStyle,
              font: { bold: true, color: { rgb: EXCEL_COLORS.headerText.replace('FF', '') }, sz: 10 },
              fill: { patternType: "solid", fgColor: { rgb: EXCEL_COLORS.headerBg.replace('FF', '') } },
              alignment: { horizontal: "center", vertical: "center" }
            };
          } else if (isNumericData) {
            cellStyle = {
              ...cellStyle,
              font: { color: { rgb: EXCEL_COLORS.resultText.replace('FF', '') }, sz: 9 },
              alignment: { horizontal: "right", vertical: "center" }
            };
          } else {
            cellStyle = {
              ...cellStyle,
              font: { color: { rgb: EXCEL_COLORS.sectionText.replace('FF', '') }, sz: 9 },
              alignment: { horizontal: "left", vertical: "center" }
            };
          }

          cell.s = cellStyle;

          // Format numbers
          if (typeof cellValue === 'number') {
            cell.t = 'n';
            cell.z = '#,##0';
          }
        }
      }
    }
  }
}

// Convenience function for easy usage
export const exportToExcel = async (options: ExcelExportOptions): Promise<void> => {
  const exporter = new ExcelExporter();
  await exporter.exportToExcel(options);
};