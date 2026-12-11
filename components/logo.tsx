import { cn } from "@/lib/utils";

export function KbuLogoMark({
  size = 32,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <rect width="36" height="36" rx="8" fill="#F26522" />
      <path
        d="M12.5 12V10.5C12.5 7.73858 14.9624 5.5 18 5.5C21.0376 5.5 23.5 7.73858 23.5 10.5V12"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <rect
        x="7"
        y="11.5"
        width="22"
        height="19"
        rx="4"
        fill="#FFFFFF"
      />
      <path
        d="M14 15.75V26.25M14.6 21.1L21.5 15.75M17.2 19.3L22 26.25"
        stroke="#F26522"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function KbuLogo({
  size = 32,
  className,
  showTagline = false,
}: {
  size?: number;
  className?: string;
  showTagline?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <KbuLogoMark size={size} />
      <span className="flex flex-col leading-none">
        <span className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
          <span className="text-primary">KBU</span> Market
        </span>
        {showTagline && (
          <span className="mt-0.5 text-xs font-medium leading-normal text-muted-foreground">
            Campus Marketplace
          </span>
        )}
      </span>
    </span>
  );
}
