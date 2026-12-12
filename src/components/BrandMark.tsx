export function BrandMark() {
  return (
    <div className="inline-flex items-center gap-2.5">
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="7" fill="#0D5C43" />
        <rect x="6.5" y="6.5" width="19" height="19" rx="4" stroke="#F7F6F2" strokeWidth="1.75" />
        <circle cx="16" cy="14" r="3" fill="#F7F6F2" />
        <path
          d="M11 21.5C11.8 19.3 13.7 18.2 16 18.2C18.3 18.2 20.2 19.3 21 21.5"
          stroke="#F7F6F2"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-[17px] font-semibold tracking-[-0.015em] text-[#14171A]">
        Signet
      </span>
    </div>
  )
}
