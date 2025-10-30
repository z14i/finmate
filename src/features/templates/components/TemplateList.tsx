import { Search } from "lucide-react"
import { TemplateCard } from "./TemplateCard"
import {TemplateType} from "@/features/templates/types";
import {useTranslations} from "next-intl";


export function TemplateList({templates}: { templates: TemplateType[] }) {

    const t = useTranslations('client.templates-library');

    if (templates.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 bg-[#f1f2f4] rounded-full flex items-center justify-center mb-4">
                    <Search className="h-8 w-8 text-[#708090]" />
                </div>
                <h3 className="text-lg font-medium text-[#265875] mb-2">{t('empty.title')}</h3>
                <p className="text-sm text-[#708090] max-w-md">
                    {t('empty.description')}
                </p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6 px-6">
            {templates.map((template) => (
                <TemplateCard key={template.id} template={template} />
            ))}
        </div>
    )
}
