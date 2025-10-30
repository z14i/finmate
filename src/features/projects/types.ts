import {TemplateType} from "@/features/templates/types";

export type ProjectType = {
    id: string;
    color: string;
    slug: string;
    createdAt:string;
    name: string;
    description: string;
    labels: string[];
    templates: TemplateInstanceType[];
}


export type TemplateInstanceType = {
    id: number;
    projectId: number;
    userId: number;
    name: string;
    slug: string;
    image?: string;
    reportSettings: Record<string, any>;
    createdAt: string;
    updatedAt: string;
    templateId: number;
};

export type ProjectTemplateResponse = {
 id: number;
 projectId: number;
 userId: number;
 name: string;
 slug: string;
 reportSettings: Record<string, any>;
 createdAt: string;
 updatedAt: string;
 templateId: number;
 templateStatements: string[];
 template:TemplateType
};

export type ProjectColor= {
    value: string
    name: string
}

export type ProjectLabel = {
    key: LabelKey
    translationKey: string
}

export type LabelKey = (typeof LABEL_KEYS)[number]


export const PROJECT_COLORS: ProjectColor[] = [
    { value: "#5BBB81", name: "Green" },
    { value: "#E99AFF", name: "Pink" },
    { value: "#9F75D6", name: "Purple" },
    { value: "#7ED6F0", name: "Light Blue" },
    { value: "#3D4F93", name: "Dark Blue" },
] as const

export const LABEL_KEYS = ["cashFlow", "investor", "finance", "planning", "analysis", "reporting", "strategy"] as const



export const PROJECT_LABELS: ProjectLabel[] = [
    { key: "cashFlow", translationKey: "cashFlow" },
    { key: "investor", translationKey: "investor" },
    { key: "finance", translationKey: "finance" },
    { key: "planning", translationKey: "planning" },
    { key: "analysis", translationKey: "analysis" },
    { key: "reporting", translationKey: "reporting" },
    { key: "strategy", translationKey: "strategy" },
] as const

export type fetchProjectsResponse = {
    totalRecords:number;
    totalPages:number;
    currentPage:number;
    pageSize:number;
    data: ProjectType[]
}

export type assignTemplateType = {
    templateId: string;
    name: string;
}

export type AssignTemplateResponse  = {
    message: string;
    data: {
      id: number;
      templateId: number;
      name: string;
      projectId: number;
      userId: number;
      reportSettings: Record<string, any>;
      updatedAt: string;
      createdAt: string;
    };
  }