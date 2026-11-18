import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

function Loading({
  className,
  message = "Loading",
}: {
  className?: string;
  message?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-[200px] w-full items-center justify-center",
        className
      )}
    >
      <div className="flex flex-col items-center gap-3">
        <Loader2
          size={32}
          strokeWidth={2}
          className="animate-spin text-[#0077E6]"
        />
        <p className="text-sm font-medium text-[#0077E6]">
          {message}
        </p>
      </div>
    </div>
  );
}

export default Loading;