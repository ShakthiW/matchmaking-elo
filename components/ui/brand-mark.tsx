export function BrandMark({
  size = "md",
}: {
  size?: "sm" | "md" | "lg";
}) {
  const dims =
    size === "sm"
      ? { box: "h-8 w-8 rounded-xl", svg: 24 }
      : size === "lg"
        ? { box: "h-12 w-12 rounded-2xl", svg: 36 }
        : { box: "h-10 w-10 rounded-xl", svg: 30 };

  return (
    <span
      className={`inline-flex ${dims.box} items-center justify-center shrink-0 shadow-sm`}
      style={{
        backgroundColor: "#072B24",
        boxShadow:
          "0 6px 16px -6px color-mix(in oklab, var(--court) 55%, transparent)",
      }}
      aria-hidden="true"
    >
      <svg
        width={dims.svg}
        height={dims.svg}
        viewBox="12 12 42 40"
        fill="none"
      >
        {/* Upper sweeping Volt-Lime victory spark ribbon */}
        <path
          d="M19.5 36.2 L24.6 25.0 C26.4 21.3 29.2 19.6 33.4 19.6 H44.8 C46.4 19.6 47.9 18.8 50.8 16.9 L46.6 24.4 C45.4 26.2 43.9 26.8 41.4 26.8 H31.2 C28.5 26.8 26.8 28.0 25.4 30.3 L19.5 36.2 Z"
          fill="#CCFF00"
        />
        {/* Lower Pro Arena Teal F speed-ribbon */}
        <path
          d="M15.8 47.0 L23.4 34.4 C25.2 31.4 27.6 30.1 31.2 30.1 H43.6 L39.2 37.8 H30.4 C29.0 37.8 28.2 38.4 27.5 39.6 L23.0 47.0 H15.8 Z"
          fill="#00D69B"
        />
        {/* Crisp pure white athletic inner track stripe */}
        <path
          d="M18.6 47.0 L25.0 36.2 C26.3 34.0 28.0 33.0 30.8 33.0 H42.0 L40.6 35.4 H30.6 C28.9 35.4 27.8 36.1 26.8 37.8 L21.3 47.0 H18.6 Z"
          fill="#FFFFFF"
        />
      </svg>
    </span>
  );
}
