"use client";

export default function Photo({ src, alt }) {
  if (!src) return null;
  return (
    <img
      className="listing-photo"
      src={src}
      alt={alt}
      width="480"
      height="300"
      loading="lazy"
      decoding="async"
      onError={(event) => {
        event.currentTarget.hidden = true;
      }}
    />
  );
}
