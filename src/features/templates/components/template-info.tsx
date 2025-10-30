import {TemplateInfo as TemplateInfoType, TemplateSection }  from "../types"

type TemplateInfoProps = {
    description: TemplateInfoType["description"]
    sections: TemplateInfoType["sections"]
}
function TemplateInfo({description, sections}: TemplateInfoProps) {
    const renderSection = (section: TemplateSection, index: number) => (
    <div key={index}>
      <h3 className="font-bold text-sm">{section.title } </h3>
      <ul className="list-disc ps-6 text-sm text-gray-700 space-y-1">
        {section.items.map((item, itemIndex: number) => (
          <li key={itemIndex}>
            {typeof item === "string" ? (
              item
            ) : (
              <>
                {item.title}
                <ul className="list-disc ps-6 space-y-1">
                  {item.subitems.map((subitem: string, subIndex: number) => (
                    <li key={subIndex}>{subitem}</li>
                  ))}
                </ul>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
  return (
     <>
      <section className="mb-6">
        <h2 className="font-bold text-lg mb-2">About Template:</h2>
        {description.map((paragraph, index) => (
          <p key={index} className="text-gray-700 text-sm mt-2">
            {paragraph}
          </p>
        ))}
      </section>

      <section className="mb-6">
        <h2 className="font-bold text-lg mb-2">What's included:</h2>
        <p className="text-gray-700 text-sm mb-3">
          This template is structured into four main sections, guiding users from general assumptions to complete output
          generation:
        </p>

        <div className="space-y-4">{sections.map(renderSection)}</div>
      </section>
    </>
)
}

export default TemplateInfo