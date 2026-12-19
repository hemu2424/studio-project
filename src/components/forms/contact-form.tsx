"use client";
import Link from "next/link";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { enquirySchema, type EnquiryInput } from "@/features/enquiries/schema";
import { submitEnquiry } from "@/features/enquiries/actions";
type Turnstile = {
  render: (
    element: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}
export function ContactForm({
  services,
  selectedService = "",
  enabled,
}: {
  services: { id: string; name: string }[];
  selectedService?: string;
  enabled: boolean;
}) {
  const [success, setSuccess] = useState(false),
    [error, setError] = useState("");
  const container = useRef<HTMLDivElement>(null),
    widget = useRef<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      serviceId: services.some((s) => s.id === selectedService) ? selectedService : "",
      eventDate: "",
      location: "",
      message: "",
      website: "",
      submissionId: "",
      turnstileToken: "",
    },
  });
  useEffect(() => {
    setValue("submissionId", crypto.randomUUID());
  }, [setValue]);
  function renderCaptcha() {
    if (
      !container.current ||
      !window.turnstile ||
      widget.current ||
      !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
    )
      return;
    widget.current = window.turnstile.render(container.current, {
      sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
      action: "enquiry",
      callback: (token) => setValue("turnstileToken", token),
      "expired-callback": () => setValue("turnstileToken", ""),
      "error-callback": () => {
        setValue("turnstileToken", "");
        setError("Security check could not load. Please refresh or contact the studio directly.");
      },
    });
  }
  useEffect(
    () => () => {
      if (widget.current) window.turnstile?.remove(widget.current);
    },
    [],
  );
  async function submit(data: EnquiryInput) {
    setError("");
    try {
      const result = await submitEnquiry(data);
      if (result.ok) {
        setSuccess(true);
        return;
      }
      setError(result.error);
      if (widget.current) {
        window.turnstile?.reset(widget.current);
        setValue("turnstileToken", "");
      }
    } catch {
      setError("We couldn’t reach the server. Please try again or contact the studio directly.");
    }
  }
  if (success)
    return (
      <div className="notice notice-success" role="status" style={{ padding: 40 }}>
        <h2 style={{ fontSize: "2rem" }}>Your story has reached us.</h2>
        <p>Thank you for getting in touch. Our team will follow up to talk about your plans.</p>
        <Link className="text-link" href="/portfolio">
          Explore our work
        </Link>
      </div>
    );
  if (!enabled)
    return (
      <div className="notice">
        <h3>Let’s connect directly.</h3>
        <p>
          The enquiry form is being prepared. Please use the studio’s email or phone details to get
          in touch.
        </p>
      </div>
    );
  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <div className="form-grid">
        {[
          {
            name: "fullName",
            label: "Full name",
            type: "text",
            autocomplete: "name",
            required: true,
          },
          {
            name: "email",
            label: "Email address",
            type: "email",
            autocomplete: "email",
            required: true,
          },
          {
            name: "phone",
            label: "Phone number",
            type: "tel",
            autocomplete: "tel",
            required: true,
          },
        ].map((f) => (
          <div className="field" key={f.name}>
            <label htmlFor={f.name}>{f.label} *</label>
            <input
              id={f.name}
              type={f.type}
              autoComplete={f.autocomplete}
              {...register(f.name as "fullName" | "email" | "phone")}
              aria-invalid={Boolean(errors[f.name as keyof EnquiryInput])}
              aria-describedby={`${f.name}-error`}
              required={f.required}
            />
            <span id={`${f.name}-error`} className="field-error">
              {errors[f.name as keyof EnquiryInput]?.message}
            </span>
          </div>
        ))}
        <div className="field">
          <label htmlFor="serviceId">Interested service</label>
          <select id="serviceId" {...register("serviceId")}>
            <option value="">Let’s explore the possibilities</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          {errors.serviceId && <span className="field-error">{errors.serviceId.message}</span>}
        </div>
        <div className="field">
          <label htmlFor="eventDate">
            Event date <span className="muted">(optional)</span>
          </label>
          <input
            id="eventDate"
            type="date"
            {...register("eventDate")}
            aria-describedby="eventDate-error"
          />
          <span className="field-error" id="eventDate-error">
            {errors.eventDate?.message}
          </span>
        </div>
        <div className="field">
          <label htmlFor="location">
            Location <span className="muted">(optional)</span>
          </label>
          <input id="location" {...register("location")} maxLength={250} />
        </div>
        <div className="field form-full">
          <label htmlFor="message">Tell us a little about your plans *</label>
          <textarea
            id="message"
            {...register("message")}
            rows={6}
            maxLength={5000}
            aria-invalid={Boolean(errors.message)}
            aria-describedby="message-error"
            required
          />
          <span className="field-error" id="message-error">
            {errors.message?.message}
          </span>
        </div>
        <div className="honeypot" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
        </div>
        <div className="form-full">
          <label className="checkbox-field">
            <input type="checkbox" {...register("consent")} aria-describedby="consent-error" />{" "}
            <span>
              I agree to be contacted about my enquiry and have read the{" "}
              <Link className="text-link" href="/privacy-policy" target="_blank">
                privacy policy
              </Link>
              .
            </span>
          </label>
          <span className="field-error" id="consent-error">
            {errors.consent?.message}
          </span>
        </div>
        {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
          <div className="form-full">
            <Script
              src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
              onReady={renderCaptcha}
            />
            <div ref={container} />
          </div>
        )}
        {error && (
          <div className="notice notice-error form-full" role="alert">
            {error}
          </div>
        )}
        <div className="form-full">
          <button className="btn" disabled={isSubmitting}>
            {isSubmitting ? "Sending your story…" : "Send your enquiry"}
          </button>
          <p className="muted" style={{ fontSize: ".75rem", marginTop: 15 }}>
            Fields marked * are required.
          </p>
        </div>
      </div>
    </form>
  );
}
