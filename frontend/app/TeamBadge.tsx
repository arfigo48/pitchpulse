"use client";
import { useState } from "react";
import { getTeamLogo } from "./teamLogos";

export default function TeamBadge({
  name,
  logo,
  size = 18,
}: {
  name: string;
  logo?: string;
  size?: number;
}) {
  const [err, setErr] = useState(false);
  const src = getTeamLogo(name, logo);

  if (src && !err) {
    return (
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        onError={() => setErr(true)}
        style={{
          width: size,
          height: size,
          objectFit: "contain",
          flexShrink: 0,
          display: "inline-block",
          verticalAlign: "middle",
        }}
      />
    );
  }

  const init = name
    .replace(/^(FC|PS|AC|AS|SC|SV|RB)\s+/i, "")
    .slice(0, 2)
    .toUpperCase();

  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: 999,
        background: "#18181b",
        border: "1px solid #27272a",
        color: "#a1a1aa",
        fontSize: Math.max(8, Math.floor(size * 0.45)),
        fontWeight: 600,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        verticalAlign: "middle",
      }}
    >
      {init}
    </span>
  );
}
