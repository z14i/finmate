import Logo from "@/components/icons/logo";
import RegisterForm from "@/features/auth/components/register-form";
import {Link} from "@/i18n/navigation";

export default function Page(){
return (
    <main className="min-h-screen flex bg-sidebar">
        <div className="w-full lg:w-1/2 p-8 lg:p-12 flex flex-col">
            <div className="flex-grow flex flex-col justify-center max-w-md mx-auto w-full">
                <RegisterForm/>
            </div>
        </div>
        <div
            className="hidden lg:block lg:w-1/2 relative  overflow-hidden p-2">
            <div className="bg-gradient-to-b from-black to-[#265875] h-full rounded-lg border">
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-between p-12 text-white">
                    <div className="mb-8 text-center mx-auto space-y-2">
                        <Logo className="size-12 w-full"/>
                        <h1 className="text-3xl font-semibold text-white">Finmate Pro</h1>
                    </div>
                    <div className="space-x-4">
                       Already have an account? <Link  href={"/login"}
                                                  className="text-white text-lg font-semibold underline underline-offset-4">Login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    </main>
)
}