"use client"

import type React from "react"
import { useState } from "react"
import type { ProjectType } from "@/features/projects/types"
import { CopyIcon, MoreHorizontalIcon, PencilIcon, Trash2Icon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import Image from "next/image"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"
import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"

type ProjectCardProps ={
    project: ProjectType
    onEdit: (project: ProjectType) => void
    onDuplicate: (project: ProjectType) => void
    onDelete: (id: string) => Promise<{ success: boolean; error?: string }>
    isDeleting?: boolean
}

const getColorClass = (color: string): string => {
    const colorMap: Record<string, string> = {
        "#5BBB81": "bg-project-green-light",
        "#E99AFF": "bg-project-pink-light",
        "#9F75D6": "bg-project-purple-light",
        "#7ED6F0": "bg-project-light-blue-light",
        "#3D4F93": "bg-project-dark-blue-light",
    }

    return colorMap[color] || "bg-gray-100"
}

export default function ProjectCard({
                                        project,
                                        onEdit,
                                        onDuplicate,
                                        onDelete,
                                        isDeleting = false,
                                    }: ProjectCardProps) {
    const [showDeleteAlert, setShowDeleteAlert] = useState(false)
    const t = useTranslations("client.projects.card")

    const handleDelete = async () => {
        try {
            const result = await onDelete(project.id)
            if (result.success) {
                toast.success(t("deleteSuccess"))
                setShowDeleteAlert(false)
            } else {
                toast.error(result.error || t("deleteError"))
            }
        } catch {
            toast.error(t("unexpectedError"))
        }
    }

    const handleEdit = (e: React.MouseEvent) => {
        e.stopPropagation()
        onEdit(project)
    }

    const handleDuplicate = (e: React.MouseEvent) => {
        e.stopPropagation()
        onDuplicate(project)
    }

    const handleDeleteClick = (e: React.MouseEvent) => {
        e.stopPropagation()
        setShowDeleteAlert(true)
    }

    return (
        <>
            <Link href={`/dashboard/projects/${project.slug}`}>
                <div className="bg-white rounded-lg overflow-hidden relative hover:scale-[101%] transition-transform duration-300">
                    <div className={`rounded-lg ${getColorClass(project.color)}`}>
                        <svg
                            className="absolute left-0 top-0 z-10"
                            width="54"
                            height="32"
                            viewBox="0 0 54 32"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M53.7429 0C50.3731 0 47.8332 1.16504 45.5699 3.85717C42.9639 6.96145 40.2806 9.99152 37.5993 13.0193C34.3555 16.6823 31.1146 20.342 28.0169 24.1258C25.0495 27.724 21.8558 29.3548 17.2035 29.1736C11.4992 28.9444 10.7899 29.1865 5.08104 28.9924C2.22068 28.8992 0.611461 30.0629 0 32L-0.036609 7.91415C-0.0433502 3.48442 3.55082 -0.107511 7.98055 -0.0980073L53.7429 0Z"
                                fill="white"
                            />
                        </svg>

                        <div className="p-3 grid grid-cols-2 gap-2 relative z-20">
                            {Array.from({ length: 3 }).map((_, index) => (
                                <Image
                                    key={index}
                                    width={123}
                                    height={79}
                                    src="/img.png"
                                    alt={project.name}
                                    className="w-full object-cover rounded-lg aspect-video border border-brand-secondary-default"
                                />
                            ))}
                        </div>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="secondary"
                                    size="icon"
                                    className="absolute top-2 right-2 size-6 bg-white rounded-full flex items-center justify-center border border-[#E2E6E9] shadow-sm z-20"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <MoreHorizontalIcon className="size-4 text-[#5a6673]" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent onClick={(e) => e.stopPropagation()}>
                                <DropdownMenuItem className="cursor-pointer" onClick={handleEdit}>
                                    <PencilIcon className="mr-2 h-4 w-4" />
                                    {t("edit")}
                                </DropdownMenuItem>
                                <DropdownMenuItem className="cursor-pointer" onClick={handleDuplicate}>
                                    <CopyIcon className="mr-2 h-4 w-4" />
                                    {t("duplicate")}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    className="text-red-500 cursor-pointer"
                                    onClick={handleDeleteClick}
                                    disabled={isDeleting}
                                >
                                    <Trash2Icon className="mr-2 h-4 w-4" />
                                    {isDeleting ? t("deleting") : t("delete")}
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>

                    <div className="p-2">
                        <h3 className="text-base font-medium text-primary mb-2">{project.name}</h3>
                        <div className="flex items-center gap-2">
                            {project.labels.map((label, index) => (
                                <Badge key={index} variant="secondary" className="text-xs font-normal">
                                    {t(label)}
                                </Badge>
                            ))}
                        </div>
                    </div>
                </div>
            </Link>

            <AlertDialog open={showDeleteAlert} onOpenChange={setShowDeleteAlert}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-start">{t("confirmTitle")}</AlertDialogTitle>
                        <AlertDialogDescription className="text-start">
                            {t("confirmDescription", { name: project.name })}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="rtl:space-x-reverse">
                        <AlertDialogCancel disabled={isDeleting}>{t("cancel")}</AlertDialogCancel>
                        <Button onClick={handleDelete} disabled={isDeleting} className="bg-red-600 hover:bg-red-700">
                            {isDeleting ? t("deleting") : t("deleteProject")}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
