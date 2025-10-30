import {Badge} from "@/components/ui/badge";
import Image from "next/image";
import {TemplateType} from "@/features/templates/types";
import {format} from "date-fns";
import {Button} from "@/components/ui/button";
import {Link} from "@/i18n/navigation";
import {useTranslations} from "next-intl";

interface TemplateCardProps {
    template: TemplateType
}

const randomColor = () => {
    const colors = ['#CFFAFE', '#CCEBD6', '#EDE9FE', '#7ED6F0', '#3D4F93']
    return colors[Math.floor(Math.random() * colors.length)]
}

export function TemplateCard({template}: TemplateCardProps) {
    const {slug,statements, name, createdAt, image, description} = template

    const t = useTranslations('client.templates-library');


    return (
        <div className="bg-white rounded-lg overflow-hidde">
            <div
                className={`relative rounded-lg`}
                style={{
                    backgroundColor: randomColor(),
                }}
            >
                <div className={`p-3`}>
                    <Image
                        height={0}
                        width={0}
                        src={image ?? '/img.png'}
                        alt={name}
                        className="w-full object-cover rounded-lg aspect-video"
                    />
                </div>
            </div>

            <div className="p-4">
                <div className="flex items-center justify-between mb-2 font-normal">
                    <span
                        className="text-xs text-brand-primary-subtle">{format(new Date(createdAt), "MMM dd, yyyy")}</span>
                    <Badge variant="outline" className="text-xs font-normal text-brand-primary-text">
                        {statements.length} {t('cards.models')}
                    </Badge>
                </div>

                <h3 className="text-sm font-medium text-primary mb-2">{name}</h3>

                <p className="text-xs text-[#5A6673] mb-4 line-clamp-2"
                   dangerouslySetInnerHTML={{__html: description||'The 3-Statement Compact template is a fast, simplified model for projecting financials with just the right balance of detail and clarity. It is perfect for small to mid-sized businesses and individuals.'}}/>

                <Link href={`/dashboard/templates/${slug}`} className="w-full">
                    <Button className="w-full border-brand-primary-default text-[#1E465E]" variant={"outline"}>
                        {t('buttons.viewTemplate')}
                    </Button>
                </Link>
            </div>
        </div>
    )
}
