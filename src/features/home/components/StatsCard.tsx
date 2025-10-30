export default function StatsCard({
                                      icon,
                                      title,
                                      value,
                                      description,
                                  }: {
    icon: React.ReactNode
    title: string
    value: string
    description: string
}) {
    return (
        <div className="shadow-none bg-brand-secondary-lighter p-4 rounded-lg min-w-72">
            <div className="flex items-center gap-2">
                {icon}
                <h1 className="text-base font-medium">{title}</h1>
            </div>
            <div className="mt-8">
                <h2 className="text-2xl font-normal text-primary">{value}</h2>
                <p className="text-xs font-normal text-brand-tertiary-base">{description}</p>
            </div>
        </div>
    )
}