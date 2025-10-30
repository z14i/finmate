"use client"

import {useCallback, useState} from "react"
import {Input} from "@/components/ui/input"
import {Button} from "@/components/ui/button"
import {Eye, EyeOff, Loader2, Shield} from "lucide-react"
import {useForm} from "react-hook-form"
import {z} from "zod"
import {zodResolver} from "@hookform/resolvers/zod"
import {Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form"
import {useProfile} from "@/features/profile/hooks/use-profile"
import {toast} from "sonner"
import {useTranslations} from "next-intl"

export function SecurityForm() {
    const t = useTranslations("client.profile.security")

    const securityFormSchema = z
        .object({
            currentPassword: z.string().min(1, t("validation.currentPasswordRequired")),
            password: z.string().min(8, t("validation.passwordMin")),
            confirmPassword: z.string().min(1, t("validation.confirmPasswordRequired")),
        })
        .refine((data) => data.password === data.confirmPassword, {
            message: t("validation.passwordsMismatch"),
            path: ["confirmPassword"],
        })

    type SecurityFormData = z.infer<typeof securityFormSchema>

    const form = useForm<SecurityFormData>({
        resolver: zodResolver(securityFormSchema),
        defaultValues: {
            currentPassword: "",
            password: "",
            confirmPassword: "",
        },
        mode: "onChange",
    })

    const {updatePassword, isUpdatingPassword} = useProfile()

    const onSubmit = useCallback(async (values: SecurityFormData) => {
        try {
            const result = await updatePassword(values)
            if (result.success) {
                toast.success(t("success"))
            } else {
                console.error("Failed to update account:", result.error)
                toast.error(result.error)
            }
        } catch (error) {
            console.error("Error updating account:", error)
        }
    }, [t, updatePassword])

    return (
        <div className="space-y-6 max-w-lg">
            <div className="space-y-2">
                <div className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-brand-primary-default"/>
                    <h2 className="text-xl font-semibold tracking-tight">
                        {t("title")}
                    </h2>
                </div>
                <p className="text-sm text-muted-foreground">
                    {t("description")}
                </p>
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                        control={form.control}
                        name="currentPassword"
                        render={({field}) => (
                            <FormItem>
                                <FormLabel>{t("currentPassword")}</FormLabel>
                                <FormControl>
                                    <PasswordInput
                                        field={field}
                                        placeholder={t("currentPasswordPlaceholder")}
                                    />
                                </FormControl>
                                <FormMessage/>
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="password"
                        render={({field}) => (
                            <FormItem>
                                <FormLabel>{t("newPassword")}</FormLabel>
                                <FormControl>
                                    <PasswordInput
                                        field={field}
                                        placeholder={t("newPasswordPlaceholder")}
                                    />
                                </FormControl>
                                <FormDescription>
                                    {t("newPasswordDescription")}
                                </FormDescription>
                                <FormMessage/>
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="confirmPassword"
                        render={({field}) => (
                            <FormItem>
                                <FormLabel>{t("confirmPassword")}</FormLabel>
                                <FormControl>
                                    <PasswordInput
                                        field={field}
                                        placeholder={t("confirmPasswordPlaceholder")}
                                    />
                                </FormControl>
                                <FormMessage/>
                            </FormItem>
                        )}
                    />

                    <div className="flex gap-4">
                        <Button
                            type="submit"
                            size="lg"
                            variant={"brand"}
                            disabled={isUpdatingPassword}
                        >
                            {isUpdatingPassword && <Loader2 className="animate-spin h-5 w-5 mr-2"/>}
                            {isUpdatingPassword ? t("updating") : t("updateButton")}
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    )
}

// PasswordInput component stays the same
const PasswordInput = ({
                           field,
                           placeholder,
                       }: {
    field: any
    placeholder: string
}) => {
    const [isVisible, setIsVisible] = useState(false)

    return (
        <div className="space-y-2">
            <div className="relative">
                <Input
                    {...field}
                    className="pe-9"
                    placeholder={placeholder}
                    type={isVisible ? "text" : "password"}
                />
                <button
                    className="absolute inset-y-0 end-0 flex h-full w-9 items-center justify-center rounded-e-lg text-muted-foreground/80 outline-offset-2 transition-colors hover:text-foreground focus:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring/70 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
                    type="button"
                    onClick={() => setIsVisible(prev => !prev)}
                    aria-label={isVisible ? "Hide password" : "Show password"}
                    aria-pressed={isVisible}
                >
                    {isVisible ? (
                        <EyeOff className="size-4" strokeWidth={2} aria-hidden="true"/>
                    ) : (
                        <Eye className="size-4" strokeWidth={2} aria-hidden="true"/>
                    )}
                </button>
            </div>
        </div>
    )
}
