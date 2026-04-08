import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface FlipCardProps {
  frontIcon?: ReactNode;
  frontTitle: string;
  backDescription: string;
  className?: string;
}

export function FlipCard({ frontIcon, frontTitle, backDescription, className }: FlipCardProps) {
  return (
    <div className={cn("group w-full h-48 [perspective:1000px]", className)}>
      <div className="relative w-full h-full transition-transform duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
        
        {/* Front */}
        <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] bg-card border border-border rounded-xl p-6 flex flex-col items-center justify-center text-center shadow-sm">
          {frontIcon && <div className="mb-4 text-accent">{frontIcon}</div>}
          <h3 className="font-bold text-lg text-foreground">{frontTitle}</h3>
        </div>

        {/* Back */}
        <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] bg-panel border border-accent/20 rounded-xl p-6 flex items-center justify-center text-center shadow-[0_0_15px_rgba(47,107,255,0.1)]">
          <p className="text-text-primary text-sm leading-relaxed font-medium">
            {backDescription}
          </p>
        </div>
        
      </div>
    </div>
  );
}
