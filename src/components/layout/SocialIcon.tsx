/** Simple platform marks. Lucide no longer ships brand icons. */
const paths: Record<string, React.ReactNode> = {
  facebook: <path d="M14 8.5h2.5V5H14c-2.5 0-4 1.6-4 4v2H7.5v3.5H10V21h3.5v-6.5h2.6l.6-3.5h-3.2V9.3c0-.5.2-.8.5-.8Z" fill="currentColor" stroke="none" />,
  instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="16.6" cy="7.4" r=".9" fill="currentColor" stroke="none" />
    </>
  ),
  youtube: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="3.5" />
      <path d="m10.5 9.5 4 2.5-4 2.5Z" fill="currentColor" stroke="none" />
    </>
  ),
  linkedin: (
    <>
      <path d="M5.5 10v8.5M9.5 18.5V10m0 4.2c0-2.6 1.4-4.2 3.6-4.2s3.4 1.5 3.4 4v4.5" />
      <circle cx="5.5" cy="6.3" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  x: <path d="m5 5 14 14M19 5 5 19" />,
};

export function SocialIcon({ platform }: { platform: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {paths[platform.toLowerCase()] ?? <circle cx="12" cy="12" r="7" />}
    </svg>
  );
}
