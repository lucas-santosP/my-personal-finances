export function AeroBackground() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: -1,
        background:
          "linear-gradient(160deg, #cce8fa 0%, #ddf0ff 25%, #eef6ff 55%, #f4f9ff 100%)",
        overflow: "hidden",
      }}
    >
      {/* Soft radial blobs for depth */}
      <div
        style={{
          position: "absolute",
          top: "-15%",
          left: "-10%",
          width: "55%",
          height: "55%",
          borderRadius: "50%",
          background:
            "radial-gradient(ellipse, rgba(125, 211, 252, 0.28) 0%, transparent 70%)",
          filter: "blur(40px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "-10%",
          right: "-8%",
          width: "50%",
          height: "50%",
          borderRadius: "50%",
          background:
            "radial-gradient(ellipse, rgba(186, 230, 253, 0.22) 0%, transparent 70%)",
          filter: "blur(50px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "40%",
          right: "15%",
          width: "30%",
          height: "30%",
          borderRadius: "50%",
          background:
            "radial-gradient(ellipse, rgba(204, 251, 241, 0.18) 0%, transparent 70%)",
          filter: "blur(35px)",
        }}
      />

      {/* Abstract geometric line pattern — Vista-corporate style */}
      <svg
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0.055,
        }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Diamond grid */}
          <pattern
            id="diamond-grid"
            x="0"
            y="0"
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M32 0 L64 32 L32 64 L0 32 Z"
              fill="none"
              stroke="#0ea5e9"
              strokeWidth="0.75"
            />
          </pattern>
          {/* Fine diagonal lines overlay */}
          <pattern
            id="diag-lines"
            x="0"
            y="0"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="24"
              stroke="#0369a1"
              strokeWidth="0.4"
            />
          </pattern>
        </defs>
        {/* Diamond grid layer */}
        <rect width="100%" height="100%" fill="url(#diamond-grid)" />
        {/* Diagonal lines layer at lower opacity */}
        <rect
          width="100%"
          height="100%"
          fill="url(#diag-lines)"
          opacity="0.4"
        />
      </svg>

      {/* Top-right accent arc — subtle decorative element */}
      <svg
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: "420px",
          height: "420px",
          opacity: 0.07,
          pointerEvents: "none",
        }}
        viewBox="0 0 420 420"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="420" cy="0" r="200" fill="none" stroke="#0ea5e9" strokeWidth="1" />
        <circle cx="420" cy="0" r="280" fill="none" stroke="#0ea5e9" strokeWidth="0.75" />
        <circle cx="420" cy="0" r="360" fill="none" stroke="#0284c7" strokeWidth="0.5" />
      </svg>

      {/* Bottom-left accent arc */}
      <svg
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: "340px",
          height: "340px",
          opacity: 0.06,
          pointerEvents: "none",
        }}
        viewBox="0 0 340 340"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="0" cy="340" r="160" fill="none" stroke="#0ea5e9" strokeWidth="0.75" />
        <circle cx="0" cy="340" r="240" fill="none" stroke="#0284c7" strokeWidth="0.5" />
      </svg>
    </div>
  );
}
