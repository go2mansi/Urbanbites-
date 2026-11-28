interface BitiMascotProps {
  className?: string;
  mood?: 'happy' | 'excited' | 'curious';
}

export function BitiMascot({ className = 'w-12 h-12', mood = 'happy' }: BitiMascotProps) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Leafy crown */}
      <path
        d="M40 10C34 10 29 14 27 19C32 18 36 19 40 22C44 19 48 18 53 19C51 14 46 10 40 10Z"
        fill="#008842"
      />
      <path
        d="M23 18C27 17 33 19 37 22C31 24 25 23 21 20C21.5 19 22.2 18.4 23 18Z"
        fill="#006C33"
      />
      <path
        d="M57 18C53 17 47 19 43 22C49 24 55 23 59 20C58.5 19 57.8 18.4 57 18Z"
        fill="#006C33"
      />

      {/* Strawberry body */}
      <path
        d="M40 20C23 20 15 31 17 45C19 59 31 71 40 71C49 71 61 59 63 45C65 31 57 20 40 20Z"
        fill="#CB4565"
      />
      <path
        d="M40 20C57 20 65 31 63 45C61 59 49 71 40 71V20Z"
        fill="#AA2C4E"
        fillOpacity="0.22"
      />

      {/* Subtle seeds */}
      <ellipse cx="26" cy="34" rx="1.4" ry="2" fill="#FFD9DE" opacity="0.85" />
      <ellipse cx="54" cy="34" rx="1.4" ry="2" fill="#FFD9DE" opacity="0.85" />
      <ellipse cx="24" cy="48" rx="1.4" ry="2" fill="#FFD9DE" opacity="0.85" />
      <ellipse cx="56" cy="48" rx="1.4" ry="2" fill="#FFD9DE" opacity="0.85" />
      <ellipse cx="33" cy="60" rx="1.3" ry="1.8" fill="#FFD9DE" opacity="0.85" />
      <ellipse cx="47" cy="60" rx="1.3" ry="1.8" fill="#FFD9DE" opacity="0.85" />

      {/* Warm blush cheeks */}
      <circle cx="29" cy="45" r="3.6" fill="#FFCCB8" opacity="0.75" />
      <circle cx="51" cy="45" r="3.6" fill="#FFCCB8" opacity="0.75" />

      {/* Eyes */}
      {mood === 'excited' ? (
        <>
          <path
            d="M30.5 40C31.5 37.8 34.5 37.8 35.5 40"
            stroke="#24181A"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M44.5 40C45.5 37.8 48.5 37.8 49.5 40"
            stroke="#24181A"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="33" cy="39" r="2.6" fill="#24181A" />
          <circle cx="47" cy="39" r="2.6" fill="#24181A" />
          <circle cx="33.8" cy="38.1" r="0.9" fill="#FFFFFF" />
          <circle cx="47.8" cy="38.1" r="0.9" fill="#FFFFFF" />
        </>
      )}

      {/* Smile */}
      {mood === 'curious' ? (
        <circle cx="40" cy="47.5" r="2.5" fill="#24181A" />
      ) : (
        <path
          d="M35.5 45.5C37 48.5 43 48.5 44.5 45.5"
          stroke="#24181A"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
