
import { z } from "zod"

type TranslationFunction = (key: string, values?: Record<string, string | number>) => string

export const createProjectSchema = (t: TranslationFunction) =>
    z.object({
        name: z
            .string()
            .min(1, t("validation.required"))
            .min(3, t("validation.minLength", { min: 3 }))
            .max(100, t("validation.maxLength", { max: 100 })),
        color: z.string().min(1, t("validation.required")),
        labels: z
            .array(z.string())
            .min(1, t("validation.minLabels"))
            .max(5, t("validation.maxLabels", { max: 5 })),
        description: z
            .string()
            .min(10, t("validation.minLength", { min: 10 }))
            .max(500, t("validation.maxLength", { max: 500 })),
    })

export type CreateProjectFormData = z.infer<ReturnType<typeof createProjectSchema>>
