import AuthForm from "@/features/auth/components/auth-form";
import HorizontalLogoWhite from "@/components/icons/horizontal-logo-white";

export default function Page() {
    return (
        <main className="min-h-screen flex bg-sidebar">
            <div
                className="hidden lg:block lg:w-1/3 relative  overflow-hidden p-2">
                <div className="bg-gradient-to-b from-black to-[#265875] h-full rounded-lg border">
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-between p-12 text-white">
                        <div className="mb-8 text-center mx-auto space-y-2">
                            <HorizontalLogoWhite/>

                        </div>
                        <div className="space-x-4">
                            <p className="text-sm text-whtie">
                                2025 Finmate Pro. All rights reserved{" "}
                                <button className="text-[#0aa49d] hover:underline">Privacy Policy</button>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            <div className="w-full lg:w-2/3 p-8 lg:p-12 flex flex-col">
                <div className="flex-grow flex flex-col justify-center max-w-md mx-auto w-full">
                    <AuthForm/>
                </div>
            </div>
        </main>
    )
}