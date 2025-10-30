"use client"
import { useState } from "react"
import { FinancialStatement } from "../types"
import ImageViewer from "@/components/image-viewer"
import ViewImage from "@/components/icons/ViewImage"

type StatementImageProps = {
    statement: FinancialStatement
}
function StatementImage({statement}: StatementImageProps) {
    const [isOpen, setIsOpen] = useState(false)
  return (
    <>
         <div className="relative group">
        <img
          src={statement.imageSrc}
          alt={statement.imageAlt}
          className="w-full h-auto mt-4 rounded-md border border-gray-200 shadow-sm"
        />
        <button
          onClick={() => setIsOpen(true)}
          className="absolute top-0 right-0 w-8 h-8 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full border border-gray-300 flex items-center justify-center shadow-sm transition-all duration-200 "
          aria-label={`Zoom ${statement.title}`}
        >
            <ViewImage/>
        </button>
      </div>

      <ImageViewer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        imageSrc={statement.imageSrc}
        imageAlt={statement.imageAlt}
        title={statement.title}
      />
    </>
)
}

export default StatementImage