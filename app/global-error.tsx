"use client";

// Last-resort screen when the root layout itself fails. It renders its own
// document, so it can't use the app's stylesheet: styles are inline.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#061116",
          color: "#f0faf6",
          fontFamily: "system-ui, -apple-system, sans-serif",
          textAlign: "center",
          padding: 24,
        }}
      >
        <title>Something went wrong · Fiero</title>
        <div style={{ maxWidth: 420 }}>
          <h1 style={{ fontSize: 24, margin: "0 0 12px" }}>Something went wrong</h1>
          <p style={{ opacity: 0.75, margin: "0 0 20px", lineHeight: 1.5 }}>
            Fiero didn&apos;t load. Check your connection and try again.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              background: "#ccff00",
              color: "#071b12",
              border: 0,
              borderRadius: 12,
              padding: "10px 20px",
              fontWeight: 800,
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
