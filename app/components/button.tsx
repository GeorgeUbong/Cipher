import Link from "next/link";
import type { ComponentProps } from "react";
import { pixel } from "../context/fonts";

type LinkButtonProps = Omit<ComponentProps<typeof Link>, "className"> & {
  className?: string;
};
type NativeButtonProps = Omit<ComponentProps<"button">, "className"> & {
  className?: string;
  href?: undefined;
};
export type ButtonProps = LinkButtonProps | NativeButtonProps;

const styles = [
  pixel.className,
  "group relative inline-block rounded-md border-2 px-9 py-5 text-xs tracking-[0.2em] text-white transition",
  "border-cipher-primary-edge bg-cipher-primary",
  "shadow-[0_6px_0_var(--cipher-primary-edge)] hover:bg-cipher-primary-hover",
  "active:translate-y-[4px] active:shadow-[0_2px_0_var(--cipher-primary-edge)]",
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white",
].join(" ");

/** Pixel-style primary button. Renders a Next <Link> when `href` is given, otherwise a <button>. */
export function Button(props: ButtonProps) {
  const { className = "", children, ...rest } = props;
  const classes = `${styles} ${className}`.trim();

  const content = (
    <>
      {/* pixel highlight on the top-left edge */}
      <span
        aria-hidden
        className="absolute left-2 top-1 h-[3px] w-6 rounded-sm bg-white/60"
      />
      {children}
    </>
  );

  if (rest.href !== undefined) {
    return (
      <Link {...(rest as Omit<LinkButtonProps, "className">)} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      {...(rest as Omit<NativeButtonProps, "className">)}
      className={classes}
    >
      {content}
    </button>
  );
}