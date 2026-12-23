'use client';

import { useState, useEffect, useId } from 'react';
import { AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { Department } from '@/types';
import {
  EMAIL_REGEX,
  PHONE_REGEX,
  getKolkataTodayIso,
  normalizeLocalizedDigits,
} from './formUtils';
import {
  Clock,
  User,
  Phone,
  Mail,
  Building,
  CheckCircle2,
  AlertCircle,
  Stethoscope,
} from 'lucide-react';

interface AppointmentFormProps {
  locale: AppLocale;
  departments: Department[];
  defaultDepartmentSlug?: string;
  defaultDepartmentId?: string;
  doctorName?: string;
}

export default function AppointmentForm({
  locale,
  departments,
  defaultDepartmentSlug,
  defaultDepartmentId,
  doctorName,
}: AppointmentFormProps) {
  const t = getUITranslations(locale);
  const idPrefix = useId();

  const defaultDept = departments.find(
    (d) =>
      (Boolean(defaultDepartmentId) && d.id === defaultDepartmentId) ||
      (Boolean(defaultDepartmentSlug) &&
        (d.slug === defaultDepartmentSlug || d.id === defaultDepartmentSlug))
  );

  const [formData, setFormData] = useState({
    patient_name: '',
    phone: '',
    email: '',
    department_id: defaultDept?.id || '',
    preferred_date: '',
    preferred_time: 'Morning (09:00 AM - 01:00 PM)',
    message: '',
    website: '', // Honeypot anti-spam field
  });

  const [minDate, setMinDate] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [successRef, setSuccessRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Compute Asia/Kolkata "today" on the client after mount to avoid SSR hydration mismatch
  useEffect(() => {
    setMinDate(getKolkataTodayIso());
  }, []);

  const doctorPrefix = doctorName ? `Preferred doctor: ${doctorName}` : '';
  const maxMessageLength = doctorPrefix
    ? Math.max(100, 1000 - doctorPrefix.length - 1)
    : 1000;

  const mapServerFieldError = (field: string, issue?: { code?: string; message?: string }) => {
    switch (field) {
      case 'patient_name':
        return issue?.code === 'too_big' ? t.errNameMax : t.errNameMin;
      case 'phone':
        return t.errPhoneInvalid;
      case 'email':
        return t.errEmailInvalid;
      case 'department_id':
        return t.errDepartmentInvalid;
      case 'preferred_date':
        return issue?.message?.toLowerCase().includes('past')
          ? t.errDatePast
          : t.errDateRequired;
      case 'preferred_time':
        return t.errTimeInvalid;
      case 'message':
        return t.errMessageMax;
      default:
        return t.errorMessage;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setFieldErrors({});

    const trimmedName = formData.patient_name.trim();
    const normalizedPhone = normalizeLocalizedDigits(formData.phone).trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();
    const todayIst = minDate || getKolkataTodayIso();

    const errors: Record<string, string> = {};
    if (trimmedName.length < 2) {
      errors.patient_name = t.errNameMin;
    } else if (trimmedName.length > 100) {
      errors.patient_name = t.errNameMax;
    }

    if (!PHONE_REGEX.test(normalizedPhone)) {
      errors.phone = t.errPhoneInvalid;
    }

    if (trimmedEmail && (trimmedEmail.length > 254 || !EMAIL_REGEX.test(trimmedEmail))) {
      errors.email = t.errEmailInvalid;
    }

    if (!formData.preferred_date || !/^\d{4}-\d{2}-\d{2}$/.test(formData.preferred_date)) {
      errors.preferred_date = t.errDateRequired;
    } else if (formData.preferred_date < todayIst) {
      errors.preferred_date = t.errDatePast;
    }

    if (trimmedMessage.length > maxMessageLength) {
      errors.message = t.errMessageMax;
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setErrorMsg(t.errValidationSummary);
      setLoading(false);
      return;
    }

    const composedMessage = doctorPrefix
      ? trimmedMessage
        ? `${doctorPrefix}\n${trimmedMessage}`
        : doctorPrefix
      : trimmedMessage;

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          patient_name: trimmedName,
          phone: normalizedPhone,
          email: trimmedEmail,
          message: composedMessage.slice(0, 1000),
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

      setSuccessRef(data.reference_no);
      setFormData({
        patient_name: '',
        phone: '',
        email: '',
        department_id: defaultDept?.id || '',
        preferred_date: '',
        preferred_time: 'Morning (09:00 AM - 01:00 PM)',
        message: '',
        website: '',
      });
    } catch {
      setErrorMsg(t.errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const nameId = `${idPrefix}-name`;
  const phoneId = `${idPrefix}-phone`;
  const emailId = `${idPrefix}-email`;
  const deptId = `${idPrefix}-dept`;
  const dateId = `${idPrefix}-date`;
  const timeId = `${idPrefix}-time`;
  const messageId = `${idPrefix}-message`;

  return (
    <div className="bg-white rounded-2xl p-6 sm:p-9 border border-khair-softBeige shadow-sm relative overflow-hidden text-khair-charcoal">

      {successRef ? (
        <div className="py-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-khair-deepForest">
            {t.successTitle}
          </h3>
          <p className="text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
            {t.successMessage}
            <span className="font-mono font-bold text-khair-deepForest bg-khair-warmIvory px-2 py-0.5 rounded border border-khair-gold/40">
              {successRef}
            </span>
          </p>
          <p className="text-xs text-gray-500 max-w-md mx-auto">{t.successFollowup}</p>
          <div className="pt-4">
            <button
              type="button"
              onClick={() => setSuccessRef(null)}
              className="px-6 py-2.5 text-xs font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige rounded-full border border-khair-gold/40 transition-colors cursor-pointer"
            >
              {t.bookAnotherAppointment}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* Honeypot field hidden from human users */}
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

          <div className="space-y-1.5">
            <span className="text-[11px] font-bold tracking-widest uppercase text-khair-botanical">
              {t.consultationBooking}
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-khair-deepForest">
              {t.consultationCTA}
            </h3>
            {doctorName && (
              <div className="pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-khair-warmIvory border border-khair-gold/40 text-xs font-medium text-khair-deepForest">
                  <Stethoscope className="w-3.5 h-3.5 text-khair-goldDark flex-shrink-0" aria-hidden="true" />
                  <span className="text-khair-botanical">{t.preferredDoctorLabel}:</span>
                  <span className="font-semibold">{doctorName}</span>
                </span>
              </div>
            )}
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-3"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor={nameId}
                className="block text-xs font-semibold text-khair-charcoal mb-1.5"
              >
                {t.fullName} *
              </label>
              <div className="relative">
                <input
                  id={nameId}
                  name="patient_name"
                  type="text"
                  required
                  maxLength={100}
                  aria-invalid={Boolean(fieldErrors.patient_name)}
                  aria-describedby={fieldErrors.patient_name ? `${nameId}-err` : undefined}
                  placeholder={t.fullName}
                  value={formData.patient_name}
                  onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
                  className={`w-full px-4 py-3 text-sm rounded-xl border focus:ring-1 outline-none transition-colors pl-10 rtl:pl-4 rtl:pr-10 ${
                    fieldErrors.patient_name
                      ? 'border-red-400 focus:border-red-400 focus:ring-red-200'
                      : 'border-khair-softBeige focus:border-khair-gold focus:ring-khair-gold'
                  }`}
                />
                <User
                  className="w-4 h-4 text-gray-400 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-3.5 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
              {fieldErrors.patient_name && (
                <p id={`${nameId}-err`} role="alert" className="mt-1 text-[10px] text-red-600 font-medium">
                  {fieldErrors.patient_name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={phoneId}
                className="block text-xs font-semibold text-khair-charcoal mb-1.5"
              >
                {t.phoneNumber} *
              </label>
              <div className="relative">
                <input
                  id={phoneId}
                  name="phone"
                  type="tel"
                  required
                  maxLength={25}
                  dir="ltr"
                  aria-invalid={Boolean(fieldErrors.phone)}
                  aria-describedby={fieldErrors.phone ? `${phoneId}-err` : undefined}
                  placeholder="+91 89215 46584"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className={`w-full px-4 py-3 text-sm rounded-xl border focus:ring-1 outline-none transition-colors pl-10 rtl:pl-4 rtl:pr-10 ${
                    fieldErrors.phone
                      ? 'border-red-400 focus:border-red-400 focus:ring-red-200'
                      : 'border-khair-softBeige focus:border-khair-gold focus:ring-khair-gold'
                  }`}
                />
                <Phone
                  className="w-4 h-4 text-gray-400 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-3.5 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
              {fieldErrors.phone && (
                <p id={`${phoneId}-err`} role="alert" className="mt-1 text-[10px] text-red-600 font-medium">
                  {fieldErrors.phone}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={emailId}
                className="block text-xs font-semibold text-khair-charcoal mb-1.5"
              >
                {t.emailAddress}
              </label>
              <div className="relative">
                <input
                  id={emailId}
                  name="email"
                  type="email"
                  maxLength={254}
                  dir="ltr"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? `${emailId}-err` : undefined}
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={`w-full px-4 py-3 text-sm rounded-xl border focus:ring-1 outline-none transition-colors pl-10 rtl:pl-4 rtl:pr-10 ${
                    fieldErrors.email
                      ? 'border-red-400 focus:border-red-400 focus:ring-red-200'
                      : 'border-khair-softBeige focus:border-khair-gold focus:ring-khair-gold'
                  }`}
                />
                <Mail
                  className="w-4 h-4 text-gray-400 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-3.5 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
              {fieldErrors.email && (
                <p id={`${emailId}-err`} role="alert" className="mt-1 text-[10px] text-red-600 font-medium">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={deptId}
                className="block text-xs font-semibold text-khair-charcoal mb-1.5"
              >
                {t.selectDepartment}
              </label>
              <div className="relative">
                <select
                  id={deptId}
                  name="department_id"
                  aria-invalid={Boolean(fieldErrors.department_id)}
                  aria-describedby={fieldErrors.department_id ? `${deptId}-err` : undefined}
                  value={formData.department_id}
                  onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                  className={`w-full px-4 py-3 text-sm rounded-xl border focus:ring-1 outline-none bg-white transition-colors pl-10 rtl:pl-4 rtl:pr-10 ${
                    fieldErrors.department_id
                      ? 'border-red-400 focus:border-red-400 focus:ring-red-200'
                      : 'border-khair-softBeige focus:border-khair-gold focus:ring-khair-gold'
                  }`}
                >
                  <option value="">{t.generalConsultation}</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
                <Building
                  className="w-4 h-4 text-gray-400 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-3.5 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
              {fieldErrors.department_id && (
                <p id={`${deptId}-err`} role="alert" className="mt-1 text-[10px] text-red-600 font-medium">
                  {fieldErrors.department_id}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={dateId}
                className="block text-xs font-semibold text-khair-charcoal mb-1.5"
              >
                {t.preferredDate} *
              </label>
              <input
                id={dateId}
                name="preferred_date"
                type="date"
                required
                min={minDate || undefined}
                aria-invalid={Boolean(fieldErrors.preferred_date)}
                aria-describedby={fieldErrors.preferred_date ? `${dateId}-err` : undefined}
                value={formData.preferred_date}
                onChange={(e) => setFormData({ ...formData, preferred_date: e.target.value })}
                className={`w-full px-4 py-3 text-sm rounded-xl border focus:ring-1 outline-none transition-colors bg-white ${
                  fieldErrors.preferred_date
                    ? 'border-red-400 focus:border-red-400 focus:ring-red-200'
                    : 'border-khair-softBeige focus:border-khair-gold focus:ring-khair-gold'
                }`}
              />
              {fieldErrors.preferred_date && (
                <p id={`${dateId}-err`} role="alert" className="mt-1 text-[10px] text-red-600 font-medium">
                  {fieldErrors.preferred_date}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={timeId}
                className="block text-xs font-semibold text-khair-charcoal mb-1.5"
              >
                {t.preferredTime}
              </label>
              <div className="relative">
                <select
                  id={timeId}
                  name="preferred_time"
                  aria-invalid={Boolean(fieldErrors.preferred_time)}
                  aria-describedby={fieldErrors.preferred_time ? `${timeId}-err` : undefined}
                  value={formData.preferred_time}
                  onChange={(e) => setFormData({ ...formData, preferred_time: e.target.value })}
                  className={`w-full px-4 py-3 text-sm rounded-xl border focus:ring-1 outline-none bg-white transition-colors pl-10 rtl:pl-4 rtl:pr-10 ${
                    fieldErrors.preferred_time
                      ? 'border-red-400 focus:border-red-400 focus:ring-red-200'
                      : 'border-khair-softBeige focus:border-khair-gold focus:ring-khair-gold'
                  }`}
                >
                  <option value="Morning (09:00 AM - 01:00 PM)">{t.slotMorning}</option>
                  <option value="Afternoon (02:00 PM - 05:00 PM)">{t.slotAfternoon}</option>
                  <option value="Evening (05:00 PM - 07:00 PM)">{t.slotEvening}</option>
                </select>
                <Clock
                  className="w-4 h-4 text-gray-400 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-3.5 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
              {fieldErrors.preferred_time && (
                <p id={`${timeId}-err`} role="alert" className="mt-1 text-[10px] text-red-600 font-medium">
                  {fieldErrors.preferred_time}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor={messageId}
              className="block text-xs font-semibold text-khair-charcoal mb-1.5"
            >
              {t.notesOrMessage}
            </label>
            <textarea
              id={messageId}
              name="message"
              rows={3}
              maxLength={maxMessageLength}
              aria-invalid={Boolean(fieldErrors.message)}
              aria-describedby={fieldErrors.message ? `${messageId}-err` : undefined}
              placeholder={t.notesPlaceholder}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className={`w-full px-4 py-3 text-sm rounded-xl border focus:ring-1 outline-none transition-colors ${
                fieldErrors.message
                  ? 'border-red-400 focus:border-red-400 focus:ring-red-200'
                  : 'border-khair-softBeige focus:border-khair-gold focus:ring-khair-gold'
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
            className="w-full py-3.5 text-sm font-semibold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-full transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            {loading ? <span>{t.submitting}</span> : <span>{t.submitAppointment}</span>}
          </button>
        </form>
      )}
    </div>
  );
}
