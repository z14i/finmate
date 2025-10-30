import {TemplatesContainer} from "@/features/templates/components/TemplatesContainer";
import DashboardHeader from "@/components/dashboard-header";
import Breadcrumbs from "@/components/breadcrumbs";
import Templates from "@/components/icons/Templates";
import {templatesPath} from "@/paths";

export default function Page() {

    return (
        <>
            <DashboardHeader title="templateLibrary"
                             description="Create and manage all financial model templates across the platform."
                             namespace="client.templates-library"
                             breadcrumb={
                                 <Breadcrumbs breadcrumbs={[
                                     {title: "templateLibrary", href: templatesPath()}
                                 ]}/>
                             }
                             icon={<Templates/>}
            />
            <TemplatesContainer/>
        </>
    )
}

