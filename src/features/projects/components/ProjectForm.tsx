"use client"

import {useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {Textarea} from "@/components/ui/textarea"
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form"
import {type CreateProjectFormData, createProjectSchema} from "@/features/projects/schema"
import {useTranslations} from "next-intl";
import MultipleSelector from "@/components/ui/multiselect";
import {Link} from "@/i18n/navigation";
import { PROJECT_COLORS, type ProjectColor, type ProjectType } from "@/features/projects/types"
import { PROJECT_LABELS } from "@/features/projects/types"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import {useProjects} from "@/features/projects/hooks/use-project";

interface ProjectFormProps {
    mode?: 'create' | 'update'
    project?: ProjectType
}

export function ProjectForm({ mode='create', project }: ProjectFormProps) {
    const t = useTranslations("client.projects")
    const router = useRouter()

    const { createProject, updateProject } = useProjects()

    const labelsOptions = PROJECT_LABELS.map((label) => ({
        label: t(`labels.${label.translationKey}`),
        value: label.key
    }))

    const form = useForm<CreateProjectFormData>({
        resolver: zodResolver(createProjectSchema(t)),
        defaultValues: {
            name: "",
            color: "#265875",
            labels: [],
            description: "",
        },
    })

    // Set form values when in update mode
    useEffect(() => {
        if (mode === 'update' && project) {
            form.reset({
                name: project.name,
                color: project.color,
                labels: project.labels || [],
                description: project.description || "",
            })
        }
    }, [mode, project, form])

    const onSubmit = async (data: CreateProjectFormData) => {
        if (mode === 'create') {
            const result = await createProject(data)
            if (result.success) {
                router.push('/dashboard/projects')
            } else {
                console.error('Failed to create project:', result.error)
                // You might want to show a toast notification here
            }
        } else if (mode === 'update' && project) {
            const result = await updateProject(project.id, data)
            if (result.success) {
                router.push('/dashboard/projects')
            } else {
                console.error('Failed to update project:', result.error)
                // You might want to show a toast notification here
            }
        }
    }

    const selectedColor = form.watch("color")
    const isSubmitting = form.formState.isSubmitting

    return (
        <>
            <Form {...form} >
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    {/* Color Picker */}
                    <FormField
                        control={form.control}
                        name="color"
                        render={({field}) => (
                            <FormItem>
                                <FormControl>
                                    <div className="flex items-center gap-4 relative">
                                        <div
                                            className="size-[72px] rounded-full flex items-center justify-center bg-brand-secondary-lighter border border-brand-secondary-light"
                                        >
                                            <svg width="28" height="28" viewBox="0 0 28 28" fill="none"
                                                 xmlns="http://www.w3.org/2000/svg">
                                                <path opacity="0.4"
                                                      d="M0 5.25V10.5H28V8.75C28 6.81953 26.4305 5.25 24.5 5.25H15.75C15.1977 5.25 14.6781 4.99297 14.35 4.55L13.3 3.15C12.6383 2.26953 11.5992 1.75 10.5 1.75H3.5C1.56953 1.75 0 3.31953 0 5.25Z"
                                                      fill={selectedColor}/>
                                                <path
                                                    d="M0 10.5V22.75C0 24.6805 1.56953 26.25 3.5 26.25H24.5C26.4305 26.25 28 24.6805 28 22.75V10.5H0Z"
                                                    fill={selectedColor}/>
                                            </svg>
                                        </div>
                                        <div className="flex gap-2 mt-4 justify-center">
                                            {PROJECT_COLORS.map((color: ProjectColor) => (
                                                <button
                                                    key={color.value}
                                                    type="button"
                                                    onClick={() => field.onChange(color.value)}
                                                    className={`w-8 rounded-full h-8 border flex items-center justify-center ${
                                                        selectedColor === color.value ? "border-brand-secondary-default" : "border-transparent"
                                                    }`}
                                                    aria-label={color.name}
                                                >
                                                    <div className="w-6 h-6 rounded-full"
                                                         style={{backgroundColor: color.value}}
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </FormControl>
                                <FormMessage/>
                            </FormItem>
                        )}
                    />

                    {/* Project Name */}
                    <FormField
                        control={form.control}
                        name="name"
                        render={({field}) => (
                            <FormItem>
                                <FormLabel className="font-normal text-base">{t("labels.projectName")}</FormLabel>
                                <FormControl>
                                    <Input className="placeholder:text-content-placeholder"
                                           placeholder={t("placeholders.projectName")} {...field} />
                                </FormControl>
                                <FormMessage/>
                            </FormItem>
                        )}
                    />

                    {/* Labels */}
                    <FormField
                        control={form.control}
                        name="labels"
                        render={({field}) => (
                            <FormItem>
                                <FormLabel className="font-normal text-base">{t("labels.label")}</FormLabel>
                                <FormControl>
                                    <MultipleSelector
                                        value={field.value?.map(val => ({ label: labelsOptions.find(opt => opt.value === val)?.label || val, value: val }))}
                                        onChange={(options) => {
                                            field.onChange(options.map((option) => option.value))
                                        }}
                                        commandProps={{
                                            label: "Select labels",
                                        }}
                                        defaultOptions={labelsOptions}
                                        placeholder={t("placeholders.label")}
                                        hidePlaceholderWhenSelected
                                        emptyIndicator={<p className="text-center text-sm">No results found</p>}
                                    />
                                </FormControl>
                                <FormMessage/>
                            </FormItem>
                        )}
                    />

                    {/* Project Description */}
                    <FormField
                        control={form.control}
                        name="description"
                        render={({field}) => (
                            <FormItem>
                                <FormLabel
                                    className="font-normal text-base">{t("labels.projectDescription")}</FormLabel>
                                <FormControl>
                                    <Textarea
                                        className="placeholder:text-content-placeholder"
                                        placeholder={t("placeholders.projectDescription")}
                                        rows={6}
                                        {...field}
                                    />
                                </FormControl>
                                <FormMessage/>
                            </FormItem>
                        )}
                    />

                    {/* Action Buttons */}
                    <div className="flex justify-center gap-4 pt-6">
                        <Link href={"/dashboard/projects"} className="w-full">
                            <Button variant="brand-outline" className="w-full" size="lg">
                                {t("buttons.cancel")}
                            </Button>
                        </Link>
                        <Button
                            className="w-full"
                            variant="brand"
                            type="submit"
                            size="lg"
                            disabled={isSubmitting}
                        >
                            {isSubmitting
                                ? (mode === 'create' ? "Creating..." : "Updating...")
                                : (mode === 'create' ? t("buttons.createProject") : t("buttons.updateProject"))
                            }
                        </Button>
                    </div>
                </form>
            </Form>
        </>
    )
}