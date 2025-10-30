import {Button} from "@/components/ui/button";
import {Link} from "@/i18n/navigation";
import {useTranslations} from "next-intl";

export default function BrowseTemplates() {
    const t = useTranslations('client.projects');

    return (
        <Link href={'/dashboard/templates'}>
            <Button variant="brand" className="w-48">
                <span>{t('empty.button')}</span>
            </Button>
        </Link>

    )
}