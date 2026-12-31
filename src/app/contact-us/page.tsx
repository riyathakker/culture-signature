"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/TranslationContext";
import { ContactService } from "@/services/contact";

import {
  Phone,
  Mail,
  MapPin,
  Clock,
} from "lucide-react";

import { HomePageContainer } from "@/components/common/HomePageContainer";
import { PageTitle } from "@/components/common/PageTitle";
import { WhatsappIcon } from "@/components/common/SocialIcons";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_PHONE_DISPLAY,
  CONTACT_MAP_URL,
  CONTACT_MESSAGE_MAX_LENGTH,
  CONTACT_NAME_MAX_LENGTH,
  CONTACT_SUBJECT_MAX_LENGTH,
  EMAIL_RE,
  WHATSAPP_URL,
} from "@/constants/constants";
import { ApiError } from "@/lib/errors";
import { cn } from "@/lib/utils";

const LINK_CLASS = "transition-colors hover:text-primary";
const INPUT_CLASS = "h-12 bg-background border-primary/15 focus-visible:ring-primary/20";

export default function ContactPage() {
  const { t } = useTranslation();

  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const nextErrors: Partial<Record<keyof typeof form, string>> = {};
    if (!form.name.trim()) nextErrors.name = t("contact.form.errors.name");
    if (!form.email.trim()) nextErrors.email = t("contact.form.errors.email");
    else if (!EMAIL_RE.test(form.email.trim())) nextErrors.email = t("common.invalidEmail");
    if (!form.message.trim()) nextErrors.message = t("contact.form.errors.message");

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await ContactService.submitInquiry(form);
      toast.success(t("contact.form.success"));
      setForm({ name: "", email: "", subject: "", message: "" });
      setErrors({});
    } catch (error) {
      // 429 and 400 carry a specific, user-readable reason from the server.
      const known = error instanceof ApiError && (error.status === 429 || error.status === 400);
      toast.error(known ? error.message : t("contact.form.error"));
    } finally {
      setSubmitting(false);
    }
  };

  const channels = [
    {
      icon: Phone,
      title: t("contact.channels.call"),
      content: <a href={`tel:${CONTACT_PHONE}`} className={LINK_CLASS}>{CONTACT_PHONE_DISPLAY}</a>,
    },
    {
      icon: Mail,
      title: t("contact.channels.email"),
      content: <a href={`mailto:${CONTACT_EMAIL}`} className={cn(LINK_CLASS, "break-words")}>{CONTACT_EMAIL}</a>,
    },
    {
      icon: MapPin,
      title: t("contact.channels.visit"),
      content: (
        <>
          <p className="whitespace-pre-line">{t("contact.channels.address")}</p>
          <a
            href={CONTACT_MAP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block font-medium text-primary underline underline-offset-4"
          >
            {t("contact.channels.directions")}
          </a>
        </>
      ),
    },
    {
      icon: Clock,
      title: t("contact.channels.hours"),
      content: <p>{t("contact.channels.boutiqueHours")}</p>,
    },
  ];

  const fieldProps = (field: keyof typeof form) => ({
    id: `contact-${field}`,
    value: form[field],
    onChange: handleChange(field),
    "aria-invalid": !!errors[field],
    "aria-describedby": errors[field] ? `contact-${field}-error` : undefined,
  });

  return (
    <HomePageContainer label={[{ label: t("contact.breadcrumb") }]}>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16 xl:gap-24">
        <div>
          <PageTitle>{t("contact.title")}</PageTitle>
          <p className="text-base lg:text-lg leading-relaxed text-muted-foreground">{t("contact.intro")}</p>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants(), "mt-4 h-11 gap-2 px-5 text-sm sm:mt-6 sm:h-12 sm:px-6 sm:text-base")}
          >
            <WhatsappIcon className="h-5 w-5" />
            {t("contact.whatsapp")}
          </a>

          <div className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {channels.map(({ icon: Icon, title, content }) => (
              <div key={title} className="flex gap-4">
                <Icon className="mt-1 h-5 w-5 shrink-0 text-primary" strokeWidth={1.5} />
                <div className="min-w-0 text-base leading-relaxed text-muted-foreground">
                  <h2 className="font-heading text-xl text-foreground">{title}</h2>
                  {content}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-primary/10 bg-card p-6 shadow-sm sm:p-10">
          <h2 className="text-3xl font-heading">{t("contact.form.title")}</h2>
          <p className="mt-2 text-base text-muted-foreground">{t("contact.form.subtitle")}</p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="contact-name" label={t("common.fullName")} error={errors.name}>
                <Input
                  {...fieldProps("name")}
                  autoComplete="name"
                  maxLength={CONTACT_NAME_MAX_LENGTH}
                  placeholder={t("contact.form.placeholders.name")}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field id="contact-email" label={t("common.emailAddress")} error={errors.email}>
                <Input
                  {...fieldProps("email")}
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  placeholder={t("contact.form.placeholders.email")}
                  className={INPUT_CLASS}
                />
              </Field>
            </div>
            <Field id="contact-subject" label={t("contact.form.subject")}>
              <Input
                {...fieldProps("subject")}
                maxLength={CONTACT_SUBJECT_MAX_LENGTH}
                placeholder={t("contact.form.placeholders.subject")}
                className={INPUT_CLASS}
              />
            </Field>
            <Field
              id="contact-message"
              label={t("contact.form.message")}
              error={errors.message}
              hint={t("contact.form.charCount", { count: form.message.length, max: CONTACT_MESSAGE_MAX_LENGTH })}
            >
              <Textarea
                {...fieldProps("message")}
                maxLength={CONTACT_MESSAGE_MAX_LENGTH}
                placeholder={t("contact.form.placeholders.message")}
                className="min-h-[150px] resize-none bg-background border-primary/15 focus-visible:ring-primary/20"
              />
            </Field>
            <Button type="submit" disabled={submitting} className="h-12 w-full text-base">
              {submitting ? t("contact.form.sending") : t("contact.form.submit")}
            </Button>
          </form>
        </div>
      </div>
    </HomePageContainer>
  );
}

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {children}
      {(error || hint) && (
        <div className="flex items-start justify-between gap-4 text-xs">
          <p id={`${id}-error`} className="text-destructive">{error}</p>
          {hint && <p className="shrink-0 text-muted-foreground">{hint}</p>}
        </div>
      )}
    </div>
  );
}
