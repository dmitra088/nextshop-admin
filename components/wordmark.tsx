import ZoneLink from "@dmitra088/nextshop-web-kit/ui/zone-link";

/** "NextShop" in the brand's 19px bold, tagged ADMIN in the mono label style. A link when given an href. */
export default function Wordmark({ href, className = "" }: { href?: string; className?: string }) {
  const content = (
    <>
      <span className="text-[19px] font-bold tracking-[-0.02em]">NextShop</span>
      <span className="label-mono border-line-3 rounded-full border px-2 py-[5px]">Admin</span>
    </>
  );
  const classes = `flex flex-none items-center gap-2.5 ${className}`;

  return href ? (
    <ZoneLink href={href} className={classes}>
      {content}
    </ZoneLink>
  ) : (
    <span className={classes}>{content}</span>
  );
}
