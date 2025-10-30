import { Skeleton } from "@/components/ui/skeleton"

export function TemplateCardSkeleton() {
    return (
        <div className="bg-white rounded-lg overflow-hidden">
            <div
                className="relative rounded-lg"
            >
                <div className="p-3">
                    <Skeleton className="w-full aspect-video rounded-lg" />
                </div>
            </div>

            <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-5 w-16 rounded-full" />
                </div>

                <Skeleton className="h-4 w-3/4 mb-2" />

                <div className="space-y-1 mb-4">
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-2/3" />
                </div>

                <Skeleton className="h-9 w-full rounded-md" />
            </div>
        </div>
    )
}
