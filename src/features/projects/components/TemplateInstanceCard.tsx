import Image from "next/image";
import {format} from "date-fns";
import {useTranslations} from "next-intl";
import {TemplateInstanceType} from "@/features/projects/types";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {Button} from "@/components/ui/button";
import {CopyIcon, HistoryIcon, MoreHorizontalIcon, PencilIcon, Trash2Icon} from "lucide-react";
import React from "react";

type TemplateInstanceCardProps = {
    onEdit: (template: TemplateInstanceType) => void
    onClick: (template: TemplateInstanceType) => void
    onHistory: (template: TemplateInstanceType) => void
    onDuplicate: (template: TemplateInstanceType) => void
    onDeleteClick: (template: TemplateInstanceType) => void
    isDeleting?: boolean
    template: TemplateInstanceType
}

const randomColor = () => {
    const colors = ['#CFFAFE', '#CCEBD6', '#EDE9FE', '#7ED6F0', '#3D4F93']
    return colors[Math.floor(Math.random() * colors.length)]
}

export function TemplateInstanceCard({
                                         template,
                                         onEdit,
                                         onClick,
                                         onDuplicate,
                                         onDeleteClick,
                                         onHistory,
                                         isDeleting = false
                                     }: TemplateInstanceCardProps) {

    const {name, updatedAt, image} = template
    const t = useTranslations('client.templates-library');

    const handleEdit = (e: React.MouseEvent) => {
        e.stopPropagation()
        onEdit(template)
    }

    const handleDuplicate = (e: React.MouseEvent) => {
        e.stopPropagation()
        onDuplicate(template)
    }

    const handleDeleteClick = (e: React.MouseEvent) => {
        e.stopPropagation()
        onDeleteClick(template)
    }

    const handleHistory = (e: React.MouseEvent) => {
        e.stopPropagation()
        onHistory(template)
    }

    return (
        <div onClick={() => onClick(template)} className="bg-white rounded-lg overflow-hidde relative">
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

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="secondary"
                        size="icon"
                        className="absolute top-2 right-2 size-6 bg-white rounded-full flex items-center justify-center border border-[#E2E6E9] shadow-sm z-20"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <MoreHorizontalIcon className="size-4 text-[#5a6673]"/>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent onClick={(e) => e.stopPropagation()}>
                    <DropdownMenuItem className="cursor-pointer" onClick={handleEdit}>
                        <PencilIcon className="mr-2 h-4 w-4"/>
                        {t("actions.edit")}
                    </DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer" onClick={handleDuplicate}>
                        <CopyIcon className="mr-2 h-4 w-4"/>
                        {t("actions.duplicate")}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator/>
                    <DropdownMenuItem className="cursor-pointer" onClick={handleHistory}>
                        <HistoryIcon className="mr-2 h-4 w-4"/>
                        {t("actions.history")}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator/>
                    <DropdownMenuItem
                        className="text-red-500 cursor-pointer"
                        onClick={handleDeleteClick}
                        disabled={isDeleting}
                    >
                        <Trash2Icon className="mr-2 h-4 w-4"/>
                        {t("actions.delete")}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <div className="p-4">
                <div className="flex items-center justify-between mb-2 font-normal">
                    <span
                        className="text-xs text-brand-primary-subtle">{t('modified')} {format(new Date(updatedAt), "MMM dd, yyyy HH:mm")}</span>
                </div>

                <h3 className="text-sm font-medium text-primary mb-2">{name}</h3>
            </div>
        </div>
    )
}