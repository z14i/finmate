import {TemplatesContainer} from "@/features/templates/components/TemplatesContainer";
import Breadcrumbs from "@/components/breadcrumbs";
import {templatesPath} from "@/paths";
import DashboardHeader from "@/components/dashboard-header";
import Templates from "@/components/icons/Templates";

function Page() {

    return (
        <>
            <DashboardHeader title="templates"
                             description="Create and manage all financial model templates across the platform."
                             namespace="admin.templates"
                             breadcrumb={
                                 <Breadcrumbs breadcrumbs={[
                                     {title: "templates", href: templatesPath()}
                                 ]}/>
                             }
                             icon={<Templates/>}
            />
            <TemplatesContainer/>
        </>
    )
}


export default Page