import {Skeleton} from "@/components/ui/skeleton"

export const DetailHeaderSkeleton = () => (
    <>
        <div className="px-6 mt-4 flex items-center gap-2 justify-between">
            <div>
                <div className="flex items-start gap-2">
                    {/* Project Icon Skeleton */}
                    <Skeleton className="size-[60px] rounded-full"/>

                    <div className="max-w-4xl space-y-3">
                        {/* Project Name Skeleton */}
                        <Skeleton className="h-7 w-48"/>

                        {/* Labels Skeleton */}
                        <div className="flex gap-2">
                            <Skeleton className="h-5 w-16 rounded-full"/>
                            <Skeleton className="h-5 w-20 rounded-full"/>
                            <Skeleton className="h-5 w-12 rounded-full"/>
                        </div>

                        {/* Description Skeleton */}
                        <Skeleton className="h-4 w-96 max-w-xl"/>
                    </div>
                </div>
            </div>
        </div>
    </>
)
