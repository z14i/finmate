"use client"

import {useCallback, useEffect} from "react"
import {Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form"
import {Input} from "@/components/ui/input"
import {Button} from "@/components/ui/button"
import {useForm} from "react-hook-form"
import {z} from "zod"
import {zodResolver} from "@hookform/resolvers/zod"
import {Loader2, UserCircle2Icon} from "lucide-react"
import {useAuth} from "@/features/auth/hooks/use-auth"
import {PhoneInput} from "@/components/phone-input"
import {useProfile} from "@/features/profile/hooks/use-profile"
import {toast} from "sonner"
import {useTranslations} from "next-intl"

export function AccountForm() {
    const t = useTranslations("client.profile.account")

    const accountFormSchema = z.object({
        firstName: z.string().min(2, {
            message: t("validation.firstNameMin"),
        }),
        lastName: z.string().min(2, {
            message: t("validation.lastNameMin"),
        }),
        phoneNumber: z.string().min(10, {
            message: t("validation.phoneNumberValid"),
        }),
        workPosition: z.string().min(2, {
            message: t("validation.workPositionMin"),
        }),
        company: z.string().min(2, {
            message: t("validation.companyMin"),
        }),
    })

    type AccountFormData = z.infer<typeof accountFormSchema>

    const {user, isLoading: isUserLoading} = useAuth()
    const {updateAccount, isUpdatingAccount} = useProfile()

    const form = useForm<AccountFormData>({
        resolver: zodResolver(accountFormSchema),
        defaultValues: {
            firstName: "",
            lastName: "",
            phoneNumber: "",
            workPosition: "",
            company: "",
        },
    })

    useEffect(() => {
        if (user && !isUserLoading) {
            form.reset({
                firstName: user.firstName || "",
                lastName: user.lastName || "",
                phoneNumber: user.phoneNumber || "",
                workPosition: user.workPosition || "",
                company: user.company || "",
            })
        }
    }, [user, isUserLoading, form])

    const onSubmit = useCallback(async (values: AccountFormData) => {
        try {
            const result = await updateAccount(values)
            if (result.success) {
                toast.success(t("success"))
            } else {
                console.error('Failed to update account:', result.error)
                toast.error(result.error)
            }
        } catch (error) {
            console.error("Error updating account:", error)
        }
    }, [t, updateAccount])

    if (isUserLoading) {
        return (
            <div className="flex items-center justify-center p-8">
                <Loader2 className="animate-spin h-8 w-8"/>
                <span className="ml-2">{t("loading")}</span>
            </div>
        )
    }

    return (
        <div className="space-y-6 max-w-lg">
            <div className="space-y-2">
                <div className="flex items-center gap-2">
                    <UserCircle2Icon className="h-5 w-5 text-brand-primary-default"/>
                    <h2 className="text-xl font-semibold tracking-tight">{t("title")}</h2>
                </div>
                <p className="text-sm text-muted-foreground">{t("description")}</p>
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                            control={form.control}
                            name="firstName"
                            render={({field}) => (
                                <FormItem>
                                    <FormLabel>{t("firstName")}</FormLabel>
                                    <FormControl>
                                        <Input placeholder={t("firstNamePlaceholder")} {...field} />
                                    </FormControl>
                                    <FormMessage/>
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="lastName"
                            render={({field}) => (
                                <FormItem>
                                    <FormLabel>{t("lastName")}</FormLabel>
                                    <FormControl>
                                        <Input placeholder={t("lastNamePlaceholder")} {...field} />
                                    </FormControl>
                                    <FormMessage/>
                                </FormItem>
                            )}
                        />
                    </div>

                    <FormField
                        control={form.control}
                        name="phoneNumber"
                        render={({field}) => (
                            <FormItem className="flex flex-col items-start">
                                <FormLabel>{t("phoneNumber")}</FormLabel>
                                <FormControl className="w-full">
                                    <PhoneInput placeholder={t("phoneNumberPlaceholder")} defaultCountry="OM" {...field} />
                                </FormControl>
                                <FormDescription>{t("phoneNumberDescription")}</FormDescription>
                                <FormMessage/>
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="workPosition"
                        render={({field}) => (
                            <FormItem>
                                <FormLabel>{t("workPosition")}</FormLabel>
                                <FormControl>
                                    <Input placeholder={t("workPositionPlaceholder")} {...field} />
                                </FormControl>
                                <FormMessage/>
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="company"
                        render={({field}) => (
                            <FormItem>
                                <FormLabel>{t("company")}</FormLabel>
                                <FormControl>
                                    <Input placeholder={t("companyPlaceholder")} {...field} />
                                </FormControl>
                                <FormMessage/>
                            </FormItem>
                        )}
                    />

                    <div className="flex gap-4">
                        <Button type="submit" size="lg" variant="brand" disabled={isUpdatingAccount}>
                            {isUpdatingAccount && <Loader2 className="animate-spin h-5 w-5 mr-2"/>}
                            {isUpdatingAccount ? t("updating") : t("updateButton")}
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    )
}
