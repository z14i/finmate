"use client"

import { ReactNode, useEffect, useState } from "react"
import { cn } from "@/lib/utils"

interface ModalContainerProps {
  children: ReactNode
  isAnyModalOpen: boolean
}

export function ModalContainer({ children, isAnyModalOpen }: ModalContainerProps) {
  const [showBackdrop, setShowBackdrop] = useState(false)
  const [isAnimating, setIsAnimating] = useState(false)
  
  useEffect(() => {
    if (isAnyModalOpen) {
      setShowBackdrop(true)
      setIsAnimating(true)
      
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsAnimating(false)
        })
      })
    } else {
      setIsAnimating(true)
      
      const timer = setTimeout(() => {
        setShowBackdrop(false)
        setIsAnimating(false)
      }, 300)
      
      return () => clearTimeout(timer)
    }
  }, [isAnyModalOpen])

  return (
    <>
      {showBackdrop && (
        <div 
          className={cn(
            "fixed inset-0 z-40 bg-black/80 transition-opacity duration-300",
            isAnyModalOpen && !isAnimating ? "opacity-100" : "opacity-0"
          )}
          aria-hidden="true"
          style={{ pointerEvents: isAnyModalOpen ? 'auto' : 'none' }}
        />
      )}
      
      <div className="relative z-50">
        {children}
      </div>
    </>
  )
} 