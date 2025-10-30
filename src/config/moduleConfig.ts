
// Dynamic module key type - no longer hardcoded to specific modules
export type ModuleKey = string;

// Legacy constants for backward compatibility with existing 3-statement template
export const LEGACY_STATEMENT_MODULE_MAP = {
  'income-statement': 'incomeStatement',
  'cash-flow-statement': 'cashFlowStatement',
  'balance-sheet': 'balanceSheet'
} as const;

export const LEGACY_MODULE_ORDER = ['configure', 'incomeStatement', 'cashFlowStatement', 'balanceSheet'] as const;

// Dynamic template configuration
export interface TemplateModuleConfig {
  statementModuleMap: Record<string, string>;
  moduleOrder: string[];
  requiredModules: string[];
}

// Create dynamic module configuration from template data
export function createTemplateModuleConfig(templateData: any): TemplateModuleConfig {
  const statements = templateData?.template?.statements || [];
  
  // Start with configure module
  const moduleOrder = ['configure'];
  const statementModuleMap: Record<string, string> = {};
  
  // Generate module keys from statement slugs
  statements.forEach((statement: any) => {
    const slug = statement.slug;
    if (slug) {
      // Convert slug to camelCase module key (e.g., 'income-statement' -> 'incomeStatement')
      const moduleKey = slug.replace(/-([a-z])/g, (_: string, letter: string) => letter.toUpperCase());
      statementModuleMap[slug] = moduleKey;
      moduleOrder.push(moduleKey);
    }
  });
  
  return {
    statementModuleMap,
    moduleOrder,
    requiredModules: moduleOrder
  };
}


// Utility function to find statement by type
export function findStatementByType(statements: any[], targetType: string): any | null {
  return statements.find((statement: any) => 
    statement.type === targetType || 
    statement.name === targetType ||
    statement.slug === targetType
  ) || null;
}

// Utility function to get module key from statement slug (now dynamic)
export function getModuleKeyFromSlug(slug: string, templateConfig: TemplateModuleConfig): string | null {
  return templateConfig.statementModuleMap[slug] || null;
}

// Check if a module exists in the template
export function isModuleInTemplate(moduleKey: string, templateConfig: TemplateModuleConfig): boolean {
  return templateConfig.moduleOrder.includes(moduleKey);
}

/* 
=== TEMPLATE-AGNOSTIC SYSTEM ===

This system now works with ANY template structure:

## How to Define New Templates:
Just provide template data with statements array:

```typescript
const customTemplate = {
  template: {
    statements: [
      { slug: 'sales-revenue', name: 'Sales & Revenue' },
      { slug: 'operating-costs', name: 'Operating Costs' },
      { slug: 'profit-analysis', name: 'Profit Analysis' }
    ]
  }
}
```

Results in automatic flow: configure → salesRevenue → operatingCosts → profitAnalysis

## Module States (only 2 properties needed):
- `isCompleted`: boolean - Whether the module has been filled out
- `isUnlocked`: boolean - Whether the user can interact with the module

## The 3 Logical States:
1. **LOCKED**: `isUnlocked: false` (user cannot interact)
2. **ACTIVE**: `isUnlocked: true, isCompleted: false` (user can fill)
3. **COMPLETED**: `isUnlocked: true, isCompleted: true` (user can edit)

## Special Case - Configure Module:
- When configure is completed, it becomes: `isCompleted: true, isUnlocked: false`
- This prevents users from changing the base configuration after statements are started

## Sequential Unlocking Logic:
- Configure module always starts unlocked
- Each statement unlocks only after the previous one is completed
- Users can edit completed statements but cannot skip ahead

This system automatically adapts to ANY template structure without code changes!
*/

// Dynamic module definition interface
export interface ModuleDefinition {
    key: string;
    stepNumber: string;
    title: string;
    description: string;
}

// Generate dynamic module definitions from template data
export function generateModuleDefinitions(templateData: any): ModuleDefinition[] {
  const config = createTemplateModuleConfig(templateData);
  const definitions: ModuleDefinition[] = [];
  
  // Always start with configure module
  definitions.push({
    key: 'configure',
    stepNumber: '01',
    title: 'Configure Report Settings',
    description: 'Define the reporting period, number format, and currency.'
  });
  
  // Generate definitions for each statement in the template
  const statements = templateData?.template?.statements || [];
  statements.forEach((statement: any, index: number) => {
    const moduleKey = config.statementModuleMap[statement.slug];
    if (moduleKey) {
      definitions.push({
        key: moduleKey,
        stepNumber: String(index + 2).padStart(2, '0'), // 02, 03, 04, etc.
        title: statement.name || statement.title || moduleKey,
        description: statement.description || `Complete the ${statement.name || moduleKey} section.`
      });
    }
  });
  
  return definitions;
}

// Get module definition by key from template data
export function getModuleDefinition(key: string, templateData: any): ModuleDefinition | undefined {
  const definitions = generateModuleDefinitions(templateData);
  return definitions.find(module => module.key === key);
}

// Get all module definitions for a template
export function getAllModuleDefinitions(templateData: any): ModuleDefinition[] {
  return generateModuleDefinitions(templateData);
}

// Legacy function for backward compatibility - now dynamic
export function getLegacyModuleDefinition(key: string): ModuleDefinition | undefined {
  const legacyDefinitions: ModuleDefinition[] = [
    {
      key: 'configure',
      stepNumber: '01',
      title: 'Configure Report Settings',
      description: 'Define the reporting period, number format, and currency.'
    },
    {
      key: 'incomeStatement',
      stepNumber: '02',
      title: 'Income Statement',
      description: 'Define income and expenditures to calculate the net profit for your business.'
    },
    {
      key: 'cashFlowStatement',
      stepNumber: '03',
      title: 'Cash Flow Statement',
      description: 'Define cash flows from operating, investing, and financing activities to track cash movement in your business.'
    },
    {
      key: 'balanceSheet',
      stepNumber: '04',
      title: 'Balance Sheet',
      description: 'Define historical asset, liability, and equity balances as the foundation for your financial model.'
    }
  ];
  
  return legacyDefinitions.find(module => module.key === key);
} 