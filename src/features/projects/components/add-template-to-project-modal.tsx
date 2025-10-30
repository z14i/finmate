"use client"

import {useEffect, useState} from "react"
import {Loader2} from "lucide-react"
import {Button} from "@/components/ui/button"
import {Dialog, DialogContent, DialogTitle, DialogTrigger} from "@/components/ui/dialog"
import {Input} from "@/components/ui/input"
import {ScrollArea} from "@/components/ui/scroll-area"
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form"
import {useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import * as z from "zod"
import {TemplateRadioCard} from "./template-radio-card"
import {useFetchTemplatesQuery} from "@/store/services/templateApi"
import {useProjects} from "@/features/projects/hooks/use-project"
import {useParams} from "next/navigation"
import {useTranslations} from "next-intl"

// Translations
const useTemplateSchema = () => {
    const t = useTranslations("client.projects.assignTemplate")
    return z.object({
        templateId: z.string({message: t("validation.selectTemplate")}).min(1, t("validation.selectTemplate")),
        templateName: z
            .string()
            .min(1, t("validation.requiredTemplateName"))
            .min(3, t("validation.minLength"))
            .max(100, t("validation.maxLength"))
            .regex(
                /^[a-zA-Z0-9\s\-_]+$/,
                t("validation.invalidCharacters")
            )
    })
}

type AddTemplateFormData = z.infer<ReturnType<typeof useTemplateSchema>>

export default function AddTemplateToProjectModal() {
    const [isOpen, setIsOpen] = useState(false)
    const params = useParams()
    const {assignTemplate} = useProjects()
    const {data: templates, isLoading} = useFetchTemplatesQuery()

    const t = useTranslations("client.projects.assignTemplate")
    const schema = useTemplateSchema()

    const form = useForm<AddTemplateFormData>({
        resolver: zodResolver(schema),
        defaultValues: {
            templateId: undefined,
            templateName: ""
        }
    })

    const selectedTemplateId = form.watch("templateId")

    useEffect(() => {
        if (selectedTemplateId && templates) {
            const selectedTemplate = templates.find(
                (t) => t.slug === selectedTemplateId
            )
            if (selectedTemplate) {
                form.setValue("templateName", selectedTemplate.name)
            }
        }
    }, [selectedTemplateId, templates, form])

    const onSubmit = async (data: AddTemplateFormData) => {
        try {
            const result = await assignTemplate(params.id as string, {
                templateId: data.templateId,
                name: data.templateName
            })
            if (result.success) {
                form.reset()
                setIsOpen(false)
            } else {
                console.error("Failed to create project:", result.error)
            }
        } catch (error) {
            console.error("Error adding template to project:", error)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button className="w-full md:w-auto" variant="brand">
                    {t("useTemplate")}
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-4xl p-0 gap-0 max-h-[90vh]">
                <DialogTitle className="sr-only">Add Template to Project</DialogTitle>
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="flex flex-col h-full my-4"
                    >
                        <ScrollArea className="flex-1 max-h-[60vh]">
                            <div className="p-6 space-y-6">
                                {/* Template Selection */}
                                <FormField
                                    control={form.control}
                                    name="templateId"
                                    render={({field}) => (
                                        <FormItem>
                                            <FormLabel className="text-sm font-medium text-gray-900 text-start">
                                                {t("selectTemplate")}
                                            </FormLabel>
                                            <FormControl>
                                                {isLoading ? (
                                                    <div className="flex items-center justify-center p-8">
                                                        <Loader2 className="h-6 w-6 animate-spin"/>
                                                        <span className="ml-2 text-sm text-gray-500">
                                                          {t("loadingTemplates")}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <div
                                                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                        {templates?.map((template) => (
                                                            <TemplateRadioCard
                                                                key={template.id}
                                                                template={template}
                                                                value={template.slug}
                                                                isSelected={field.value === template.slug}
                                                                onSelect={field.onChange}
                                                            />
                                                        ))}
                                                    </div>
                                                )}
                                            </FormControl>
                                            <FormMessage/>
                                        </FormItem>
                                    )}
                                />

                                {/* Template Name Input */}
                                {selectedTemplateId && (
                                    <FormField
                                        control={form.control}
                                        name="templateName"
                                        render={({field}) => (
                                            <FormItem>
                                                <FormLabel className="text-sm font-medium text-gray-900 text-start">
                                                    {t("templateName")}
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        {...field}
                                                        placeholder={t("templateNamePlaceholder")}
                                                        className="w-full"
                                                    />
                                                </FormControl>
                                                <FormMessage/>
                                            </FormItem>
                                        )}
                                    />
                                )}
                            </div>
                        </ScrollArea>

                        {/* Footer */}
                        <div className="border-t p-6">
                            <Button type="submit" variant="brand" className="w-full">
                                {form.formState.isSubmitting ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                                        {t("adding")}
                                    </>
                                ) : (
                                    t("submit")
                                )}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
