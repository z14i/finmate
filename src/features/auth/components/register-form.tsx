"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useState } from "react"
import { Loader2Icon } from "lucide-react"
import { isValidPhoneNumber } from "react-phone-number-input";
import { PhoneInput } from "@/components/phone-input"
import { useAuth } from "../hooks/use-auth"

const formSchema = z.object({
    firstName: z.string().min(1, {
        message: "Name is required",
    }),
    lastName: z.string().min(1, {
        message: "Name is required",
    }),
    company: z.string().min(1, {
        message: "Company is required",
    }),
    workPosition: z.string().min(1, {
        message: "Company is required",
    }),
    email: z.string().email({
        message: "Please enter a valid email",
    }),
    password: z.string().min(4, {
        message: "Password is required",
    }),
    phoneNumber: z
    .string()
    .refine(isValidPhoneNumber, { message: "Invalid phone number" }),
})

export default function RegisterForm() {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const { register } = useAuth();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            firstName: "",
            lastName:"",
            phoneNumber:"",
            workPosition:"",
            company: "",
            email: "",
            password: "",
        },
    })

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            setIsLoading(true);
            const result = await register(values);
            
            if (result.success) {
                toast.success(result.message);
                router.push("/login");
            } else {
                toast.error(result.error);
            }
        } catch (err) {
            if (err instanceof Error) {
                toast.error(err.message);
            } else {
                toast.error("Registration failed");
            }
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="my-auto mb-auto mt-8 flex flex-col gap-4 md:mt-[70px] md:max-w-full lg:mt-auto lg:max-w-[420px]">
            <h1 className="text-2xl font-semibold tracking-tight">Welcome to Finmate Pro</h1>
            <p className="text-sm text-muted-foreground">Register your account</p>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="firstName"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>First Name</FormLabel>
                                <FormControl>
                                    <Input placeholder="First Name" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="lastName"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Last Name</FormLabel>
                                <FormControl>
                                    <Input placeholder="Last Name" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                      <FormField
                        control={form.control}
                        name="company"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Company</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g., FinCrafters Inc." {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="workPosition"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Role</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g., CFO, Founder, Analyst" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                   <FormField
                        control={form.control}
                        name="phoneNumber"
                        render={({ field }) => (
                            <FormItem className="flex flex-col items-start">
                            <FormLabel className="text-left">Phone Number</FormLabel>
                            <FormControl className="w-full">
                                <PhoneInput placeholder="Enter a phone number" {...field} defaultCountry="OM" />
                            </FormControl>
                            <FormDescription className="text-left">
                                Enter a phone number
                            </FormDescription>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Email</FormLabel>
                                <FormControl>
                                    <Input placeholder="john@example.com" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    
                    <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Password</FormLabel>
                                <FormControl>
                                    <Input type="password" placeholder="*******" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button disabled={isLoading} className="flex w-full items-center gap-3 bg-brand-primary-default text-white" type="submit">
                        {isLoading && <Loader2Icon className="animate-spin h-5 w-5" aria-hidden="true" />}
                        Register
                    </Button>
                </form>
            </Form>
        </div>
    )
}
