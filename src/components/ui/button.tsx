import { type ButtonHTMLAttributes } from "react";
import { cn } from "@/src/lib/utils";
export function Button({ className, variant = "default", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "default" | "outline" | "danger" }) {
  return <button className={cn("inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50", variant === "default" && "bg-slate-900 text-white hover:bg-slate-700", variant === "outline" && "border bg-white hover:bg-slate-100", variant === "danger" && "bg-red-600 text-white hover:bg-red-700", className)} {...props} />;
}
