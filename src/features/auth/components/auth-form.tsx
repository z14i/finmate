"use client"

import {zodResolver} from "@hookform/resolvers/zod"
import {useForm} from "react-hook-form"
import {z} from "zod"
import {Button} from "@/components/ui/button"
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form"
import {Input} from "@/components/ui/input"
import {toast} from "sonner"
import {useEffect, useState} from "react"
import {Eye, EyeOff, Loader2Icon} from "lucide-react"
import {useAuth} from "@/features/auth/hooks/use-auth"
import HorizontalLogo from "@/components/icons/horizontal-logo";
import {useRouter} from "@/i18n/navigation";
import {useSearchParams} from "next/navigation";

const formSchema = z.object({
    email: z.string().email({
        message: "Please enter a valid email",
    }),
    password: z.string().min(4, {
        message: "Password is required",
    }),
})

export default function AuthForm() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const {login, error: authError} = useAuth();
    const [showPassword, setShowPassword] = useState(false)

    const handleForgotPassword = () => {
        // Navigate to forgot password page or handle forgot password logic
        const locale = window.location.pathname.split("/")[1] || "en"
        router.push(`/${locale}/forgot-password`)
    }

    const handleCreateAccount = () => {
        // Navigate to signup page or handle signup logic
        router.push('/register')
    }


    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    })

    // Check for logout parameter in URL
    useEffect(() => {
        const logout = searchParams.get('logout')
        if (logout === 'true') {
            toast.success("You have been logged out successfully")
        }
    }, [searchParams])

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            setIsLoading(true);

            // Call the login function from useAuth
            const success = await login(values.email, values.password);

            if (success) {
                toast.success("Logged in successfully");
                router.push(`/dashboard`);
            } else {
                // Display the error from Redux state
                toast.error(authError || "Failed to login");
            }
        } catch (err) {
            if (err instanceof Error) {
                toast.error(err.message);
            } else {
                toast.error("Invalid email or password");
            }
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div
            className="my-auto mb-auto mt-8 flex flex-col gap-4 md:mt-[70px] md:max-w-full lg:mt-auto lg:max-w-[420px] ">
            {/* Logo */}
            <div className="text-center mx-auto mb-8">
                <HorizontalLogo/>
            </div>

            {/* Welcome text */}
            <div className="text-center mb-4">
                <h1 className="text-2xl font-bold text-[#1f2528] mb-2">Hello 👋, Welcome Back!</h1>
                <p className="text-[#71717a] text-sm">Log in to your account to continue</p>
            </div>
            {/* Form */}
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    {/* Email field */}
                    <FormField
                        control={form.control}
                        name="email"
                        render={({field}) => (
                            <FormItem>
                                <FormLabel className="text-[#1f2528] font-medium">Email</FormLabel>
                                <FormControl>
                                    <Input
                                        placeholder="john@example.com"
                                        {...field}
                                        className="h-12 border-[#e2e6e9] focus:border-[#0aa49d] focus:ring-[#0aa49d]"
                                    />
                                </FormControl>
                                <FormMessage/>
                            </FormItem>
                        )}
                    />

                    {/* Password field */}
                    <FormField
                        control={form.control}
                        name="password"
                        render={({field}) => (
                            <FormItem>
                                <FormLabel className="text-[#1f2528] font-medium">Password</FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <Input
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Password"
                                            {...field}
                                            className="h-12 border-[#e2e6e9] focus:border-[#0aa49d] focus:ring-[#0aa49d] pr-12"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717a] hover:text-[#1f2528]"
                                        >
                                            {showPassword ? <EyeOff className="w-5 h-5"/> : <Eye className="w-5 h-5"/>}
                                        </button>
                                    </div>
                                </FormControl>
                                <FormMessage/>
                            </FormItem>
                        )}
                    />

                    {/* Remember me and Forget password */}
                    <div className="flex items-center justify-end">
                        <button
                            type="button"
                            onClick={handleForgotPassword}
                            className="text-sm text-[#71717a] hover:text-[#0aa49d]"
                        >
                            Forget Password?
                        </button>
                    </div>

                    {/* Login button */}
                    <Button
                        variant={"brand"}
                        disabled={isLoading}
                        className="w-full h-12 text-white font-medium rounded-lg flex items-center gap-3"
                        type="submit"
                    >
                        {isLoading && <Loader2Icon className="animate-spin h-5 w-5" aria-hidden="true"/>}
                        Login
                    </Button>

                    {/* Sign up link */}
                    <div className="text-center">
                      <span className="text-[#71717a] text-sm">
                        Don't have an account?{" "}
                          <button
                              type="button"
                              onClick={handleCreateAccount}
                              className="text-[#0aa49d] hover:underline font-medium"
                          >
                          Create an account
                        </button>
                      </span>
                    </div>
                </form>
            </Form>
        </div>
    )
}
