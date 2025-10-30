"use client";

import { ReactNode, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  CheckCheckIcon,
  ChevronDown,
  ChevronRight,
  HelpCircleIcon,
  LockIcon,
} from "lucide-react";
import { ModuleKey } from "@/config/moduleConfig";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import { AnimatePresence } from "framer-motion";

interface ModuleStatus {
  isCompleted: boolean;
  isUnlocked: boolean;
  completionPercentage: number;
}

interface ModuleWrapperProps {
  moduleKey: ModuleKey;
  moduleTitle: string;
  moduleDescription?: string;
  moduleStepNumber: string;
  moduleStatus: ModuleStatus;
  children: ReactNode;
  showSaveButton?: boolean;
  onSave?: () => void;

  // Form handling
  formValidationFn?: () => Promise<boolean>;
  formSubmitFn?: () => Promise<boolean>;
  goToNextStep?: () => void;
  defaultOpen?: boolean;
}

export function StatementWrapper({
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  moduleKey,
  moduleTitle,
  moduleDescription = "",
  moduleStepNumber,
  moduleStatus,
  children,
  showSaveButton = true,
  onSave,
  formValidationFn,
  formSubmitFn,
  defaultOpen = false,
  goToNextStep = () => {},
}: ModuleWrapperProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsOpen(defaultOpen);
  }, [defaultOpen]);

  // Helper functions to check module status
  const isUnlocked = moduleStatus?.isUnlocked || false;
  const isCompleted = moduleStatus?.isCompleted || false;
  const isLocked = isCompleted && !isUnlocked; // Special case: completed but locked (like configure)

  // Enhanced save handler with form validation and submission
  const handleSaveAndContinue = async () => {
    if (!formValidationFn || !formSubmitFn) {
      if (onSave) await onSave();
      goToNextStep();
      return;
    }
    setIsLoading(true);
    // Validate form first
    const isValid = await formValidationFn();
    if (!isValid) {
      setIsLoading(false);
      toast.error("Please fix the validation errors before saving.");
      return;
    }
    // Submit form data
    const isSubmitted = await formSubmitFn();
    setIsLoading(false);
    if (!isSubmitted) {
      toast.error("Failed to save. Please try again.");
      return;
    }
    toast.success("Saved successfully!");
    goToNextStep();
  };

  const toggleAccordion = () => {
    setIsOpen(!isOpen);
  };

  return (
    <TooltipProvider>
      <Card
        className={cn("border rounded shadow-none", {
          "opacity-50": !isUnlocked || isCompleted,
        })}
      >
        <CardHeader className="bg-[#FAFAFA] border-b py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "flex items-center justify-center w-8 h-8 rounded-full text-white text-xs font-medium",
                  {
                    "bg-brand-secondary-default": !isCompleted,
                    "bg-brand-tertiary-light text-tertiary-base font-semibold":
                      isLocked,
                    "bg-brand-primary-success": isCompleted,
                  }
                )}
              >
                {isCompleted ? (
                  <CheckCheckIcon className="size-4 text-white" />
                ) : (
                  <>{moduleStepNumber}</>
                )}
              </div>
              <CardTitle className="text-base font-medium inline-flex items-center gap-2">
                {moduleTitle}
                <Tooltip>
                  <TooltipTrigger>
                    <HelpCircleIcon className="size-4" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{moduleDescription || "Module information"}</p>
                  </TooltipContent>
                </Tooltip>
              </CardTitle>
            </div>
            <div>
              {isLocked && (
                <Button
                  variant="secondary"
                  size="icon"
                  className="hover:bg-gray-200 transition-colors rounded-full bg-brand-primary-light"
                >
                  <LockIcon className="size-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="ml-2 hover:bg-gray-200 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleAccordion();
                }}
              >
                <motion.div
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.2, ease: "easeInOut" }}
                >
                  <ChevronDown className="size-4" />
                </motion.div>
              </Button>
            </div>
          </div>
          <CardDescription>{moduleDescription}</CardDescription>
        </CardHeader>

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{
                height: { duration: 0.3, ease: "easeInOut" },
                opacity: { duration: 0.2, ease: "easeInOut" },
              }}
              style={{ overflow: "hidden" }}
            >
              <CardContent
                className={cn({
                  "pointer-events-none opacity-70": !isUnlocked || isLocked,
                })}
              >
                {children}
              </CardContent>

              {showSaveButton && isUnlocked && !isLocked && (
                <CardFooter className="flex flex-col items-end gap-2">
                  <Button
                    onClick={handleSaveAndContinue}
                    className="bg-[#265875] hover:bg-[#1e4a68]"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <span>Saving...</span>
                    ) : (
                      <>
                        Save & Continue{" "}
                        <ChevronRight className="ml-1 w-4 h-4" />
                      </>
                    )}
                  </Button>
                </CardFooter>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </TooltipProvider>
  );
}
