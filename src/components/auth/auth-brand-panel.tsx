"use client";

import Image from "next/image";
import { ShieldCheck } from "lucide-react";

export function AuthBrandPanel() {
  const points = [
    { t: "Protected PDFs", d: "Unlock password-protected statements. Passwords are never stored." },
    { t: "Report Books", d: "Group statements and reports into books you can find again." },
    { t: "One account, two apps", d: "The same sign-in and profile power CashBook." },
  ];
  return (
    <div className="grad-brand relative hidden overflow-hidden p-12 text-white lg:flex lg:flex-col lg:justify-center">
      <div aria-hidden className="absolute -right-24 -top-24 size-96 rounded-full bg-white/10" />
      <div aria-hidden className="absolute -bottom-32 -left-20 size-80 rounded-full bg-[#ffb703]/25 blur-2xl" />
      <div className="relative max-w-md">
        <Image src="/brand/logo.svg" alt="" width={64} height={64} priority />
        <h2 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight">Know where your <span className="text-[#ffd166]">money</span> goes.</h2>
        <ul className="mt-9 space-y-5">
          {points.map((p) => (
            <li key={p.t} className="flex gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white/20"><ShieldCheck size={18} aria-hidden /></span>
              <div><p className="font-bold">{p.t}</p><p className="text-sm text-white/80">{p.d}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
