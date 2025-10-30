"use client"

import {Badge} from "@/components/ui/badge"
import Image from "next/image"
import type {TemplateType} from "@/features/templates/types"
import {format} from "date-fns"
import {cn} from "@/lib/utils"
import {Check} from "lucide-react"
import {useMemo} from "react"

interface TemplateRadioCardProps {
    template: TemplateType
    value: string
    isSelected: boolean
    onSelect: (value: string) => void
}

// Function to generate consistent color based on template ID
const getConsistentColor = (templateId: string) => {
    const colors = ["#CFFAFE", "#CCEBD6", "#EDE9FE", "#7ED6F0", "#3D4F93"]

    // Create a simple hash from the template ID
    let hash = 0
    for (let i = 0; i < templateId.length; i++) {
        const char = templateId.charCodeAt(i)
        hash = (hash << 5) - hash + char
        hash = hash & hash // Convert to 32-bit integer
    }

    // Use absolute value and modulo to get consistent index
    const index = Math.abs(hash) % colors.length
    return colors[index]
}

export function TemplateRadioCard({template, value, isSelected, onSelect}: TemplateRadioCardProps) {
    const {statements, name, createdAt, image, description} = template

    // Memoize the color so it doesn't change on re-renders
    const backgroundColor = useMemo(() => getConsistentColor(template.slug), [template.id])

    return (
        <div
            className={cn(
                "relative cursor-pointer rounded-lg border-2 transition-all hover:border-blue-200 hover:shadow-sm",
                isSelected ? "border-brand-primary-default  shadow-md" : "border-gray-200 bg-white",
            )}
            onClick={() => onSelect(value)}
        >
            <div className="p-3">
                {/* Image Section */}
                <div
                    className="relative rounded-md mb-3 overflow-hidden"
                    style={{
                        backgroundColor,
                    }}
                >
                    <div className="p-2">
                        <Image
                            height={120}
                            width={200}
                            src={image ?? "/placeholder.svg?height=120&width=200&text=Template"}
                            alt={name}
                            className="w-full object-cover rounded-md aspect-video"
                        />
                    </div>
                </div>

                {/* Content Section */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">{format(new Date(createdAt), "MMM dd, yyyy")}</span>
                        <Badge variant="outline" className="text-xs font-normal">
                            {statements?.length || 0} Models
                        </Badge>
                    </div>

                    <h4 className="text-sm font-medium text-gray-900 line-clamp-1">{name}</h4>

                    <p className="text-xs text-gray-600 line-clamp-2" dangerouslySetInnerHTML={
                        {
                            __html: description || "A comprehensive template for your project needs."
                        }
                    }>
                    </p>
                </div>

                {/* Selection Indicator */}
                {isSelected && (
                    <div
                        className="absolute top-2 right-2 w-6 h-6 bg-brand-primary-default rounded-full flex items-center justify-center shadow-sm">
                        <Check className="w-3 h-3 text-white"/>
                    </div>
                )}
            </div>
        </div>
    )
}
