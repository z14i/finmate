import type { TemplateInfo } from "@/features/templates/types";


export const templateInfo: TemplateInfo = {
  id:"123",
  title: "3-Statement Compact",
  publishStatus: "Published in Plan",
  lastUpdated: "17 May 2023",
  modelCount: 3,
  userCount: "480+",
  description: [
    "The 3-Statement Compact template is a fast, simplified model for projecting financials with just the right balance of detail. It connects the Income Statement, Cash Flow Statement, and Balance Sheet while minimal inputs, enabling teams to quickly forecast net income, cash position, and equity value.",
    "This template is ideal for startups or lean finance teams needing to generate reliable projections without excessive complexity.",
  ],
  sections: [
    {
      title: "1. Basics Section (Forecast Configuration)",
      items: [
        "Time Horizon Setup: Period Type (Years/Quarters/Months)",
        "Forecast Start & End Date",
        "Currency & Reporting Units",
      ],
    },
    {
      title: "2. Income Statement (3 forecast years)",
      items: [
        {
          title: "Revenue and Cost of Goods Sold (COGS)",
          subitems: ["Revenue", "COGS", "→ Calculates Gross Profit"],
        },
        {
          title: "Operating Costs & EBITDA",
          subitems: ["SG&A", "Other operating costs", "→ Calculates EBITDA"],
        },
        {
          title: "EBIT Section",
          subitems: ["Depreciation", "→ Calculates EBIT"],
        },
        {
          title: "Pre-Tax & Tax Section",
          subitems: ["Interest Expense", "Current Tax", "Deferred Tax", "→ Calculates EBT & Net Income"],
        },
      ],
    },
    {
      title: "3. Cash Flow Statement",
      items: [
        {
          title: "Operating Activities",
          subitems: [
            "Pulls Net Income from Income Statement",
            "Adjustments: Depreciation, Deferred Tax",
            "Changes in Working Capital: AR, Inventory, AP",
          ],
        },
        {
          title: "Investing Activities",
          subitems: ["Capital Expenditures (Capex)"],
        },
        {
          title: "Financing Activities",
          subitems: [
            "Line of Credit",
            "Term Loan",
            "Equity Issuance / Buybacks",
            "Dividends",
            "→ Calculates Cash Flow & Ending Cash Balance",
          ],
        },
      ],
    },
    {
      title: "4. Balance Sheet (Historical Year Only)",
      items: [
        {
          title: "Assets:",
          subitems: ["Cash, Accounts Receivable, Inventory, PP&E", "Includes auto-calculated values from other models"],
        },
        {
          title: "Liabilities:",
          subitems: ["Accounts Payable, Credit Lines, Loans, Deferred Tax"],
        },
        {
          title: "Owner's Equity:",
          subitems: ["Equity Capital, Retained Earnings (derived from net income & dividends)"],
        },
      ],
    },
  ],
  financialStatements: [
  {
    title: "Income Statement",
    imageSrc: "/images/income-statement.png",
    imageAlt: "Income Statement showing revenue, expenses, and profit projections for 2023-2025",
  },
  {
    title: "Cash Flow Statement",
    imageSrc: "/images/cash-flow-statement.png",
    imageAlt: "Cash Flow Statement showing operating, investing, and financing activities for 2023-2025",
  },
  {
    title: "Balance Sheet",
    imageSrc: "/images/balance-sheet.png",
    imageAlt: "Balance Sheet showing assets, liabilities, and equity for 2022-2025",
  },
  ]
}