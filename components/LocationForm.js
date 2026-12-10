"use client";

import { useEffect, useState } from "react";
import { CONTACT_EMAIL } from "../lib/site";

const STORAGE_KEY = "freeair-submissions";

const FIELDS = [
  { name: "kind", label: "What is this?", options: ["Add a place", "Report a change"] },
  { name: "place", label: "Place name", required: true },
  { name: "address", label: "Street address" },
  { name: "city", label: "City", required: true },
  { name: "state", label: "State", required: true },
  { name: "zip", label: "ZIP code" },
  { name: "details", label: "What is free, wrong, or closed?", multiline: true, required: true },
  { name: "source", label: "Public source link" },
  { name: "email", label: "Your email", type: "email", required: true },
];

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function LocationForm() {
  const [saved, setSaved] = useState([]);
  const [notice, setNotice] = useState("");
  const [initial, setInitial] = useState({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setInitial({
      kind: params.get("name") ? "Report a change" : "Add a place",
      place: params.get("name") || "",
      city: params.get("city") || "",
      state: params.get("state") || "",
    });
    setSaved(loadSaved());
  }, []);

  function onSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const entry = { at: new Date().toISOString() };
    for (const field of FIELDS) entry[field.name] = String(data.get(field.name) || "").trim();
    const next = [entry, ...loadSaved()].slice(0, 30);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSaved(next);
    setNotice("Saved on this browser. Your email app should open so you can send it.");
    const body = FIELDS.map((field) => `${field.label}: ${entry[field.name] || ""}`).join("\n");
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Free air: ${entry.kind} ${entry.place}`)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <>
      <form className="mail-form" onSubmit={onSubmit}>
        {FIELDS.map((field) => (
          <label key={field.name}>
            {field.label}
            {field.options ? (
              <select name={field.name} key={initial.kind || "add"} defaultValue={initial.kind || field.options[0]}>
                {field.options.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            ) : field.multiline ? (
              <textarea name={field.name} required={field.required} rows={5} />
            ) : (
              <input
                name={field.name}
                type={field.type || "text"}
                required={field.required}
                defaultValue={initial[field.name] || ""}
                key={`${field.name}-${initial[field.name] || ""}`}
              />
            )}
          </label>
        ))}
        <button className="button" type="submit">Save and email</button>
        <p className="form-note">
          Submissions are stored in this browser and sent by email to {CONTACT_EMAIL}. The site has no account system.
          Include a public source. Permanently closed places are not added.
        </p>
        {notice ? <p>{notice}</p> : null}
      </form>
      {saved.length ? (
        <div className="saved-list">
          <h2>Saved on this browser</h2>
          <ul>
            {saved.map((entry) => (
              <li key={entry.at}>
                <strong>{entry.kind}: {entry.place}</strong>
                <span>{entry.city}, {entry.state}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </>
  );
}
