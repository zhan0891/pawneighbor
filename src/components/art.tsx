// Original illustrated portraits and pet artwork. Two persona photos (Maya, Alex) are stock images
// supplied by the student; everyone else is an illustration, so every
// face is clearly fictional demo content.
import type { AvatarStyle, PetKind } from "../lib/types";
import { tr } from "../lib/i18n";

export function Avatar({ style, size = 56, label, className = "" }: { style: AvatarStyle; size?: number; label?: string; className?: string }) {
  const { skin, hair, hairStyle, bg, shirt, photo } = style;
  if (photo)
    return (
      <img
        src={`${import.meta.env.BASE_URL}${photo}`}
        width={size}
        height={size}
        alt={label ?? ""}
        aria-hidden={label ? undefined : true}
        className={`shrink-0 rounded-full object-cover ${className}`}
        style={{ width: size, height: size }}
      />
    );
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`shrink-0 rounded-full ${className}`}
    >
      <circle cx="40" cy="40" r="40" fill={bg} />
      {hairStyle === "long" && <path d="M20 40c0-16 8-25 20-25s20 9 20 25v24H20Z" fill={hair} />}
      <path d="M14 80c2-15 12-22 26-22s24 7 26 22Z" fill={shirt} />
      <rect x="34" y="48" width="12" height="12" rx="5" fill={skin} />
      <ellipse cx="40" cy="38" rx="14" ry="16" fill={skin} />
      {hairStyle === "short" && <path d="M25.5 36c-1-12 6-18 14.5-18s16 5 14.5 18c-2-6-6-9-14.5-9.5S27.5 30 25.5 36Z" fill={hair} />}
      {hairStyle === "long" && <path d="M26 34c1-10 7-15 14-15s13 5 14 15c-5-2-10-6-14-10-4 4-9 8-14 10Z" fill={hair} />}
      {hairStyle === "bun" && (
        <>
          <circle cx="40" cy="16" r="7" fill={hair} />
          <path d="M26 35c0-11 6-16 14-16s14 5 14 16c-3-6-8-8.5-14-8.5S29 29 26 35Z" fill={hair} />
        </>
      )}
      {hairStyle === "curly" && (
        <g fill={hair}>
          {[[28, 27], [34, 22], [41, 20], [48, 23], [53, 29], [25, 33], [55, 35]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="6" />
          ))}
        </g>
      )}
      {hairStyle === "buzz" && <path d="M26.5 34c0-10 6-15 13.5-15s13.5 5 13.5 15c-3-4-8-6-13.5-6s-10.5 2-13.5 6Z" fill={hair} opacity="0.9" />}
      <circle cx="34.5" cy="40" r="1.7" fill="#1F2937" />
      <circle cx="45.5" cy="40" r="1.7" fill="#1F2937" />
      <path d="M35.5 46.5c2.8 2.4 6.2 2.4 9 0" stroke="#1F2937" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function PetAvatar({ kind, size = 44, className = "" }: { kind: PetKind; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={`shrink-0 rounded-full ${className}`}>
      <circle cx="32" cy="32" r="32" fill={kind === "cat" ? "#E0E7FF" : "#FEF3C7"} />
      {kind === "cat" ? <CatFace /> : <DogFace />}
    </svg>
  );
}

function CatFace() {
  return (
    <g>
      <path d="M16 24 19 10l10 8Z M48 24 45 10l-10 8Z" fill="#8A94A6" />
      <ellipse cx="32" cy="36" rx="18" ry="16" fill="#9AA4B5" />
      <path d="M19 12.5 22 21l4-2Z M45 12.5 42 21l-4-2Z" fill="#F5C2C7" />
      <circle cx="25" cy="34" r="3.6" fill="#F59E0B" />
      <circle cx="39" cy="34" r="3.6" fill="#F59E0B" />
      <ellipse cx="25" cy="34" rx="1.2" ry="3" fill="#131717" />
      <ellipse cx="39" cy="34" rx="1.2" ry="3" fill="#131717" />
      <path d="M30 40h4l-2 2.5Z" fill="#E28E9B" />
      <path d="M32 42.5c-1 2-3 2.5-4.5 1.5M32 42.5c1 2 3 2.5 4.5 1.5" stroke="#4B5563" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </g>
  );
}

function DogFace() {
  return (
    <g>
      <ellipse cx="32" cy="35" rx="17" ry="16" fill="#F3E3C8" />
      <path d="M15 22c-4 6-3 16 2 20 3-6 4-14 2-21Z M49 22c4 6 3 16-2 20-3-6-4-14-2-21Z" fill="#B7834F" />
      <ellipse cx="32" cy="24" rx="9" ry="6" fill="#D9B88A" />
      <circle cx="25.5" cy="33" r="2.6" fill="#131717" />
      <circle cx="38.5" cy="33" r="2.6" fill="#131717" />
      <ellipse cx="32" cy="41" rx="4.5" ry="3.2" fill="#131717" />
      <path d="M32 44v2.5c-1.5 2.5-4.5 2.5-6 1M32 46.5c1.5 2.5 4.5 2.5 6 1" stroke="#4B5563" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <path d="M29 48.5h6l-1 4h-4Z" fill="#E28E9B" />
    </g>
  );
}

/** Illustrated "sample photo" used in care updates. */
export function CarePhoto({ variant, className = "" }: { variant: "milo-coco" | "coco-walk"; className?: string }) {
  if (variant === "coco-walk") {
    return (
      <svg viewBox="0 0 360 220" role="img" aria-label={tr("Illustration: Coco on a leash in a park", "插画：Coco 系着牵引绳在公园里")} className={`w-full ${className}`}>
        <rect width="360" height="220" fill="#DFF3EC" />
        <circle cx="300" cy="46" r="24" fill="#FCD34D" />
        <path d="M0 150c60-20 120-24 180-14s120 8 180-6v90H0Z" fill="#86C9A5" />
        <path d="M0 175c80-14 160-10 240 0s90 6 120 0v45H0Z" fill="#5FB386" />
        <g fill="#2F7D5B">
          <circle cx="50" cy="110" r="26" />
          <rect x="46" y="120" width="8" height="40" fill="#7A5230" />
          <circle cx="92" cy="120" r="20" />
          <rect x="89" y="128" width="6" height="30" fill="#7A5230" />
        </g>
        <path d="M226 64c-10 30-20 60-34 90" stroke="#0F766E" strokeWidth="3" fill="none" />
        <g transform="translate(160 132)">
          <ellipse cx="30" cy="22" rx="34" ry="18" fill="#F3E3C8" />
          <circle cx="62" cy="6" r="16" fill="#F3E3C8" />
          <path d="M52 -6c-6 2-8 14-4 20 4-4 6-12 4-20Z" fill="#B7834F" />
          <circle cx="68" cy="4" r="2.4" fill="#131717" />
          <ellipse cx="77" cy="10" rx="3" ry="2.4" fill="#131717" />
          <rect x="4" y="34" width="8" height="14" rx="3" fill="#E8D3B0" />
          <rect x="44" y="34" width="8" height="14" rx="3" fill="#E8D3B0" />
          <path d="M-4 12c-8-6-10-14-6-18" stroke="#E8D3B0" strokeWidth="6" strokeLinecap="round" fill="none" />
          <rect x="48" y="16" width="16" height="5" rx="2" fill="#0F766E" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 360 220" role="img" aria-label={tr("Illustration: Milo the cat eating and Coco the dog resting at home", "插画：猫咪 Milo 在吃饭，狗狗 Coco 在家休息")} className={`w-full ${className}`}>
      <rect width="360" height="220" fill="#FBF3E6" />
      <rect x="0" y="150" width="360" height="70" fill="#E9D8BE" />
      <rect x="24" y="26" width="110" height="80" rx="6" fill="#CDE9F5" stroke="#FFFFFF" strokeWidth="6" />
      <path d="M79 26v80M24 66h110" stroke="#FFFFFF" strokeWidth="4" />
      <rect x="250" y="40" width="80" height="110" rx="6" fill="#C9B79C" />
      <rect x="258" y="48" width="64" height="94" rx="4" fill="#B8A586" />
      <circle cx="312" cy="98" r="3" fill="#7A6A52" />
      {/* bowl + Milo */}
      <ellipse cx="96" cy="176" rx="26" ry="8" fill="#0F766E" />
      <ellipse cx="96" cy="172" rx="22" ry="5" fill="#B45309" />
      <g transform="translate(40 120)">
        <ellipse cx="34" cy="40" rx="30" ry="20" fill="#9AA4B5" />
        <circle cx="66" cy="44" r="15" fill="#9AA4B5" />
        <path d="M56 33 58 20l8 9Z M74 33 76 20l-9 9Z" fill="#8A94A6" />
        <path d="M70 52c2 2 5 2 7 0" stroke="#4B5563" strokeWidth="1.6" fill="none" />
        <path d="M4 40C-10 30-6 14 6 16" stroke="#9AA4B5" strokeWidth="8" strokeLinecap="round" fill="none" />
      </g>
      {/* Coco on a bed */}
      <ellipse cx="248" cy="184" rx="58" ry="16" fill="#CCFBF1" />
      <ellipse cx="248" cy="178" rx="50" ry="12" fill="#99E6D6" />
      <g transform="translate(210 140)">
        <ellipse cx="36" cy="34" rx="34" ry="14" fill="#F3E3C8" />
        <circle cx="64" cy="24" r="15" fill="#F3E3C8" />
        <path d="M54 14c-6 2-8 14-4 20 4-4 6-12 4-20Z" fill="#B7834F" />
        <path d="M65 24c2 1.5 4 1.5 6 0" stroke="#131717" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <ellipse cx="78" cy="28" rx="3" ry="2.4" fill="#131717" />
      </g>
      <text x="300" y="30" fontSize="14" fill="#B45309" fontFamily="sans-serif">z z</text>
    </svg>
  );
}

/** Persona photo for Maya Chen (cropped to face + cat). */
export function MayaPhoto({ className = "", alt }: { className?: string; alt?: string }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}people/maya.jpg`}
      alt={alt ?? ""}
      aria-hidden={alt ? undefined : true}
      className={`shrink-0 rounded-full object-cover ${className}`}
    />
  );
}
