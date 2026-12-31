import { AbilityId } from '../game/characters';

export function FrendRunLogo() {
  return (
    <svg
      viewBox="0 0 340 112"
      className="h-auto w-[min(320px,78vw)] drop-shadow-[0_6px_0_rgba(15,23,42,0.75)]"
      role="img"
      aria-label="Fun Run"
    >
      {/* Dynamic transit wing chevron emblem */}
      <path d="M12 24 L46 24 L36 52 L2 52 Z" fill="#f59e0b" stroke="#0f172a" strokeWidth="4" strokeLinejoin="round" />
      <path d="M18 58 L40 58 L32 82 L10 82 Z" fill="#a855f7" stroke="#0f172a" strokeWidth="4" strokeLinejoin="round" />
      <text
        x="52"
        y="62"
        fontFamily="Bricolage Grotesque, Outfit, sans-serif"
        fontWeight="800"
        fontSize="64"
        letterSpacing="-1"
        fill="#fefce8"
        stroke="#0f172a"
        strokeWidth="10"
        paintOrder="stroke fill"
      >
        FUN
      </text>
      <text
        x="148"
        y="99"
        fontFamily="Bricolage Grotesque, Outfit, sans-serif"
        fontWeight="800"
        fontSize="52"
        letterSpacing="2.5"
        fill="#fbbf24"
        stroke="#0f172a"
        strokeWidth="9"
        paintOrder="stroke fill"
      >
        RUN
      </text>
      {/* Purple speed stripe underline under FUN */}
      <path d="M52 72 L140 72 L132 84 L46 84 Z" fill="#9333ea" stroke="#0f172a" strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}

export function GoldCoinIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#f59e0b" stroke="#0f172a" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="7" fill="#facc15" />
      <path d="M12 6.8l1.4 3.4 3.6.3-2.7 2.4.8 3.5-3.1-1.8-3.1 1.8.8-3.5-2.7-2.4 3.6-.3z" fill="#b45309" />
      <path d="M8 7.8a6 6 0 0 1 6.5-1.2" stroke="#fef9c3" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function PurpleCoinIcon({
  filled = true,
  className = 'w-7 h-7',
}: {
  filled?: boolean;
  className?: string;
}) {
  if (!filled) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <polygon
          points="12,2 20,7 20,17 12,22 4,17 4,7"
          fill="rgba(15, 23, 42, 0.58)"
          stroke="rgba(216, 180, 254, 0.5)"
          strokeWidth="2"
          strokeDasharray="3 2"
        />
        <polygon points="12,7 16,12 12,17 8,12" fill="rgba(147, 51, 234, 0.18)" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <polygon
        points="12,2 20,7 20,17 12,22 4,17 4,7"
        fill="#7e22ce"
        stroke="#0f172a"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <polygon points="12,4.5 17.8,8.2 17.8,15.8 12,19.5 6.2,15.8 6.2,8.2" fill="#a855f7" />
      <polygon points="12,7 16,12 12,17 8,12" fill="#f3e8ff" />
      <polygon points="12,7 14,12 12,12" fill="#ffffff" opacity="0.7" />
    </svg>
  );
}

export function AbilityIcon({
  abilityId,
  className = 'w-5 h-5',
}: {
  abilityId: AbilityId;
  className?: string;
}) {
  if (abilityId === 'fly') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 12c4-5 10-7 19-6-2 5-6 9-12 10" />
        <path d="M6 16c3-1 6-2 10-5" />
        <path d="M4 20l4-4" />
      </svg>
    );
  }
  if (abilityId === 'magnet_jump') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 4v8a6 6 0 0 0 12 0V4" />
        <path d="M4 4h4M16 4h4" />
        <path d="M6 9h2M16 9h2" />
      </svg>
    );
  }
  if (abilityId === 'dash') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z" />
      </svg>
    );
  }
  if (abilityId === 'invisible') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
        <circle cx="12" cy="12" r="3" />
        <path d="M4 4l16 16" />
      </svg>
    );
  }
  if (abilityId === 'tornado') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 6h16" />
        <path d="M6 10h12" />
        <path d="M8 14h8" />
        <path d="M10 18h4" />
        <path d="M12 21v-1" />
      </svg>
    );
  }
  if (abilityId === 'rocket_boots') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3c3 2.5 4.5 6 4.5 10l-4.5 3-4.5-3C7.5 9 9 5.5 12 3z" />
        <path d="M9 16l-2 4M15 16l2 4M12 16v5" />
      </svg>
    );
  }
  if (abilityId === 'coin_storm') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="9" cy="10" r="4" />
        <circle cx="16" cy="14" r="4" />
        <path d="M17 4l2 2M5 17l2 2" />
      </svg>
    );
  }
  if (abilityId === 'thunder') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M13 2L4 13h6l-1 9 11-12h-7l0-8z" />
      </svg>
    );
  }
  if (abilityId === 'galaxy_nova') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6L12 2z" />
      </svg>
    );
  }
  if (abilityId === 'tidal_wave') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0" />
        <path d="M2 17c2-3 4-3 6 0s4 3 6 0 4-3 6 0" />
        <path d="M12 3l3 4a3 3 0 1 1-6 0l3-4z" />
      </svg>
    );
  }
  if (abilityId === 'money_4x') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M14.5 9.2c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1 2.2-2.5 2.2c-1.2 0-2.2-.6-2.7-1.6" />
        <path d="M12 6v12" />
      </svg>
    );
  }
  if (abilityId === 'fire_storm') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2c2 3.5 6 5.5 6 10.5a6 6 0 1 1-12 0c0-2.4 1.3-4.6 3-6-.2 2.2 1.1 3.1 1.8 3.3C10.5 7 11.1 4.2 12 2z" />
        <path d="M12 19a2.5 2.5 0 0 0 2.5-2.5c0-1.6-1.2-2.5-2.5-4-1.3 1.5-2.5 2.4-2.5 4A2.5 2.5 0 0 0 12 19z" />
      </svg>
    );
  }
  if (abilityId === 'high_jump') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5" />
        <path d="M6 11l6-6 6 6" />
        <path d="M7 20h10" />
      </svg>
    );
  }
  if (abilityId === 'fart_man') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
        <path d="M7 15h4" />
      </svg>
    );
  }
  if (abilityId === 'pappu_og') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polygon points="12 21 4 7 20 7 12 21" />
        <circle cx="12" cy="11" r="2.8" />
        <path d="M12 3v4" />
      </svg>
    );
  }
  if (abilityId === 'slow_time') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
    </svg>
  );
}

export function LockIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export function FireIcon({
  filled = true,
  className = 'w-6 h-6',
}: {
  filled?: boolean;
  className?: string;
}) {
  if (!filled) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          d="M12 2.5c2 3.2 5.8 5.2 5.8 10A5.8 5.8 0 0 1 6.2 12.5c0-2.7 1.6-4.7 2.8-6.2-.1 1.6.7 2.4 1.6 2.5-.2-2.6.5-4.8 1.4-6.3z"
          fill="rgba(15, 23, 42, 0.58)"
          stroke="rgba(251, 146, 60, 0.55)"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 2.5c2 3.2 5.8 5.2 5.8 10A5.8 5.8 0 0 1 6.2 12.5c0-2.7 1.6-4.7 2.8-6.2-.1 1.6.7 2.4 1.6 2.5-.2-2.6.5-4.8 1.4-6.3z"
        fill="#f97316"
        stroke="#0f172a"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M12 10.5c1.1 1.4 2.4 2.6 2.4 4.5a2.4 2.4 0 0 1-4.8 0c0-1.6 1.1-2.9 2.4-4.5z"
        fill="#fef08a"
      />
    </svg>
  );
}

export function WaterDropIcon({
  filled = true,
  className = 'w-6 h-6',
}: {
  filled?: boolean;
  className?: string;
}) {
  if (!filled) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          d="M12 2.8c3.6 4.8 6.5 8.1 6.5 11.7a6.5 6.5 0 0 1-13 0c0-3.6 2.9-6.9 6.5-11.7z"
          fill="rgba(15, 23, 42, 0.58)"
          stroke="rgba(56, 189, 248, 0.55)"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 2.8c3.6 4.8 6.5 8.1 6.5 11.7a6.5 6.5 0 0 1-13 0c0-3.6 2.9-6.9 6.5-11.7z"
        fill="#0ea5e9"
        stroke="#0f172a"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M10.2 12.2a2.6 2.6 0 0 0-.6 2.8"
        stroke="#e0f2fe"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
