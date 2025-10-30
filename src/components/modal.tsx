"use client"

import React, { ReactNode } from "react"
import { X } from "lucide-react"
import {
  CustomDialog,
  CustomDialogContent,
  CustomDialogHeader,
  CustomDialogTitle,
  CustomDialogDescription,
  CustomDialogFooter,
  CustomDialogClose
} from "@/components/ui/custom-dialog"

export interface BaseModalProps {
  isOpen: boolean
  onClose: () => void
  backButton?: ReactNode
  title?: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "full"
  hideCloseButton?: boolean
  showDividers?: boolean
  preventOutsideClose?: boolean
  hideBackdrop?: boolean
  className?: string
}

export function Modal({
  isOpen,
  onClose,
  backButton,
  title,
  description,
  children,
  footer,
  maxWidth = "full",
  hideCloseButton = false,
  showDividers = false,
  preventOutsideClose = false,
  hideBackdrop = false,
  className = "",
}: BaseModalProps) {
  const maxWidthClasses = {
    sm: "sm:max-w-sm",
    md: "sm:max-w-md",
    lg: "sm:max-w-lg",
    xl: "sm:max-w-xl",
    "2xl": "sm:max-w-2xl",
    "3xl": "sm:max-w-3xl",
    "4xl": "sm:max-w-4xl",
    "5xl": "sm:max-w-5xl",
    "full": "w-full",
  }

  const handleOpenChange = (open: boolean) => {
    if (!open && !preventOutsideClose) {
      onClose()
    }
  }

  return (
    <CustomDialog open={isOpen} onOpenChange={handleOpenChange}>
      <CustomDialogContent 
        className={`${maxWidthClasses[maxWidth]} ${className} ${showDividers ? "divide-y divide-gray-100" : ""}`}
        hideBackdrop={hideBackdrop}
        aria-describedby={undefined}
      >
        {(title || description) && (
          <CustomDialogHeader className="flex flex-row gap-2">
            {backButton}
            {title && <CustomDialogTitle>{title}</CustomDialogTitle>}
            {description && <CustomDialogDescription>{description}</CustomDialogDescription>}
          </CustomDialogHeader>
        )}

        <div className="py-4">{children}</div>

        {footer && <CustomDialogFooter>{footer}</CustomDialogFooter>}
        
        {!hideCloseButton && (
          <CustomDialogClose className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </CustomDialogClose>
        )}
      </CustomDialogContent>
    </CustomDialog>
  )
} 