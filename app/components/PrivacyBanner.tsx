"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { btn } from "./ui";

// shows on your first visit and stays gone after you hit ok
export default function PrivacyBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(localStorage.getItem("privacy-ok") !== "yes");
  }, []);
  if (!show) return null;
  const accept = () => {
    localStorage.setItem("privacy-ok", "yes");
    setShow(false);
  };
  return (
    <div role="region" aria-label="Privacy notice" className="sticky bottom-0 z-40 border-t border-ink bg-ink/95 text-paper backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:px-6">
        <p className="flex-1 text-sm">
          We use one cookie to keep you logged in and we only store what you type into your profile, notes and crates.
          Read the{" "}
          <Link href="/privacy" className="font-semibold underline">
            privacy policy
          </Link>{" "}
          for the details.
        </p>
        <button className={btn} onClick={accept}>
          OK, got it
        </button>
      </div>
    </div>
  );
}
