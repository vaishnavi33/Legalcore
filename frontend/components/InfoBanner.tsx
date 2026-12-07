"use client";

import { useEffect, useState } from "react";
import { CloseIcon, HelpIcon, InfoIcon } from "./Icons";

/** A short help or information message. With an id, the visitor can close it and it stays closed on this device. */
export default function InfoBanner({
  id,
  title,
  children,
  tone = "info",
}: {
  id?: string;
  title?: string;
  children: React.ReactNode;
  tone?: "info" | "help" | "success" | "warn";
}) {
  const key = id ? `lc_banner_${id}` : "";
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (key && localStorage.getItem(key) === "closed") setHidden(true);
  }, [key]);
  if (hidden) return null;
  return (
    <div className={`info-banner ${tone}`} role={tone === "warn" ? "alert" : "note"}>
      <span className="ib-ico">{tone === "help" ? <HelpIcon /> : <InfoIcon />}</span>
      <div className="ib-body">
        {title && <b>{title}</b>}
        <div>{children}</div>
      </div>
      {id && (
        <button
          type="button"
          className="ib-close"
          aria-label="Close this message"
          onClick={() => {
            setHidden(true);
            try {
              localStorage.setItem(key, "closed");
            } catch {
              /* ignore */
            }
          }}
        >
          <CloseIcon />
        </button>
      )}
    </div>
  );
}
