import EmailVerified from "@/components/icons/EmailVerified"
import { Button } from "@/components/ui/button"
import { verifyEmail } from "@/features/auth/actions/verify-email";
import EmailVerificationCard from "@/features/auth/components/email-verification-card"

type VerifiedEmailPageProps = {
searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;}

async function VerifiedEmail({ searchParams }: VerifiedEmailPageProps) {
    const resolvedSearchParams = await searchParams;
     const tokenParam = resolvedSearchParams?.token;
     const token = Array.isArray(tokenParam) ? tokenParam[0] : tokenParam;
     const cardDescription = (
            <>
            <div>Thanks for confirming your email address.</div>
            <div>Your FinMate Pro account is now active.</div>
            </>
        )

        const cardContent = (
            <>
            <p className="text-gray-600 text-[15px] leading-relaxed mb-6">
                You're one step away from launching your first project.
            </p>
            <Button className="w-full h-12 bg-slate-600 hover:bg-slate-700 text-white font-medium text-[15px] rounded-md mb-3 transition-colors">
                Subscribe Now
            </Button>
            <p className="text-gray-500 text-[12px] italic leading-relaxed">
                Access full features, advanced templates, and unlimited exports.
            </p>
            </>
        )

        const cardFooter = (
            <>
            <div className="flex items-center justify-center gap-2 mb-2">
                <span className="text-[16px]">🚀</span>
                <button className="text-gray-700 hover:text-gray-900 text-[15px] font-medium underline transition-colors">
                Start My 7-Day Free Trial
                </button>
            </div>
            <p className="text-gray-500 text-[12px] leading-relaxed">
                Access core features and templates to get a feel for the platform
            </p>
            </>
        )

        try {
            if( token && typeof token === "string"){
                await verifyEmail(token)
            }            
        } catch(err: unknown) {
             if (err instanceof Error) {
                    console.error(err.message);
                } else {
                    console.error('Something went wrong');
                }
        }
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <EmailVerificationCard
                icon={EmailVerified}
                cardTitle="Your Email Has Been Verified!"
                cardDescription={cardDescription}
                cardContent={cardContent}
                cardFooter={cardFooter}
        />
    </div>
  )
}

export default VerifiedEmail