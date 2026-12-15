"use client";
import { useState } from "react";
// Shows a shimmer until the image has loaded.
export default function LazyImg(props) {
  const [ok, setOk] = useState(false);
  return (
    <img
      {...props}
      loading="lazy"
      className={ok ? "" : "skeleton"}
      onLoad={() => setOk(true)}
    />
  );
}
