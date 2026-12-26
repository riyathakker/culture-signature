"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import { SectionHeader } from "@/components/common/SectionHeader";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_PHONE_DISPLAY,
  CONTACT_MESSAGE_MAX_LENGTH,
  CONTACT_NAME_MAX_LENGTH,
  CONTACT_SUBJECT_MAX_LENGTH,
  EMAIL_RE,
  socialLinks,
} from "@/constants/constants";
import { ApiError } from "@/lib/errors";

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
    else if (!EMAIL_RE.test(form.email.trim())) nextErrors.email = t("contact.form.errors.emailInvalid");
    if (!form.message.trim()) nextErrors.message = t("contact.form.errors.message");

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error(t("contact.form.validation"));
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

  const contactInfo = [
    {
      icon: Phone,
      href: `tel:${CONTACT_PHONE}`,
      title: t("contact.channels.call"),
      content: (
        <a href={`tel:${CONTACT_PHONE}`} className="text-sm text-muted-foreground hover:text-primary transition-colors">
          {CONTACT_PHONE_DISPLAY}
        </a>
      ),
    },
    {
      icon: Mail,
      href: `mailto:${CONTACT_EMAIL}`,
      title: t("contact.channels.email"),
      content: (
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-sm text-muted-foreground break-all hover:text-primary transition-colors">
          {CONTACT_EMAIL}
        </a>
      ),
    },
    {
      icon: MapPin,
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t("contact.channels.address").replace(/\n/g, " "))}`,
      title: t("contact.channels.visit"),
      content: (
        <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
          {t("contact.channels.address")}
        </p>
      ),
    },
    {
      icon: Clock,
      title: t("contact.channels.hours"),
      content: (
        <>
          <p className="text-sm text-muted-foreground">
            {t("contact.channels.boutiqueHours")}
          </p>
          <p className="text-xs text-primary/60 italic mt-1">
            {t("contact.channels.sundayNote")}
          </p>
        </>
      ),
    },
  ];

  return (
    <HomePageContainer
      label={[{ label: t("contact.breadcrumb") }]}
    >

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-10 xl:gap-24">

        {/* Left Side */}
        <div className="space-y-14">

          <div>
            <SectionHeader>{t("contact.channels.header")}</SectionHeader>

            <div className="grid grid-cols-2 gap-6">
              {contactInfo.map((item, index) => {
                const Icon = item.icon;

                return (
                  <div
                    key={index}
                    className="group space-y-4"
                  >
                    {(() => {
                      const iconBox = "flex items-center justify-center w-12 h-12 rounded-full bg-primary/5 border border-primary/10 transition-all duration-300 group-hover:bg-primary/10";
                      return item.href ? (
                        <a href={item.href} target={item.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" aria-label={item.title} className={iconBox}>
                          <Icon className="w-5 h-5 text-primary" />
                        </a>
                      ) : (
                        <div className={iconBox}>
                          <Icon className="w-5 h-5 text-primary" />
                        </div>
                      );
                    })()}

                    <div className="space-y-1">
                      <h3 className="text-lg font-heading">
                        {item.title}
                      </h3>

                      {item.content}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Social Links */}
          <div>
            <SectionHeader>{t("contact.social.header")}</SectionHeader>

            <div className="flex flex-wrap items-center gap-4">
              {socialLinks.map((social, index) => {
                const Icon = social.icon;

                return (
                  <a
                    key={index}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex items-center justify-center w-11 h-11 rounded-full border border-border text-muted-foreground transition-all duration-300 hover:bg-primary/10 hover:border-primary hover:text-primary hover:-translate-y-1"
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="rounded-xl border border-primary/10 bg-secondary/10 p-6 sm:p-10 md:p-14 shadow-sm">

          <div className="mb-8">
            <h2 className="text-3xl md:text-4xl font-heading">
              {t("contact.form.title")}
            </h2>

            <p className="mt-3 text-sm italic text-muted-foreground">
              {t("contact.form.subtitle")}
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit} noValidate>

            <div className="grid-split">

              <div className="space-y-2">
                <label htmlFor="contact-name" className="text-[11px] uppercase tracking-[0.2em] font-semibold">
                  {t("common.fullName")}
                </label>

                <Input
                  id="contact-name"
                  value={form.name}
                  maxLength={CONTACT_NAME_MAX_LENGTH}
                  onChange={handleChange("name")}
                  placeholder={t("contact.form.placeholders.fullName")}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "contact-name-error" : undefined}
                  className="h-12 bg-background border-primary/10 focus-visible:ring-primary/20"
                />
                {errors.name && (
                  <p id="contact-name-error" className="text-xs text-destructive">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="contact-email" className="text-[11px] uppercase tracking-[0.2em] font-semibold">
                  {t("common.emailAddress")}
                </label>

                <Input
                  id="contact-email"
                  type="email"
                  maxLength={254}
                  value={form.email}
                  onChange={handleChange("email")}
                  placeholder={t("contact.form.placeholders.email")}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "contact-email-error" : undefined}
                  className="h-12 bg-background border-primary/10 focus-visible:ring-primary/20"
                />
                {errors.email && (
                  <p id="contact-email-error" className="text-xs text-destructive">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="contact-subject" className="text-[11px] uppercase tracking-[0.2em] font-semibold">
                {t("contact.form.subject")}
              </label>

              <Input
                id="contact-subject"
                value={form.subject}
                maxLength={CONTACT_SUBJECT_MAX_LENGTH}
                onChange={handleChange("subject")}
                placeholder={t("contact.form.placeholders.subject")}
                className="h-12 bg-background border-primary/10 focus-visible:ring-primary/20"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="contact-message" className="text-[11px] uppercase tracking-[0.2em] font-semibold">
                {t("contact.form.message")}
              </label>

              <Textarea
                id="contact-message"
                value={form.message}
                maxLength={CONTACT_MESSAGE_MAX_LENGTH}
                onChange={handleChange("message")}
                placeholder={t("contact.form.placeholders.message")}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? "contact-message-error" : undefined}
                className="min-h-[160px] resize-none bg-background border-primary/10 focus-visible:ring-primary/20"
              />
              <div className="flex items-start justify-between gap-4">
                {errors.message ? (
                  <p id="contact-message-error" className="text-xs text-destructive">
                    {errors.message}
                  </p>
                ) : (
                  <span />
                )}
                <p className="shrink-0 text-xs text-muted-foreground">
                  {t("contact.form.charCount", { count: form.message.length, max: CONTACT_MESSAGE_MAX_LENGTH })}
                </p>
              </div>
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full h-14 uppercase tracking-[0.2em] text-xs font-medium"
            >
              {submitting ? t("contact.form.sending") : t("contact.form.submit")}
            </Button>
          </form>
        </div>
      </div>
    </HomePageContainer>
  );
}