"use client";

export default function Photo({ src, alt, className = "listing-photo", width = 480, height = 300, eager = false }) {
  if (!src) return null;
  return (
    <img
      className={className}
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={(event) => {
        event.currentTarget.hidden = true;
      }}
    />
  );
}
