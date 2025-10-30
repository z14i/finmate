import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
type EmailVerifiedPageProps = {
 icon: React.FC<React.SVGProps<SVGSVGElement>>
 cardTitle: string,
 cardDescription: React.ReactNode;
 cardContent: React.ReactNode;
 cardFooter:React.ReactNode;

}
export default function EmailVerificationCard({icon: Icon, cardTitle, cardDescription, cardContent, cardFooter}: EmailVerifiedPageProps) {
  return (
    
     <Card className="w-full max-w-[755px] max-h-[713px] shadow-lg mx-auto py-[86px] flex flex-col justify-center items-center">
       <div className="flex justify-center">
          <Icon/>
        </div>
        <div className="max-w-[619px] fflex items-center justify-center">
            <CardHeader className="text-center pb-4">
            <CardTitle className="text-[32px] font-bold text-gray-900 leading-tight">
              {cardTitle}
            </CardTitle>
            <CardDescription className="text-gray-600 text-[15px] leading-relaxed space-y-1 mt-4">
              {cardDescription}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center px-6 pb-4">
          {cardContent}
          </CardContent>
          <CardFooter className="flex-col items-center text-center pt-2 pb-6">
            {cardFooter}
          </CardFooter>
        </div>
       
      </Card>
   
  )
}
