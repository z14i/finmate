import Breadcrumbs from '@/components/breadcrumbs';
import DashboardHeader from '@/components/dashboard-header';
import Analytics from '@/components/icons/Analytics';
import { analyticsPath } from '@/paths';


function Page() {
  return (
    <>
      <DashboardHeader title={"analytics"} description="Create and manage all financial model templates across the platform." 
            namespace='admin.analytics'
            breadcrumb= {
                <Breadcrumbs breadcrumbs={[
                    {title: "analytics", href: analyticsPath()}
                ]}/>
            }
            icon={<Analytics/>}
            />
            <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
                <div className="grid auto-rows-min gap-4 md:grid-cols-3">
                    <div className="aspect-video rounded-xl bg-muted/50"/>
                    <div className="aspect-video rounded-xl bg-muted/50"/>
                    <div className="aspect-video rounded-xl bg-muted/50"/>
                </div>
                <div className="min-h-[100vh] flex-1 rounded-xl bg-muted/50 md:min-h-min"/>
            </div>
     </>
)
}

export default Page