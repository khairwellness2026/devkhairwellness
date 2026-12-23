'use client';

import { useState, useId } from 'react';
import { AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { EMAIL_REGEX, PHONE_REGEX, normalizeLocalizedDigits } from './formUtils';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';

interface ContactFormProps {
  locale: AppLocale;
}

export default function ContactForm({ locale }: ContactFormProps) {
  const t = getUITranslations(locale);
  const idPrefix = useId();

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    website: '', // Honeypot field
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const mapServerFieldError = (field: string, issue?: { code?: string }) => {
    switch (field) {
      case 'full_name':
        return issue?.code === 'too_big' ? t.errNameMax : t.errNameMin;
      case 'email':
        return t.errEmailInvalid;
      case 'phone':
        return t.errPhoneInvalid;
      case 'subject':
        return t.errSubjectMax;
      case 'message':
        return issue?.code === 'too_big' ? t.errContactMessageMax : t.errContactMessageMin;
      default:
        return t.errorMessage;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setFieldErrors({});

    const trimmedName = formData.full_name.trim();
    const trimmedEmail = formData.email.trim();
    const normalizedPhone = normalizeLocalizedDigits(formData.phone).trim();
    const trimmedSubject = formData.subject.trim();
    const trimmedMessage = formData.message.trim();

    const errors: Record<string, string> = {};
    if (trimmedName.length < 2) {
      errors.full_name = t.errNameMin;
    } else if (trimmedName.length > 100) {
      errors.full_name = t.errNameMax;
    }

    if (!trimmedEmail || trimmedEmail.length > 254 || !EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = t.errEmailInvalid;
    }

    if (normalizedPhone && !PHONE_REGEX.test(normalizedPhone)) {
      errors.phone = t.errPhoneInvalid;
    }

    if (trimmedSubject.length > 150) {
      errors.subject = t.errSubjectMax;
    }

    if (trimmedMessage.length < 5) {
      errors.message = t.errContactMessageMin;
    } else if (trimmedMessage.length > 2000) {
      errors.message = t.errContactMessageMax;
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setErrorMsg(t.errValidationSummary);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: trimmedName,
          email: trimmedEmail,
          phone: normalizedPhone || undefined,
          subject: trimmedSubject || undefined,
          message: trimmedMessage,
          website: formData.website,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 429) {
          setErrorMsg(t.errRateLimited);
          return;
        }

        if (res.status === 400 && Array.isArray(data.details)) {
          const fe: Record<string, string> = {};
          for (const issue of data.details) {
            const pathKey = issue?.path?.[0];
            if (typeof pathKey === 'string' && !fe[pathKey]) {
              fe[pathKey] = mapServerFieldError(pathKey, issue);
            }
          }
          if (Object.keys(fe).length > 0) {
            setFieldErrors(fe);
            setErrorMsg(t.errValidationSummary);
            return;
          }
        }

        setErrorMsg(t.errorMessage);
        return;
      }

      setSubmitted(true);
      setFormData({ full_name: '', email: '', phone: '', subject: '', message: '', website: '' });
    } catch {
      setErrorMsg(t.errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const nameId = `${idPrefix}-name`;
  const emailId = `${idPrefix}-email`;
  const phoneId = `${idPrefix}-phone`;
  const subjectId = `${idPrefix}-subject`;
  const messageId = `${idPrefix}-message`;

  return (
    <div className="bg-white rounded-2xl p-6 sm:p-8 border border-khair-softBeige shadow-sm">
      {submitted ? (
        <div className="py-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-xl font-bold text-khair-deepForest">
            {t.messageSentTitle}
          </h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">{t.messageSentDesc}</p>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="mt-4 px-5 py-2 text-xs font-semibold text-khair-deepForest bg-khair-warmIvory rounded-full border border-khair-gold/40 cursor-pointer"
          >
            {t.sendAnotherMessage}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="hidden" aria-hidden="true">
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              name="website"
              value={formData.website}
              onChange={(e) => setFormData({ ...formData, website: e.target.value })}
            />
          </div>

          <h3 className="font-serif text-xl font-bold text-khair-deepForest">{t.sendUsEnquiry}</h3>

          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label htmlFor={nameId} className="block text-xs font-semibold text-khair-charcoal mb-1">
              {t.fullName} *
            </label>
            <input
              id={nameId}
              name="full_name"
              type="text"
              required
              maxLength={100}
              aria-invalid={Boolean(fieldErrors.full_name)}
              aria-describedby={fieldErrors.full_name ? `${nameId}-err` : undefined}
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className={`w-full px-4 py-2.5 text-sm rounded-xl border outline-none transition-colors ${
                fieldErrors.full_name
                  ? 'border-red-400 focus:border-red-400'
                  : 'border-khair-softBeige focus:border-khair-gold'
              }`}
            />
            {fieldErrors.full_name && (
              <p id={`${nameId}-err`} role="alert" className="mt-1 text-[10px] text-red-600 font-medium">
                {fieldErrors.full_name}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor={emailId} className="block text-xs font-semibold text-khair-charcoal mb-1">
                {t.emailRequired} *
              </label>
              <input
                id={emailId}
                name="email"
                type="email"
                required
                maxLength={254}
                dir="ltr"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? `${emailId}-err` : undefined}
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={`w-full px-4 py-2.5 text-sm rounded-xl border outline-none transition-colors ${
                  fieldErrors.email
                    ? 'border-red-400 focus:border-red-400'
                    : 'border-khair-softBeige focus:border-khair-gold'
                }`}
              />
              {fieldErrors.email && (
                <p id={`${emailId}-err`} role="alert" className="mt-1 text-[10px] text-red-600 font-medium">
                  {fieldErrors.email}
                </p>
              )}
            </div>
            <div>
              <label htmlFor={phoneId} className="block text-xs font-semibold text-khair-charcoal mb-1">
                {t.phoneNumber}
              </label>
              <input
                id={phoneId}
                name="phone"
                type="tel"
                maxLength={25}
                dir="ltr"
                aria-invalid={Boolean(fieldErrors.phone)}
                aria-describedby={fieldErrors.phone ? `${phoneId}-err` : undefined}
                placeholder="+91 89215 46584"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className={`w-full px-4 py-2.5 text-sm rounded-xl border outline-none transition-colors ${
                  fieldErrors.phone
                    ? 'border-red-400 focus:border-red-400'
                    : 'border-khair-softBeige focus:border-khair-gold'
                }`}
              />
              {fieldErrors.phone && (
                <p id={`${phoneId}-err`} role="alert" className="mt-1 text-[10px] text-red-600 font-medium">
                  {fieldErrors.phone}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor={subjectId} className="block text-xs font-semibold text-khair-charcoal mb-1">
              {t.subjectLabel}
            </label>
            <input
              id={subjectId}
              name="subject"
              type="text"
              maxLength={150}
              aria-invalid={Boolean(fieldErrors.subject)}
              aria-describedby={fieldErrors.subject ? `${subjectId}-err` : undefined}
              placeholder={t.subjectPlaceholder}
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              className={`w-full px-4 py-2.5 text-sm rounded-xl border outline-none transition-colors ${
                fieldErrors.subject
                  ? 'border-red-400 focus:border-red-400'
                  : 'border-khair-softBeige focus:border-khair-gold'
              }`}
            />
            {fieldErrors.subject && (
              <p id={`${subjectId}-err`} role="alert" className="mt-1 text-[10px] text-red-600 font-medium">
                {fieldErrors.subject}
              </p>
            )}
          </div>

          <div>
            <label htmlFor={messageId} className="block text-xs font-semibold text-khair-charcoal mb-1">
              {t.yourMessageLabel} *
            </label>
            <textarea
              id={messageId}
              name="message"
              rows={4}
              required
              maxLength={2000}
              aria-invalid={Boolean(fieldErrors.message)}
              aria-describedby={fieldErrors.message ? `${messageId}-err` : undefined}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className={`w-full px-4 py-2.5 text-sm rounded-xl border outline-none transition-colors ${
                fieldErrors.message
                  ? 'border-red-400 focus:border-red-400'
                  : 'border-khair-softBeige focus:border-khair-gold'
              }`}
            />
            {fieldErrors.message && (
              <p id={`${messageId}-err`} role="alert" className="mt-1 text-[10px] text-red-600 font-medium">
                {fieldErrors.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 text-sm font-semibold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-full transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5 rtl:rotate-180" />
            <span>{loading ? t.sending : t.sendMessage}</span>
          </button>
        </form>
      )}
    </div>
  );
}
