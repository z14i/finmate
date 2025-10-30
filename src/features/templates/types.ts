export type TemplateType= {
    id: number
    name: string
    highlight: string
    slug: string
    statements:TemplateSection[]
    requiredPlanId: number
    createdAt: string
    updatedAt: string
    image?: string
    description: string
    uniqueUserCount?: number
}

export type TabValue = "all" | "draft" | "active" | "archive" | "recent"

export type FinancialStatement  = {
  title: string
  imageSrc: string
  imageAlt: string
}

export type TemplateSection  = {
  title: string
  items: (string | { title: string; subitems: string[] })[]
}

export type TemplateInfo  = {
  id:string
  title: string
  publishStatus: string
  lastUpdated: string
  modelCount: number
  userCount: string
  description: string[]
  sections: TemplateSection[]
  financialStatements: FinancialStatement[]
}