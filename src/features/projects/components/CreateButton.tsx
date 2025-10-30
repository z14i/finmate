import {Button} from "@/components/ui/button";
import {PlusIcon} from "lucide-react";
import {Link} from "@/i18n/navigation";
import { useTranslations } from "next-intl";

export default function CreateButton() {
    const t = useTranslations("client.projects.buttons")
    return (
        <Link href={'/dashboard/projects/create'}>
            <Button variant="brand" className="w-48">
                <PlusIcon className="size-4"></PlusIcon>
                <span>{t("newProject")}</span>
            </Button>
        </Link>

    )
}