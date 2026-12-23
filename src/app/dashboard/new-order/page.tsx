"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { servicesApi } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { formatCurrency, calculatePrice, isValidUrl } from "@/lib/utils";
import DashboardPromoBanner from "@/components/DashboardPromoBanner";

interface Service {
  id: number;
  external_id: number;
  name: string;
  category_name: string;
  user_rate: string;
  min_quantity: number;
  max_quantity: number;
  has_refill: boolean;
  has_cancel: boolean;
  avg_completion_time: string | null;
  provider_name?: string;
}

// Platform SVG icons
const PlatformIcon = ({ name, selected }: { name: string; selected?: boolean }) => {
  const icons: Record<string, React.ReactNode> = {
    All: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    ),
    Instagram: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
      </svg>
    ),
    TikTok: (
      <svg className="w-4 h-4 shrink-0" viewBox="0 0 461 512.235" fill="none">
        <g fillRule="nonzero">
          <path fill="#2DCCD3" d="M370.934 98.964c19.378 19.981 43.543 32.158 67.898 37.7v-15.005c-22.884-1.621-46.823-8.822-67.898-22.695zM230.952 0v335.533c0 43.959-31.593 72.234-70.009 72.234-12.743 0-24.844-2.978-35.363-8.483 13.346 17.041 34.421 26.843 57.531 26.843 38.417 0 70.01-28.275 70.01-72.272V18.322h60.886C312.348 12.479 310.99 6.371 309.934 0h-78.982zM181 195.062v-16.627c-7.691-1.281-15.382-1.696-21.753-1.696C72.573 176.739 0 246.296 0 332.555c0 56.626 27.559 105.033 69.444 133.685-29.18-28.953-47.276-69.481-47.276-115.362 0-86.109 72.347-155.628 158.832-155.816z" />
          <path fill="#F1204A" d="M318.87 329.991c0 107.144-81.96 163.921-159.209 163.921-33.44 0-64.505-10.103-90.217-27.672 28.879 28.652 68.616 45.995 112.385 45.995 77.248 0 159.208-56.777 159.208-163.921V173.723c-7.69-5.203-15.08-11.272-22.167-18.36v174.628zm-193.289 69.294c-9.426-11.914-15.043-27.334-15.043-45.43 0-50.782 39.698-77.624 92.629-72.045v-85.052c-7.69-1.282-15.381-1.697-21.79-1.697H181v68.389c-52.931-5.542-92.63 21.263-92.63 72.083 0 29.707 15.193 52.252 37.211 63.752zm313.251-262.621v63.525c-35.174 0-68.464-6.711-97.795-26.466 34.157 34.157 75.59 44.826 119.963 44.826v-78.567a137.713 137.713 0 01-22.168-3.318zm-67.898-37.701c-18.737-19.265-33.026-45.806-38.832-80.641h-18.095c10.329 37.663 31.592 63.94 56.927 80.641z" />
          <path fill={selected ? "#ffffff" : "currentColor"} d="M159.661 493.912c77.248 0 159.209-56.777 159.209-163.921V155.364c7.088 7.087 14.477 13.157 22.168 18.359 29.33 19.755 62.62 26.466 97.794 26.466v-63.525c-24.354-5.542-48.52-17.72-67.898-37.7-25.335-16.702-46.597-42.979-56.928-80.641H253.12v335.533c0 43.996-31.593 72.271-70.009 72.271-23.111 0-44.185-9.801-57.531-26.842-22.017-11.499-37.21-34.044-37.21-63.751 0-50.821 39.698-77.626 92.63-72.084v-68.388c-86.485.189-158.832 69.708-158.832 155.815 0 45.882 18.096 86.409 47.277 115.363 25.711 17.569 56.776 27.672 90.216 27.672z" />
        </g>
      </svg>
    ),
    YouTube: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
    Facebook: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
    Twitter: (
      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill={selected ? "#ffffff" : "currentColor"}>
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
    Threads: (
      <svg className="w-4 h-4 shrink-0" viewBox="0 0 512 512" fill={selected ? "#ffffff" : "currentColor"}>
        <g transform="translate(51, 51) scale(0.8, 0.8)">
          <path d="M 377.433594 237.300781 C 375.226562 236.246094 372.988281 235.226562 370.71875 234.253906 C 366.765625 161.433594 326.976562 119.746094 260.164062 119.320312 C 259.863281 119.316406 259.5625 119.316406 259.257812 119.316406 C 219.296875 119.316406 186.0625 136.375 165.605469 167.414062 L 202.347656 192.621094 C 217.632812 169.433594 241.613281 164.492188 259.277344 164.492188 C 259.480469 164.492188 259.683594 164.492188 259.886719 164.496094 C 281.886719 164.636719 298.484375 171.03125 309.230469 183.503906 C 317.046875 192.585938 322.277344 205.132812 324.867188 220.96875 C 305.363281 217.65625 284.269531 216.636719 261.71875 217.929688 C 198.199219 221.585938 157.363281 258.632812 160.105469 310.113281 C 161.496094 336.222656 174.507812 358.6875 196.734375 373.363281 C 215.527344 385.769531 239.730469 391.835938 264.886719 390.460938 C 298.105469 388.640625 324.167969 375.964844 342.347656 352.789062 C 356.15625 335.1875 364.890625 312.382812 368.746094 283.644531 C 384.578125 293.199219 396.3125 305.769531 402.792969 320.886719 C 413.8125 346.578125 414.453125 388.800781 380.003906 423.222656 C 349.820312 453.375 313.535156 466.421875 258.703125 466.824219 C 197.878906 466.375 151.875 446.867188 121.96875 408.84375 C 93.960938 373.242188 79.488281 321.820312 78.945312 256 C 79.488281 190.179688 93.960938 138.757812 121.96875 103.152344 C 151.875 65.132812 197.878906 45.625 258.703125 45.175781 C 319.96875 45.628906 366.769531 65.230469 397.824219 103.433594 C 413.050781 122.167969 424.53125 145.730469 432.097656 173.199219 L 475.15625 161.710938 C 465.984375 127.898438 451.550781 98.761719 431.90625 74.597656 C 392.097656 25.617188 333.871094 0.519531 258.851562 0 L 258.550781 0 C 183.683594 0.519531 126.113281 25.710938 87.433594 74.878906 C 53.019531 118.628906 35.265625 179.507812 34.667969 255.820312 L 34.667969 256.179688 C 35.265625 332.492188 53.019531 393.371094 87.433594 437.121094 C 126.113281 486.289062 183.683594 511.484375 258.703125 512 C 334.023438 511.484375 392.121094 486.160156 430.566406 437.148438 C 464.445312 399.011719 482.585938 343.121094 486.824219 284.460938 C 500.539062 293.816406 517.824219 302.5 530.628906 305.730469 L 536.261719 247.902344 C 519.742188 244.964844 500.117188 234.902344 486.96875 222.207031 C 486.398438 222.207031 485.847656 221.882812 485.300781 221.558594 C 483.214844 214.109375 480.53125 207.066406 477.253906 200.46875 C 462.460938 171.300781 439.683594 148.867188 410.566406 134.136719 C 413.371094 128.183594 417.464844 122.738281 422.808594 118.074219 C 447.824219 96.28125 482.167969 95.742188 509.714844 111.566406 L 539.902344 63.441406 C 502.109375 40.964844 449.542969 41.402344 412.574219 65.214844 C 403.863281 70.765625 396.042969 77.621094 389.214844 85.660156 C 379.230469 56.640625 364.632812 31.863281 346.535156 12.9375 L 305.398438 51.859375 C 320.84375 68.335938 333.402344 89.988281 341.753906 115.109375 C 339.636719 114.933594 337.53125 114.785156 335.402344 114.660156 C 333.847656 114.574219 332.308594 114.527344 330.773438 114.460938 L 330.773438 114.460938" />
        </g>
      </svg>
    ),
    Discord: (
      <svg className="w-4 h-4 shrink-0" viewBox="0 0 512 388.049" fill="none">
        <path fill={selected ? "#ffffff" : "#5865F2"} fillRule="nonzero" d="M433.713 32.491A424.231 424.231 0 00328.061.005c-4.953 8.873-9.488 18.156-13.492 27.509a393.937 393.937 0 00-58.629-4.408c-19.594 0-39.284 1.489-58.637 4.37-3.952-9.33-8.543-18.581-13.525-27.476-36.435 6.212-72.045 17.196-105.676 32.555-66.867 98.92-84.988 195.368-75.928 290.446a425.967 425.967 0 00129.563 65.03c10.447-14.103 19.806-29.116 27.752-44.74a273.827 273.827 0 01-43.716-20.862c3.665-2.658 7.249-5.396 10.712-8.055 40.496 19.019 84.745 28.94 129.514 28.94 44.77 0 89.019-9.921 129.517-28.943 3.504 2.86 7.088 5.598 10.712 8.055a275.576 275.576 0 01-43.796 20.918 311.49 311.49 0 0027.752 44.705 424.235 424.235 0 00129.65-65.019l-.011.011c10.632-110.26-18.162-205.822-76.11-290.55zM170.948 264.529c-25.249 0-46.11-22.914-46.11-51.104 0-28.189 20.135-51.304 46.029-51.304 25.895 0 46.592 23.115 46.15 51.304-.443 28.19-20.336 51.104-46.069 51.104zm170.102 0c-25.29 0-46.069-22.914-46.069-51.104 0-28.189 20.135-51.304 46.069-51.304s46.472 23.115 46.029 51.304c-.443 28.19-20.296 51.104-46.029 51.104z" />
      </svg>
    ),
    Kick: (
      <svg className="w-4 h-4 shrink-0" viewBox="0 0 512 512" fill="none">
        <path
          d="M37 .036h164.448v113.621h54.71v-56.82h54.731V.036h164.448v170.777h-54.73v56.82h-54.711v56.8h54.71v56.82h54.73V512.03H310.89v-56.82h-54.73v-56.8h-54.711v113.62H37V.036z"
          fill={selected ? "#0f172a" : "#53fc18"}
        />
      </svg>
    ),
    Telegram: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M11.944 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 01.171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
      </svg>
    ),
    Spotify: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
      </svg>
    ),
    WhatsApp: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
      </svg>
    ),
  };
  return <>{icons[name] || (name.includes("Twitter") || name.includes("X") ? icons["Twitter"] : icons["All"])}</>;
};

// Platform config with clean active styles
const platformConfig = [
  { name: "All", color: "bg-primary" },
  { name: "Instagram", color: "bg-linear-to-r from-[#833ab4] via-[#fd1d1d] to-[#fcb045]" },
  { name: "TikTok", color: "bg-slate-900" },
  { name: "YouTube", color: "bg-red-600" },
  { name: "Facebook", color: "bg-blue-600" },
  { name: "Twitter", color: "bg-slate-900" },
  { name: "Threads", color: "bg-slate-900" },
  { name: "Discord", color: "bg-[#5865F2]" },
  { name: "Kick", color: "bg-[#53FC18]" },
  { name: "Telegram", color: "bg-sky-500" },
  { name: "Spotify", color: "bg-emerald-600" },
  { name: "WhatsApp", color: "bg-green-600" },
];

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3d6bff]/50 dark:focus-visible:ring-[#6fa8ff]/50";
const FIELD =
  "w-full rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 transition-colors focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/9 dark:bg-white/3 dark:text-[#eef1f7] dark:placeholder:text-[#5f687c] dark:focus:border-[#6fa8ff] dark:focus:bg-white/5 dark:focus:ring-[#6fa8ff]/15";

// Custom Searchable Dropdown
interface DropdownOption {
  value: string;
  label: string;
  sublabel?: string;
}

function SearchableDropdown({
  options,
  value,
  onChange,
  placeholder,
  disabled,
  searchPlaceholder,
  id,
}: {
  options: DropdownOption[];
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  disabled?: boolean;
  searchPlaceholder?: string;
  id?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected = options.find((o) => o.value === value);

  const filtered = useMemo(() => {
    if (!search.trim()) return options;
    const q = search.toLowerCase();
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.sublabel && o.sublabel.toLowerCase().includes(q))
    );
  }, [options, search]);

  // Close on outside click / Escape
  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        setSearch("");
      }
    }
    if (open) {
      document.addEventListener("mousedown", onOutside);
      document.addEventListener("keydown", onKey);
    }
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative w-full" style={{ zIndex: open ? 50 : "auto" }}>
      {/* Trigger button */}
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          if (open) setSearch("");
          setOpen((p) => !p);
          window.setTimeout(() => searchRef.current?.focus(), 30);
        }}
        className={`flex h-12 w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl border px-4 text-left text-sm transition-colors ${FOCUS} ${
          disabled
            ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-60 dark:border-white/[0.07] dark:bg-white/3 dark:text-[#6b7386]"
            : open
              ? "border-primary bg-white text-slate-900 ring-4 ring-primary/10 dark:border-[#6fa8ff] dark:bg-white/5 dark:text-[#eef1f7] dark:ring-[#6fa8ff]/15"
              : "border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-300 hover:bg-white dark:border-white/9 dark:bg-white/3 dark:text-[#eef1f7] dark:hover:border-white/20 dark:hover:bg-white/5"
        }`}
      >
        <span className={`flex-1 truncate text-left ${!selected ? "font-medium text-slate-400 dark:text-[#6b7386]" : "font-semibold"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <svg
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180 text-primary dark:text-[#8ab4ff]" : "text-slate-400 dark:text-[#6b7386]"
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown panel */}
      {open && !disabled && (
        <div
          role="listbox"
          className="animate-in fade-in zoom-in-95 absolute left-0 right-0 top-[calc(100%+8px)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_64px_-16px_rgba(15,23,42,0.28)] duration-150 dark:border-white/9 dark:bg-[#0d111c] dark:shadow-[0_28px_70px_-20px_rgba(0,0,0,0.8)]"
          style={{ zIndex: 9999 }}
        >
          {/* Search box */}
          <div className="border-b border-slate-100 bg-slate-50/80 p-2.5 dark:border-white/[0.07] dark:bg-white/2">
            <div className="relative">
              <svg
                className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-[#6b7386]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
              </svg>
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={searchPlaceholder || "Search…"}
                aria-label={searchPlaceholder || "Search options"}
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/10 dark:border-white/9 dark:bg-white/4 dark:text-[#eef1f7] dark:placeholder:text-[#5f687c] dark:focus:border-[#6fa8ff]"
              />
            </div>
          </div>

          {/* Options list */}
          <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto dark:divide-white/6">
            {filtered.length === 0 ? (
              <p className="py-8 text-center text-sm font-medium text-slate-400 dark:text-[#6b7386]">No results found</p>
            ) : (
              filtered.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={opt.value === value}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                    setSearch("");
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-white/4 ${
                    opt.value === value ? "bg-blue-50/70 dark:bg-[#3d6bff]/12" : ""
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <span
                      className={`block truncate text-sm leading-snug ${
                        opt.value === value
                          ? "font-bold text-primary dark:text-[#9cc2ff]"
                          : "font-semibold text-slate-900 dark:text-[#eef1f7]"
                      }`}
                    >
                      {opt.label}
                    </span>
                    {opt.sublabel && (
                      <span className="mt-0.5 block text-xs font-medium text-slate-500 dark:text-[#8a94a8]">{opt.sublabel}</span>
                    )}
                  </div>
                  {opt.value === value && (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-white dark:bg-[#3d6bff]">
                      <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function NewOrderPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlatform, setSelectedPlatform] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("");

  // Order form
  const [orderLink, setOrderLink] = useState("");
  const [orderQuantity, setOrderQuantity] = useState("");
  const [orderComments, setOrderComments] = useState("");
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [orderSuccess, setOrderSuccess] = useState("");

  const [providerCheckLoading, setProviderCheckLoading] = useState(false);
  const [providerCheckError, setProviderCheckError] = useState("");
  const [providerCanFulfill, setProviderCanFulfill] = useState(true);

  const { isAuthenticated, token, user, refreshUser } = useAuth();
  const router = useRouter();

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    setLoading(true);
    const result = await servicesApi.getServices({});

    if (result.data) {
      const data = result.data as { services: Service[] };
      setServices(data.services || []);
    }
    setLoading(false);
  };

  // Filter services by platform
  const filteredByPlatform = useMemo(() => {
    if (selectedPlatform === "All") return services;
    const p = selectedPlatform.toLowerCase();
    return services.filter((s) => {
      const cat = s.category_name.toLowerCase();
      const name = s.name.toLowerCase();
      if (p === "twitter" || p === "x" || p.includes("twitter") || p.includes("x")) {
        return (
          cat.includes("twitter") ||
          cat.includes(" x ") ||
          cat.startsWith("x ") ||
          name.includes("twitter") ||
          name.includes(" x ")
        );
      }
      return cat.includes(p) || name.includes(p);
    });
  }, [services, selectedPlatform]);

  // Get unique categories from filtered services
  const categories = useMemo(() => {
    const cats = [...new Set(filteredByPlatform.map((s) => s.category_name))];
    return cats.sort();
  }, [filteredByPlatform]);

  // Filter services by category
  const servicesInCategory = useMemo(() => {
    if (!selectedCategory) return [];
    return filteredByPlatform.filter(
      (s) => s.category_name === selectedCategory,
    );
  }, [filteredByPlatform, selectedCategory]);

  // Get selected service object
  const selectedService = useMemo(() => {
    if (!selectedServiceId) return null;
    return services.find((s) => s.id.toString() === selectedServiceId) || null;
  }, [services, selectedServiceId]);

  // Reset category when platform changes
  useEffect(() => {
    setSelectedCategory("");
    setSelectedServiceId("");
  }, [selectedPlatform]);

  // Reset service when category changes
  useEffect(() => {
    setSelectedServiceId("");
  }, [selectedCategory]);

  // Set default quantity when service changes
  useEffect(() => {
    if (selectedService) {
      setOrderQuantity(selectedService.min_quantity.toString());
      setOrderComments("");
      setOrderError("");
    }
  }, [selectedService]);

  // Debounced API check for mother provider capacity
  useEffect(() => {
    if (!selectedService || !orderQuantity || !token) {
      setProviderCanFulfill(true);
      setProviderCheckError("");
      return;
    }

    const qty = parseInt(orderQuantity);
    if (isNaN(qty) || qty < selectedService.min_quantity) {
      return;
    }

    setProviderCheckLoading(true);
    setProviderCheckError("");

    const timeoutId = setTimeout(async () => {
      const { ordersApi } = await import("@/lib/api");
      const result = await ordersApi.checkProviderBalance(
        { service_id: selectedService.id, quantity: qty },
        token
      );

      setProviderCheckLoading(false);
      if (result.data) {
        const data = result.data as { can_fulfill: boolean; message?: string };
        setProviderCanFulfill(data.can_fulfill);
        if (!data.can_fulfill) {
          setProviderCheckError(
            data.message || "Apologies, an update is in effect. Please refresh the page or choose another service."
          );
        }
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [selectedService, orderQuantity, token]);

  // Check if service requires custom comments
  const requiresComments = selectedService?.name.toLowerCase().includes("custom");

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    if (!selectedService || !token) return;

    setOrderError("");
    setOrderSuccess("");

    if (!isValidUrl(orderLink)) {
      setOrderError("Please enter a valid URL (e.g. https://instagram.com/...)");
      return;
    }

    const quantity = parseInt(orderQuantity);
    if (
      quantity < selectedService.min_quantity ||
      quantity > selectedService.max_quantity
    ) {
      setOrderError(
        `Quantity must be between ${selectedService.min_quantity.toLocaleString()} and ${selectedService.max_quantity.toLocaleString()}`
      );
      return;
    }

    setOrderLoading(true);

    const { ordersApi } = await import("@/lib/api");

    // Validate comments for custom comment services
    if (requiresComments && !orderComments.trim()) {
      setOrderError("Please enter your custom comments");
      setOrderLoading(false);
      return;
    }

    const result = await ordersApi.createOrder(
      {
        service_id: selectedService.id,
        link: orderLink,
        quantity,
        ...(orderComments.trim() && { comments: orderComments.trim() }),
      },
      token,
    );

    if (result.data) {
      setOrderSuccess("Order placed successfully! Redirecting to orders review...");
      setOrderLink("");
      setOrderQuantity(selectedService.min_quantity.toString());
      // Refresh user profile to update sidebar balance
      refreshUser();
      setTimeout(() => {
        router.push("/dashboard/orders?review=1");
      }, 1500);
    } else {
      setOrderError(result.error || "Failed to create order");
    }

    setOrderLoading(false);
  };

  const orderPrice = selectedService
    ? calculatePrice(
        parseFloat(selectedService.user_rate),
        parseInt(orderQuantity) || 0,
      )
    : 0;

  // Build dropdown options
  const categoryOptions: DropdownOption[] = categories.map((cat) => ({
    value: cat,
    label: cat,
  }));

  const serviceOptions: DropdownOption[] = servicesInCategory.map((service) => ({
    value: service.id.toString(),
    label: `${service.name} — ${formatCurrency(service.user_rate)}/1000`,
    sublabel: `ID: ${service.id} · Min: ${service.min_quantity.toLocaleString()} · Max: ${service.max_quantity.toLocaleString()}`,
  }));

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12 text-slate-900 dark:text-[#eef1f7]">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">New order</h1>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-[#8a94a8]">
          Choose a platform, select your service, and launch your campaign instantly.
        </p>
      </div>

      <DashboardPromoBanner />

      {/* Platform Filter Bar */}
      <div className="-mx-1 flex scrollbar-none items-center gap-2 overflow-x-auto px-1 pb-2">
        {platformConfig.map((platform) => {
          const isSelected = selectedPlatform === platform.name;
          const isKick = platform.name === "Kick";
          return (
            <button
              key={platform.name}
              type="button"
              onClick={() => setSelectedPlatform(platform.name)}
              aria-pressed={isSelected}
              className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${FOCUS} ${
                isSelected
                  ? `${platform.color} ${isKick ? "platform-pill-active-dark" : "platform-pill-active-white"} shadow-sm`
                  : "border border-slate-200 bg-white text-slate-600 shadow-xs hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-white/8 dark:bg-[#0d111c] dark:text-[#a6b0c3] dark:hover:border-white/20 dark:hover:bg-white/5 dark:hover:text-white"
              }`}
            >
              <span className="flex h-4 w-4 items-center justify-center">
                <PlatformIcon name={platform.name} selected={isSelected} />
              </span>
              <span>{platform.name}</span>
            </button>
          );
        })}
      </div>

      {/* Main Order Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7 dark:border-white/[0.07] dark:bg-[#0d111c]">
        {/* Important Guidelines Notice */}
        <div className="mb-6 flex items-start gap-3.5 rounded-2xl border border-amber-200/90 bg-amber-50/80 p-4 sm:p-5 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/8">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-[#ffcf6b]/15 dark:text-[#ffcf6b]">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </span>
          <div className="flex-1 text-xs text-amber-950 dark:text-[#ffd98a]">
            <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide sm:text-sm">Order guidelines</h4>
            <ul className="list-disc space-y-1 pl-4 font-medium leading-relaxed text-amber-900/90 dark:text-[#ffe6b3]">
              <li>Keep your profile/target account <strong>public</strong> until the order completes.</li>
              <li>Always double-check your link format before submitting.</li>
              <li>Please allow up to 48 hours for large follower or engagement deliveries.</li>
            </ul>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4 py-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-3 w-32 skeleton rounded" />
                <div className="h-12 w-full skeleton rounded-xl" />
              </div>
            ))}
          </div>
        ) : (
          <form onSubmit={handleOrderSubmit} className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              {/* Category Dropdown */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label htmlFor="new-order-category" className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
                    1. Select category
                  </label>
                  {categories.length > 0 && (
                    <span className="text-[11px] font-medium text-slate-400 dark:text-[#6b7386]">
                      {categories.length} available
                    </span>
                  )}
                </div>
                <SearchableDropdown
                  id="new-order-category"
                  options={categoryOptions}
                  value={selectedCategory}
                  onChange={setSelectedCategory}
                  placeholder="Choose a category"
                  searchPlaceholder="Search categories…"
                />
              </div>

              {/* Service Dropdown */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label htmlFor="new-order-service" className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
                    2. Select service
                  </label>
                  {selectedCategory && servicesInCategory.length > 0 && (
                    <span className="text-[11px] font-medium text-slate-400 dark:text-[#6b7386]">
                      {servicesInCategory.length} in category
                    </span>
                  )}
                </div>
                <SearchableDropdown
                  id="new-order-service"
                  options={serviceOptions}
                  value={selectedServiceId}
                  onChange={setSelectedServiceId}
                  placeholder={selectedCategory ? "Choose a service" : "Select a category first"}
                  disabled={!selectedCategory}
                  searchPlaceholder="Search services by name or ID…"
                />
              </div>
            </div>

            {/* Selected Service Details Plaque */}
            {selectedService && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-white/[0.07] dark:bg-[#121828]/70">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-primary shadow-xs dark:border-white/8 dark:bg-white/4 dark:text-[#8ab4ff]">
                      ID: {selectedService.id}
                    </span>
                    {selectedService.has_refill && (
                      <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]">
                        Guaranteed refill
                      </span>
                    )}
                    {selectedService.has_cancel && (
                      <span className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffd98a]">
                        Cancel allowed
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:border-white/8 dark:bg-white/4 dark:text-[#a6b0c3]">
                    <svg className="h-3.5 w-3.5 shrink-0 text-primary dark:text-[#8ab4ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>
                      Avg time: <strong className="text-slate-900 dark:text-[#eef1f7]">{selectedService.avg_completion_time || "Instant"}</strong>
                    </span>
                  </div>
                </div>
                <h4 className="text-sm font-semibold leading-snug text-slate-900 dark:text-[#eef1f7]">
                  {selectedService.name}
                </h4>
              </div>
            )}

            {/* Link Input */}
            <div>
              <label htmlFor="new-order-link" className="mb-2 block font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
                3. Target link / URL
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#6b7386]">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                </div>
                <input
                  id="new-order-link"
                  type="url"
                  value={orderLink}
                  onChange={(e) => setOrderLink(e.target.value)}
                  placeholder={selectedService ? "https://..." : "Select a service first"}
                  disabled={!selectedService}
                  className={`${FIELD} h-12 pl-11 pr-4 text-sm font-medium`}
                />
              </div>
            </div>

            {/* Quantity Input */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <label htmlFor="new-order-quantity" className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
                  4. Quantity
                </label>
                {selectedService && (
                  <span className="text-[11px] font-medium text-slate-500 dark:text-[#8a94a8]">
                    Min: <strong className="text-slate-800 tabular-nums dark:text-[#dde3ee]">{selectedService.min_quantity.toLocaleString()}</strong>
                    <span className="mx-1 opacity-50">·</span>
                    Max: <strong className="text-slate-800 tabular-nums dark:text-[#dde3ee]">{selectedService.max_quantity.toLocaleString()}</strong>
                  </span>
                )}
              </div>
              <div className="relative">
                <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#6b7386]">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                  </svg>
                </div>
                <input
                  id="new-order-quantity"
                  type="number"
                  value={orderQuantity}
                  onChange={(e) => setOrderQuantity(e.target.value)}
                  min={selectedService?.min_quantity || 0}
                  max={selectedService?.max_quantity || 0}
                  placeholder={selectedService ? `${selectedService.min_quantity}` : "0"}
                  disabled={!selectedService}
                  className={`${FIELD} h-12 pl-11 pr-4 text-sm font-semibold tabular-nums`}
                />
              </div>
            </div>

            {/* Custom Comments Textarea - Shows only for custom comment services */}
            {requiresComments && (
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label htmlFor="new-order-comments" className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
                    Custom comments <span className="text-rose-500 dark:text-[#ff7f76]">*</span>
                  </label>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-[#8a94a8]">
                    {orderComments ? orderComments.split("\n").filter((l) => l.trim()).length : 0} of {orderQuantity || 0} lines
                  </span>
                </div>
                <textarea
                  id="new-order-comments"
                  value={orderComments}
                  onChange={(e) => setOrderComments(e.target.value)}
                  className={`${FIELD} min-h-30 resize-y p-4 text-sm font-medium`}
                  placeholder={"Enter each comment on a new line\nExample:\nGreat post!\nLove this content!\nAmazing work!"}
                  disabled={!selectedService}
                />
                <p className="mt-1.5 text-[11px] font-medium text-slate-400 dark:text-[#6b7386]">
                  Enter exactly one comment per line. The number of lines must match your quantity.
                </p>
              </div>
            )}

            {/* Price Summary & Balance Status */}
            {selectedService && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-white/[0.07] dark:bg-[#121828]/70">
                <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-[#8a94a8]">
                  <span>Rate per 1,000</span>
                  <span className="font-mono font-semibold tabular-nums text-slate-800 dark:text-[#dde3ee]">{formatCurrency(selectedService.user_rate)}</span>
                </div>
                <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-[#8a94a8]">
                  <span>Selected quantity</span>
                  <span className="font-mono font-semibold tabular-nums text-slate-800 dark:text-[#dde3ee]">{parseInt(orderQuantity).toLocaleString() || 0}</span>
                </div>
                <div className="my-2 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-white/8">
                  <div>
                    <span className="block font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]">
                      Total charge
                    </span>
                    {user && (
                      <div className="mt-1 text-[11px] font-medium text-slate-500 dark:text-[#8a94a8]">
                        Your balance:{" "}
                        <strong className="font-mono tabular-nums text-slate-800 dark:text-[#dde3ee]">{formatCurrency(user.balance || 0)}</strong>
                        {parseFloat(user.balance || "0") < orderPrice && (
                          <Link href="/dashboard/wallet" className="ml-1.5 font-semibold text-rose-600 hover:underline dark:text-[#ff8c84]">
                            (Top up required)
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                  <span className="font-mono text-2xl font-bold tracking-tight text-primary tabular-nums dark:text-[#8ab4ff]">
                    {formatCurrency(orderPrice)}
                  </span>
                </div>
              </div>
            )}

            {/* Duplicate Order Warning Card */}
            <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-white/[0.07] dark:bg-[#121828]/70">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-200/70 text-slate-600 dark:bg-white/6 dark:text-[#a6b0c3]">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </span>
              <div className="text-xs font-medium leading-relaxed text-slate-600 dark:text-[#a6b0c3]">
                <p className="mb-1 font-semibold text-slate-800 dark:text-[#dde3ee]">Preventing order clashes</p>
                <p>
                  Do not place multiple orders on the same link simultaneously. Wait until the first order status changes to <strong>COMPLETED</strong> before submitting another order on that target URL.
                </p>
              </div>
            </div>

            {/* Error Message */}
            {orderError && (
              <div role="alert" className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]">
                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{orderError}</span>
              </div>
            )}

            {/* Success Message */}
            {orderSuccess && (
              <div role="status" className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]">
                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
                <span>{orderSuccess}</span>
              </div>
            )}

            {/* Provider Balance Error Message */}
            {!providerCanFulfill && (
              <div role="alert" className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]">
                <svg className="mt-0.5 h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="font-semibold">{providerCheckError}</p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      window.location.reload();
                    }}
                    className="mt-1 block cursor-pointer font-semibold underline hover:opacity-80"
                  >
                    Refresh the page
                  </button>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={!selectedService || orderLoading || providerCheckLoading || !providerCanFulfill}
              className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`}
            >
              {orderLoading ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" aria-hidden="true" />
                  <span>Submitting order…</span>
                </>
              ) : providerCheckLoading ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" aria-hidden="true" />
                  <span>Verifying availability…</span>
                </>
              ) : (
                <>
                  <span>Submit order</span>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
