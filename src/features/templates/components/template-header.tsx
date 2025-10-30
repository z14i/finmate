import {Separator} from "@/components/ui/separator"
import {TemplateType} from "../types"
import {format} from "date-fns";


function TemplateHeader({template}: { template: TemplateType }) {

    const isInPlan = true;

    return (
        <div className="border-b border-gray-200 pb-4">
            <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold">{template.name}</h1>
                <span className="bg-[#007A29] text-white text-xs px-2 py-0.5 rounded">
              {isInPlan ? " Included in Plan" : "🔒 Pro Plan Required"}
            </span>
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-500">
                <span>{format(new Date(template.createdAt), "MMM dd, yyyy")}</span>
                <Separator orientation="vertical" className="h-6"/>
                <span>{template.statements.length} Models</span>
                <Separator orientation="vertical" className="h-6"/>
                <span>
              Used by <strong>{template.uniqueUserCount}</strong> Users
            </span>
            </div>
        </div>
    )
}

export default TemplateHeader