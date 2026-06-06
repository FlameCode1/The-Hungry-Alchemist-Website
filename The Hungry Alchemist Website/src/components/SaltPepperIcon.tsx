import { cn } from "@/lib/utils";

type SaltPepperIconProps = {
  className?: string;
  "aria-hidden"?: boolean;
};

/** Line-art salt & pepper shakers — uses currentColor, no background */
export function SaltPepperIcon({ className, "aria-hidden": ariaHidden = true }: SaltPepperIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 96 108"
      fill="none"
      overflow="visible"
      aria-hidden={ariaHidden}
      className={cn("aspect-[96/108] shrink-0", className)}
    >
      {/* Back shaker (left) */}
      <path
        d="M20 40 L14 74 L32 78 L38 44 Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M17 46 L33 50"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <path
        d="M16 40 L36 43"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M16 40 Q26 18 36 40"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="22" cy="26" r="1.75" fill="currentColor" />
      <circle cx="26" cy="24" r="1.75" fill="currentColor" />
      <circle cx="30" cy="26" r="1.75" fill="currentColor" />

      {/* Front shaker (right) */}
      <path
        d="M44 34 L38 70 L58 74 L64 38 Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M41 40 L59 44"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <path
        d="M40 34 L62 37"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M40 34 Q51 10 62 34"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="46" cy="20" r="1.75" fill="currentColor" />
      <circle cx="50.5" cy="18" r="1.75" fill="currentColor" />
      <circle cx="55" cy="19" r="1.75" fill="currentColor" />
      <circle cx="59.5" cy="21" r="1.75" fill="currentColor" />
    </svg>
  );
}
