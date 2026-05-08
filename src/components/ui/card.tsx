import type { PropsWithChildren } from "react";

interface CardProps extends PropsWithChildren {
  className?: string;
}

function joinClasses(...classes: Array<string | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function Card({ children, className }: CardProps) {
  return (
    <div
      className={joinClasses(
        "rounded-3xl border border-slate-200/80 bg-white/90 shadow-[0_24px_80px_-32px_rgba(15,23,42,0.35)] backdrop-blur",
        className,
      )}
    >
      {children}
    </div>
  );
}
