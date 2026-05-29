import { cn } from "@/lib/utils";

interface DialogBoxProps {
  content: string;
  showCursor: boolean;
  canContinue: boolean;
  visible: boolean;
}

export function DialogBox({
  content,
  showCursor,
  canContinue,
  visible,
}: DialogBoxProps) {
  return (
    <div
      className={cn(
        "w-full max-w-[720px] transition-all duration-[1200ms] ease-out",
        visible
          ? "opacity-100 translate-y-0 scale-100"
          : "opacity-0 translate-y-[18px] scale-[0.98]"
      )}
      aria-live="polite"
    >
      <div className="relative bg-dialog-bg border-4 border-dialog-border rounded-[28px] px-6 pt-[1.35rem] pb-[1.15rem] shadow-[0_10px_0_rgba(139,111,71,0.25),0_18px_40px_rgba(0,0,0,0.35)]">
        <div
          className="absolute inset-x-3 top-2 h-2.5 rounded-full bg-white/55 pointer-events-none"
          aria-hidden
        />
        <div
          className="absolute left-1/2 -bottom-3.5 w-7 h-7 bg-dialog-bg border-r-4 border-b-4 border-dialog-border -translate-x-1/2 rotate-45 rounded-br-md"
          aria-hidden
        />
        <p className="relative z-10 text-dialog-text text-[clamp(1.15rem,2.8vw,1.55rem)] leading-[1.55] font-bold tracking-wide text-center min-h-[1.55em]">
          <span>{content}</span>
          {showCursor && (
            <span
              className="inline-block w-0.5 h-[0.9em] ml-0.5 bg-dialog-text opacity-60 align-text-bottom animate-cursor-blink"
              aria-hidden
            />
          )}
          <span
            className={cn(
              "inline-block w-2.5 h-2.5 ml-1.5 bg-accent rounded-full align-middle animate-blink",
              canContinue ? "opacity-100" : "opacity-0"
            )}
            aria-hidden
          />
        </p>
      </div>
    </div>
  );
}
