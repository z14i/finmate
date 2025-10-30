export default function ProjectCardSkeleton() {
    return (
        <div className="bg-white rounded-lg overflow-hidden relative">
            {/* Header section with proper color and shape */}
            <div className="rounded-lg bg-slate-200 relative">
                {/* SVG shape */}
                <svg className="absolute inset-0 z-10" width="54" height="32" viewBox="0 0 54 32" fill="none">
                    <path
                        d="M53.7429 0.00017602C50.3731 0.00017602 47.8332 1.16504 45.5699 3.85717C42.9639 6.96145 40.2806 9.99152 37.5993 13.0193C34.3555 16.6823 31.1146 20.342 28.0169 24.1258C25.0495 27.724 21.8558 29.3548 17.2035 29.1736C11.4992 28.9444 10.7899 29.1865 5.08104 28.9924C2.22068 28.8992 0.611461 30.0629 4.5158e-05 32.0002L-0.036609 7.91415C-0.0433502 3.48442 3.55082 -0.107511 7.98055 -0.0980073L53.7429 0.00017602Z"
                        fill="white"
                    />
                </svg>

                {/* Image placeholders */}
                <div className="p-3 grid grid-cols-2 gap-2 relative z-20">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <div
                            key={index}
                            className="w-full rounded-lg aspect-video border-2 border-slate-300 bg-slate-100 animate-pulse flex items-center justify-center"
                        >
                            <div className="w-6 h-6 bg-slate-300 rounded"></div>
                        </div>
                    ))}
                </div>

                {/* Menu button */}
                <div className="absolute top-2 right-2 size-6 bg-white rounded-full flex items-center justify-center border border-slate-200 shadow-sm z-20">
                    <div className="w-3 h-3 bg-slate-300 rounded animate-pulse"></div>
                </div>
            </div>

            {/* Content area */}
            <div className="p-2">
                {/* Title */}
                <div className="h-5 bg-slate-200 rounded mb-2 w-2/3 animate-pulse"></div>

                {/* Tags */}
                <div className="flex items-center gap-2">
                    <div className="h-4 bg-slate-200 rounded-full w-12 animate-pulse"></div>
                    <div className="h-4 bg-slate-200 rounded-full w-16 animate-pulse"></div>
                </div>
            </div>
        </div>
    )
}
