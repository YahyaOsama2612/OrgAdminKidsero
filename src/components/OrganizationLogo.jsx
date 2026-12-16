import { useState } from "react";

export default function OrganizationLogo({
  src,
  alt = "Organization",
  fallbackSrc = "/logo.svg",
  className,
}) {
  const requestedSrc = src || fallbackSrc;
  const [failedSrc, setFailedSrc] = useState(null);
  const currentSrc = failedSrc === requestedSrc ? fallbackSrc : requestedSrc;

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={className}
      onError={() => {
        if (currentSrc !== fallbackSrc) setFailedSrc(currentSrc);
      }}
    />
  );
}
