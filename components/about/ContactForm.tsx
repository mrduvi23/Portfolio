"use client";

import { useState, type FormEvent } from "react";
import { CtaHoverButton } from "@/components/CtaHoverFill";
import { LoaderIcon } from "@/components/icons/LoaderIcon";
import { TickIcon } from "@/components/icons/TickIcon";
import { WarningIcon } from "@/components/icons/WarningIcon";
import "./contact-form.css";

type FieldKey = "name" | "email" | "message";

type FieldConfig = {
  id: FieldKey;
  label: string;
  placeholder: string;
  type?: "text" | "email";
  multiline?: boolean;
};

const FIELDS: FieldConfig[] = [
  { id: "name", label: "Name", placeholder: "Enter your name" },
  {
    id: "email",
    label: "Email",
    type: "email",
    placeholder: "hello@example.com",
  },
  {
    id: "message",
    label: "Message",
    placeholder: "Tell me about your idea",
    multiline: true,
  },
];

type FormValues = Record<FieldKey, string>;

const EMPTY_VALUES: FormValues = {
  name: "",
  email: "",
  message: "",
};

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validate(values: FormValues): Partial<Record<FieldKey, string>> {
  const errors: Partial<Record<FieldKey, string>> = {};

  if (!values.name.trim()) {
    errors.name = "Please enter your name.";
  }

  if (!values.email.trim()) {
    errors.email = "Please enter your email.";
  } else if (!isValidEmail(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.message.trim()) {
    errors.message = "Please enter a message.";
  }

  return errors;
}

type ContactFieldProps = {
  id: FieldKey;
  label: string;
  placeholder: string;
  type?: "text" | "email";
  multiline?: boolean;
  value: string;
  error?: string;
  onChange: (value: string) => void;
};

function ContactField({
  id,
  label,
  placeholder,
  type = "text",
  multiline = false,
  value,
  error,
  onChange,
}: ContactFieldProps) {
  const inputClassName = [
    "contact-field__input type-body",
    multiline ? "contact-field__input--textarea" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-2">
        <label htmlFor={id} className="type-label text-[var(--color-heading)]">
          {label}
        </label>
        {multiline ? (
          <textarea
            id={id}
            name={id}
            rows={4}
            value={value}
            placeholder={placeholder}
            aria-invalid={Boolean(error)}
            data-invalid={error ? "true" : undefined}
            className={inputClassName}
            onChange={(event) => onChange(event.target.value)}
            onPointerDown={(event) => {
              event.currentTarget.dataset.pointerFocus = "true";
            }}
            onKeyDown={(event) => {
              if (event.key === "Tab") {
                delete event.currentTarget.dataset.pointerFocus;
              }
            }}
            onBlur={(event) => {
              delete event.currentTarget.dataset.pointerFocus;
            }}
          />
        ) : (
          <input
            id={id}
            name={id}
            type={type}
            value={value}
            placeholder={placeholder}
            aria-invalid={Boolean(error)}
            data-invalid={error ? "true" : undefined}
            className={inputClassName}
            onChange={(event) => onChange(event.target.value)}
            onPointerDown={(event) => {
              event.currentTarget.dataset.pointerFocus = "true";
            }}
            onKeyDown={(event) => {
              if (event.key === "Tab") {
                delete event.currentTarget.dataset.pointerFocus;
              }
            }}
            onBlur={(event) => {
              delete event.currentTarget.dataset.pointerFocus;
            }}
          />
        )}
      </div>
      <p
        className="contact-field__error type-body"
        data-empty={error ? undefined : "true"}
        role={error ? "alert" : undefined}
        aria-hidden={error ? undefined : true}
      >
        <WarningIcon className="shrink-0" />
        <span>{error ?? "\u00a0"}</span>
      </p>
    </div>
  );
}

export function ContactForm() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [submitError, setSubmitError] = useState<string | null>(null);

  function updateField(id: FieldKey, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
    setErrors((current) => {
      if (!current[id]) return current;
      const next = { ...current };
      delete next[id];
      return next;
    });
    if (status === "error" || status === "sent") {
      setStatus("idle");
      setSubmitError(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setStatus("sending");
    setSubmitError(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error ?? "Failed to send message.");
      }

      setStatus("sent");
      setValues(EMPTY_VALUES);
      setErrors({});
    } catch (error) {
      setStatus("error");
      setSubmitError(
        error instanceof Error ? error.message : "Failed to send message.",
      );
    }
  }

  return (
    <form className="flex flex-col gap-10" onSubmit={handleSubmit} noValidate>
      {FIELDS.map((field) => (
        <ContactField
          key={field.id}
          {...field}
          value={values[field.id]}
          error={errors[field.id]}
          onChange={(value) => updateField(field.id, value)}
        />
      ))}
      <CtaHoverButton
        type="submit"
        variant="primary"
        disabled={status === "sending"}
        className={[
          "contact-submit type-label",
          status === "sent" ? "contact-submit--success" : "",
          status === "error" ? "contact-submit--error" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-live="polite"
      >
        {status === "sending" ? (
          <LoaderIcon className="contact-submit__loader shrink-0" />
        ) : status === "sent" ? (
          <span className="contact-submit__content">
            <span>Message sent successfully</span>
            <TickIcon className="shrink-0" />
          </span>
        ) : status === "error" ? (
          <span className="contact-submit__content contact-submit__content--error">
            <WarningIcon className="shrink-0" />
            <span>{submitError ?? "Failed to send message."}</span>
          </span>
        ) : (
          "Send message"
        )}
      </CtaHoverButton>
    </form>
  );
}
