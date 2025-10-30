import React from "react";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
// import { cn } from "@/lib/utils"; // Commented out as unused

export default function ProjectTemplateWrapper({
  leftChildren,
  rightChildren,
  isPreviewHidden = false,
  isLeftChildrenHidden = false,
}: {
  leftChildren: React.ReactNode;
  rightChildren: React.ReactNode;
  isPreviewHidden?: boolean;
  isLeftChildrenHidden?: boolean;
}) {
  // If preview is hidden, show only left children in full width
  if (isPreviewHidden) {
    return (
      <div className="h-full w-full bg-gray-50 overflow-hidden">
        <div className="h-full bg-white">
          <div className="h-full flex flex-col">
            <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-hide">
              <div className="w-full px-4 py-6 container mx-auto">
                {leftChildren}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // If left children are hidden, show only right children in full width
  if (isLeftChildrenHidden) {
    return (
      <div className="h-full w-full bg-gray-50 overflow-hidden">
        <div className="h-full bg-[#f1f2f4]">
          <div className="h-full flex flex-col">
            <div className="flex-1 overflow-y-auto overflow-x-hidden">
              <div className="w-full px-4 py-6 h-full">
                <div className="flex flex-col gap-4 h-full">
                  {rightChildren}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default: Show both panels with resizable functionality
  return (
    <div className="h-full w-full bg-gray-50 overflow-hidden">
      <ResizablePanelGroup direction="horizontal" className="h-full bg-white">
        {/* Left Panel */}
        <ResizablePanel defaultSize={60} minSize={30} maxSize={70}>
          <div className="h-full flex flex-col border-r border-gray-200">
            <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-hide">
              <div className="w-full px-4 py-6">{leftChildren}</div>
            </div>
          </div>
        </ResizablePanel>

        {/* Resizable Handle */}
        <ResizableHandle withHandle />

        {/* Right Panel */}
        <ResizablePanel defaultSize={40} minSize={30} maxSize={70}>
          <div className="h-full flex flex-col bg-[#f1f2f4]">
            <div className="flex-1 overflow-y-auto overflow-x-hidden">
              <div className="w-full px-4 py-6 h-full">
                <div className="flex flex-col gap-4 h-full">
                  {rightChildren}
                </div>
              </div>
            </div>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
