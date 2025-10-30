import { X } from "lucide-react"
import { Button } from "./ui/button"

type ImageViewerProps = {
  isOpen: boolean
  onClose: () => void
  imageSrc: string
  imageAlt: string
  title: string
}
function ImageViewer({ isOpen, onClose, imageSrc, imageAlt, title }: ImageViewerProps) {
    if (!isOpen) return null
  return (
     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
      <div className="relative max-w-7xl max-h-[90vh] w-full h-full flex items-center justify-center p-4">
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-4 right-4 rounded-full border-2 10 border-gray-300 bg-white hover:bg-gray-100 text-black"
          onClick={onClose}
        >
          <X className="h-6 w-6" />
        </Button>
        <div className="bg-white rounded-lg p-4 max-w-full max-h-full overflow-auto">
          <h3 className="text-lg font-semibold mb-4 text-center">{title}</h3>
          <img
            src={imageSrc || "/placeholder.svg"}
            alt={imageAlt}
            className="max-w-full max-h-[70vh] object-contain mx-auto"
          />
        </div>
      </div>
    </div>
)
}

export default ImageViewer