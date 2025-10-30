import { Button } from '@/components/ui/button'
import EmailVerificationCard from './email-verification-card'

function ConfirmEmail() {
        const cardDescription = (
        <p className="text-gray-600 leading-relaxed">
        To activate your account and unlock full access to FinMate Pro, please click the confirmation link we've sent to
        your inbox.
        </p>
    )
        const cardContent = (
                <>
                <p className="text-sm text-gray-500 mb-8">
                    {"Didn't receive it? We've got you covered. "}
                    <button className="text-teal-600 hover:text-teal-700 underline font-medium">Resend confirmation email</button>
                </p>
                <Button className="w-full bg-teal-700 hover:bg-teal-800 text-white py-3 mb-4">Login</Button>
                </>
        )
        const cardFooter = <button className="text-gray-500 hover:text-gray-700 text-sm font-medium">Go to Home Page</button>
        
  return (
    <div min-h-screen bg-gray-50 items-center justify-center px-4>
        <EmailVerificationCard
        icon={ConfirmEmail}
        cardTitle="Confirm Your Email To Get Started"
        cardDescription={cardDescription}
        cardContent={cardContent}
        cardFooter={cardFooter}
      />
    </div>
  )
}

export default ConfirmEmail