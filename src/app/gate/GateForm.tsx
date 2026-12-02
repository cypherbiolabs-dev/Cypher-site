"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { enterSite, type GateState } from "./actions";
import { MARKETING_OPT_IN_WORDING } from "@/lib/config";

const EMAIL_HINT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function YesNo({
  name,
  legend,
  value,
  onChange,
  error,
}: {
  name: string;
  legend: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  const errId = `${name}-error`;
  return (
    <fieldset className="yesno" aria-describedby={error ? errId : undefined} aria-invalid={error ? true : undefined}>
      <legend>{legend}</legend>
      <div className="yesno-options">
        {["yes", "no"].map((opt) => (
          <label key={opt} className="yesno-option">
            <input type="radio" name={name} value={opt} checked={value === opt} onChange={() => onChange(opt)} required />
            <span>{opt === "yes" ? "Yes" : "No"}</span>
          </label>
        ))}
      </div>
      {error && (
        <p id={errId} className="field-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export default function GateForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<GateState | null, FormData>(enterSite, null);
  const [email, setEmail] = useState(state?.values.email ?? "");
  const [age21, setAge21] = useState(state?.values.age21 ?? "");
  const [researcher, setResearcher] = useState(state?.values.researcher ?? "");

  const anyNo = age21 === "no" || researcher === "no";
  const canEnter = EMAIL_HINT.test(email.trim()) && age21 === "yes" && researcher === "yes";
  const message = anyNo ? "Access is limited to researchers aged 21 or older." : state?.formError;

  return (
    <form action={action} className="gate-form" noValidate>
      <input type="hidden" name="next" value={next} />

      <div className="field">
        <label htmlFor="gate-email">Email address (required)</label>
        <input
          id="gate-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={state?.fieldErrors.email ? true : undefined}
          aria-describedby={state?.fieldErrors.email ? "gate-email-error" : undefined}
        />
        {state?.fieldErrors.email && (
          <p id="gate-email-error" className="field-error">
            {state.fieldErrors.email}
          </p>
        )}
      </div>

      <label className="check">
        <input type="checkbox" name="marketing" defaultChecked={state?.values.marketing ?? false} />
        <span>{MARKETING_OPT_IN_WORDING}</span>
      </label>

      <YesNo name="age21" legend="Are you 21 years of age or older?" value={age21} onChange={setAge21} error={state?.fieldErrors.age21} />
      <YesNo
        name="researcher"
        legend="Are you a researcher?"
        value={researcher}
        onChange={setResearcher}
        error={state?.fieldErrors.researcher}
      />

      <div role="status" aria-live="polite" className="gate-status">
        {message && <p className="gate-denied">{message}</p>}
      </div>

      <button type="submit" className="btn btn-primary btn-block" disabled={!canEnter || pending} aria-disabled={!canEnter || pending}>
        {pending ? "Checking…" : "Enter site"}
      </button>

      <p className="gate-privacy">
        See our <Link href="/privacy">privacy notice</Link> for how we use your email address.
      </p>
    </form>
  );
}
