"use client";

import { CONTACT_EMAIL } from "../lib/site";

export default function MailForm({ subject, fields, submitLabel }) {
  function onSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const lines = fields.map((field) => `${field.label}: ${String(data.get(field.name) || "").trim()}`);
    const body = lines.join("\n");
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form className="mail-form" onSubmit={onSubmit}>
      {fields.map((field) => (
        <label key={field.name}>
          {field.label}
          {field.multiline ? (
            <textarea name={field.name} required={field.required} rows={field.rows || 4} />
          ) : (
            <input name={field.name} type={field.type || "text"} required={field.required} autoComplete={field.autoComplete} />
          )}
        </label>
      ))}
      <button className="button" type="submit">
        {submitLabel}
      </button>
      <p className="form-note">
        This opens an email to {CONTACT_EMAIL}. Nothing is stored on the site.
      </p>
    </form>
  );
}
