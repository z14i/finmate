import { Skeleton } from "@/components/ui/skeleton"

export default function TemplateOverviewSkeleton() {
    return (
        <div className="flex-1 container mx-auto px-4 py-6">
            {/* Header Section */}
            <div className="border-b border-gray-200 pb-4">
                <div className="flex items-center gap-2 mb-1">
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-5 w-28 rounded-full" />
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                    <Skeleton className="h-4 w-20" />
                    <div className="shrink-0 bg-border w-[1px] h-6"></div>
                    <Skeleton className="h-4 w-16" />
                    <div className="shrink-0 bg-border w-[1px] h-6"></div>
                    <Skeleton className="h-4 w-24" />
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
                {/* Left Column */}
                <div>
                    {/* About Template Section */}
                    <section className="mb-6">
                        <Skeleton className="h-6 w-40 mb-2" />
                        <div className="space-y-2 mt-2">
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-3/4" />
                        </div>
                        <div className="space-y-2 mt-2">
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-5/6" />
                        </div>
                    </section>

                    {/* What's Included Section */}
                    <section className="mb-6">
                        <Skeleton className="h-6 w-32 mb-2" />
                        <div className="space-y-2 mb-3">
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-4/5" />
                        </div>

                        <div className="space-y-4">
                            {/* Subsection 1 */}
                            <div>
                                <Skeleton className="h-5 w-72 mb-2" />
                                <div className="space-y-2 ps-6">
                                    <Skeleton className="h-4 w-5/6" />
                                    <Skeleton className="h-4 w-3/4" />
                                    <Skeleton className="h-4 w-4/5" />
                                </div>
                            </div>

                            {/* Subsection 2 */}
                            <div>
                                <Skeleton className="h-5 w-64 mb-2" />
                                <div className="space-y-3 ps-6">
                                    <div>
                                        <Skeleton className="h-4 w-4/5 mb-1" />
                                        <div className="space-y-1 ps-6">
                                            <Skeleton className="h-4 w-20" />
                                            <Skeleton className="h-4 w-16" />
                                            <Skeleton className="h-4 w-36" />
                                        </div>
                                    </div>
                                    <div>
                                        <Skeleton className="h-4 w-3/4 mb-1" />
                                        <div className="space-y-1 ps-6">
                                            <Skeleton className="h-4 w-12" />
                                            <Skeleton className="h-4 w-32" />
                                            <Skeleton className="h-4 w-28" />
                                        </div>
                                    </div>
                                    <div>
                                        <Skeleton className="h-4 w-24 mb-1" />
                                        <div className="space-y-1 ps-6">
                                            <Skeleton className="h-4 w-28" />
                                            <Skeleton className="h-4 w-20" />
                                        </div>
                                    </div>
                                    <div>
                                        <Skeleton className="h-4 w-40 mb-1" />
                                        <div className="space-y-1 ps-6">
                                            <Skeleton className="h-4 w-32" />
                                            <Skeleton className="h-4 w-24" />
                                            <Skeleton className="h-4 w-28" />
                                            <Skeleton className="h-4 w-48" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Subsection 3 */}
                            <div>
                                <Skeleton className="h-5 w-44 mb-2" />
                                <div className="space-y-3 ps-6">
                                    <div>
                                        <Skeleton className="h-4 w-36 mb-1" />
                                        <div className="space-y-1 ps-6">
                                            <Skeleton className="h-4 w-56" />
                                            <Skeleton className="h-4 w-48" />
                                            <Skeleton className="h-4 w-52" />
                                        </div>
                                    </div>
                                    <div>
                                        <Skeleton className="h-4 w-40 mb-1" />
                                        <div className="space-y-1 ps-6">
                                            <Skeleton className="h-4 w-44" />
                                        </div>
                                    </div>
                                    <div>
                                        <Skeleton className="h-4 w-40 mb-1" />
                                        <div className="space-y-1 ps-6">
                                            <Skeleton className="h-4 w-24" />
                                            <Skeleton className="h-4 w-20" />
                                            <Skeleton className="h-4 w-32" />
                                            <Skeleton className="h-4 w-20" />
                                            <Skeleton className="h-4 w-56" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Subsection 4 */}
                            <div>
                                <Skeleton className="h-5 w-60 mb-2" />
                                <div className="space-y-3 ps-6">
                                    <div>
                                        <Skeleton className="h-4 w-16 mb-1" />
                                        <div className="space-y-1 ps-6">
                                            <Skeleton className="h-4 w-72" />
                                            <Skeleton className="h-4 w-56" />
                                        </div>
                                    </div>
                                    <div>
                                        <Skeleton className="h-4 w-24 mb-1" />
                                        <div className="space-y-1 ps-6">
                                            <Skeleton className="h-4 w-68" />
                                        </div>
                                    </div>
                                    <div>
                                        <Skeleton className="h-4 w-32 mb-1" />
                                        <div className="space-y-1 ps-6">
                                            <Skeleton className="h-4 w-80" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>

                {/* Right Column - Preview Section */}
                <div className="flex justify-start md:justify-end">
                    <div className="flex flex-col">
                        <Skeleton className="h-6 w-36 mb-4" />
                        <div className="space-y-4">
                            {/* Preview Card 1 */}
                            <div>
                                <div className="flex flex-col border rounded-lg h-[370px] w-[474px]">
                                    <div className="bg-[#F4F7F8] px-4 rounded-md overflow-hidden flex-1 relative">
                                        <Skeleton className="w-full h-[280px] mt-4 rounded-md" />
                                        <div className="absolute top-6 right-6 w-8 h-8 bg-white rounded-full border border-gray-300"></div>
                                    </div>
                                </div>
                                <Skeleton className="h-4 w-48 mt-2" />
                            </div>

                            {/* Preview Card 2 */}
                            <div>
                                <div className="flex flex-col border rounded-lg h-[370px] w-[474px]">
                                    <div className="bg-[#F4F7F8] px-4 rounded-md overflow-hidden flex-1 relative">
                                        <Skeleton className="w-full h-[280px] mt-4 rounded-md" />
                                        <div className="absolute top-6 right-6 w-8 h-8 bg-white rounded-full border border-gray-300"></div>
                                    </div>
                                </div>
                                <Skeleton className="h-4 w-52 mt-2" />
                            </div>

                            {/* Preview Card 3 */}
                            <div>
                                <div className="flex flex-col border rounded-lg h-[370px] w-[474px]">
                                    <div className="bg-[#F4F7F8] px-4 rounded-md overflow-hidden flex-1 relative">
                                        <Skeleton className="w-full h-[280px] mt-4 rounded-md" />
                                        <div className="absolute top-6 right-6 w-8 h-8 bg-white rounded-full border border-gray-300"></div>
                                    </div>
                                </div>
                                <Skeleton className="h-4 w-44 mt-2" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}