import Link from "next/link";
import type { ComponentProps } from "react";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-7 text-[0.9375rem] font-medium transition-[background-color,color,border-color,transform] duration-300 ease-soft active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60";

const styles = {
  brand: "bg-brand-700 text-white hover:bg-brand-900",
  light: "bg-white text-brand-800 hover:bg-brand-100",
  outline: "border border-brand-700/35 text-brand-700 hover:border-brand-700 hover:bg-brand-700 hover:text-white",
  glass: "border border-white/45 text-white hover:border-white hover:bg-white hover:text-brand-800",
};

export type ButtonStyle = keyof typeof styles;
export const buttonClass = (style: ButtonStyle = "brand", extra = "") => `${base} ${styles[style]} ${extra}`;

export function ButtonLink({ look, className, ...props }: ComponentProps<typeof Link> & { look?: ButtonStyle }) {
  return <Link {...props} className={buttonClass(look, className)} />;
}

export function Button({ look, className, type = "button", ...props }: ComponentProps<"button"> & { look?: ButtonStyle }) {
  return <button {...props} type={type} className={buttonClass(look, className)} />;
}
