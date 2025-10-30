import StatementImage from "./statement-image"
import { TemplateInfo }  from "../types"

type TemplateSamplesProps = {
    financialStatements: TemplateInfo["financialStatements"]
}
function TemplateSamples({financialStatements}: TemplateSamplesProps) {
  return (
    <div className="flex flex-col">
         <h2 className="font-bold text-lg mb-4">Preview Samples</h2>
        <div className="space-y-4">
            {financialStatements.map((statement, index) => (
                <div key={index}>
                    <div  className="flex flex-col border rounded-lg h-[370px] w-[474px] ">
                    <div className="bg-[#F4F7F8] px-4 rounded-md overflow-hidden flex-1">
                        
                        <StatementImage statement={statement} />
                    </div>
                    </div>
                    <div className="text-start text-sm text-gray-500 mt-2">{statement.title} - Report Sample</div>
                </div>
              ))}

        </div>
    </div>
  )
}

export default TemplateSamples