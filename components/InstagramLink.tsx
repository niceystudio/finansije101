const INSTAGRAM_URL = 'https://www.instagram.com/finansije101_/'

// Link ka Instagram profilu; className određuje izgled (header ili footer).
export default function InstagramLink({ className }: { className: string }) {
  return (
    <a
      href={INSTAGRAM_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label="Finansije101 na Instagramu (otvara se u novoj kartici)"
      title="Instagram"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <path d="M17 7h.01" />
      </svg>
    </a>
  )
}
