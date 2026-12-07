"use client";
import { useState } from "react";
import { input, label } from "./ui";

// password stays hidden unless you ask to see it
export default function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  labelText = "Password",
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  labelText?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className={label}>{labelText}</label>
      <div className="flex gap-2">
        <input
          id={id}
          type={show ? "text" : "password"}
          className={input}
          placeholder={placeholder}
          value={value}
          autoComplete={id === "new-password" ? "new-password" : "current-password"}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          className="shrink-0 cursor-pointer rounded-xl border border-line bg-card px-3.5 text-sm font-semibold hover:border-ink/50"
          onClick={() => setShow(!show)}
          aria-pressed={show}
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}
