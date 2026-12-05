import Image from "next/image";
import type { ReactNode } from "react";
import { Check, ShieldCheck } from "lucide-react";
import { AGENCY_CONFIG } from "@/lib/content";

/** Two-panel auth card: plum photo panel on the left, form on the right. */
export function AuthShell({
  badge,
  title,
  sub,
  panelTitle,
  panelPoints,
  image = "/images/team.webp",
  children,
  footer,
}: {
  badge: string;
  title: string;
  sub: string;
  panelTitle: string;
  panelPoints: string[];
  image?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className="au-wrap container-x">
      <div className="au-card">
        <div className="au-panel">
          <div className="au-panel-top">
            <span className="au-logo">
              <Image src="/logo.png" alt="" width={44} height={44} className="h-9 w-auto object-contain" />
            </span>
            <span>
              <strong>{AGENCY_CONFIG.shortName}</strong>
            </span>
          </div>
          <div className="au-photo">
            <Image src={image} alt="" fill sizes="(min-width:1024px) 22rem, 60vw" className="object-cover" priority />
          </div>
          <h2>{panelTitle}</h2>
          <ul>
            {panelPoints.map((p) => (
              <li key={p}>
                <span>
                  <Check size={12} strokeWidth={3.5} />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        <div className="au-form">
          <p className="hx-eyebrow">{badge}</p>
          <h1>{title}</h1>
          <p className="au-sub">{sub}</p>
          {children}
          {footer && <div className="au-foot">{footer}</div>}
          <p className="au-trust">
            <ShieldCheck size={15} /> Staff access
          </p>
        </div>
      </div>
    </section>
  );
}
