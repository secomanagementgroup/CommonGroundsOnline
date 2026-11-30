import { useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatPhoneNumber } from '@/lib/utils';

interface EventInquiryFormProps {
  onSubmitted: () => void;
}

interface FormValues {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  eventDate: string;
  guestCount: string;
  eventLocation: string;
  additionalDetails: string;
}

type FieldErrors = Partial<Record<keyof FormValues, string>>;

const initialValues: FormValues = {
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  eventDate: '',
  guestCount: '',
  eventLocation: '',
  additionalDetails: '',
};

function getToday() {
  return new Date().toISOString().split('T')[0];
}

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.firstName.trim()) errors.firstName = 'Please enter your first name.';
  if (!values.lastName.trim()) errors.lastName = 'Please enter your last name.';
  if (values.phone.replace(/\D/g, '').length < 10) errors.phone = 'Please enter a valid phone number.';
  if (values.email && !/^\S+@\S+\.\S+$/.test(values.email)) errors.email = 'Please enter a valid email address.';
  if (!values.eventDate) errors.eventDate = 'Please choose an event date.';
  if (values.eventDate && values.eventDate < getToday()) errors.eventDate = 'Please choose today or a future date.';
  if (!/^\d+$/.test(values.guestCount) || Number(values.guestCount) < 1) errors.guestCount = 'Enter a positive whole number.';
  if (!values.eventLocation.trim()) errors.eventLocation = 'Please enter the event location or city.';
  return errors;
}

export function EventInquiryForm({ onSubmitted }: EventInquiryFormProps) {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'error'>('idle');

  const update = (field: keyof FormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus('submitting');
    try {
      const { error } = await supabase.functions.invoke('submit-event-inquiry', {
        body: {
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          phone: values.phone.trim(),
          email: values.email.trim() || null,
          eventDate: values.eventDate,
          guestCount: Number(values.guestCount),
          eventLocation: values.eventLocation.trim(),
          additionalDetails: values.additionalDetails.trim() || null,
        },
      });
      if (error) throw error;
      onSubmitted();
    } catch {
      setStatus('error');
    }
  };

  const fieldClass = (field: keyof FormValues) =>
    `w-full rounded-xl border bg-cream-50 px-4 py-3 text-espresso-950 outline-none transition placeholder:text-espresso-400 focus:border-caramel-500 focus:ring-2 focus:ring-caramel-200 ${errors[field] ? 'border-red-400' : 'border-cream-300'}`;

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border border-cream-200 bg-white p-5 shadow-sm sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="First Name" error={errors.firstName}>
          <input className={fieldClass('firstName')} value={values.firstName} onChange={(event) => update('firstName', event.target.value)} autoComplete="given-name" />
        </Field>
        <Field label="Last Name" error={errors.lastName}>
          <input className={fieldClass('lastName')} value={values.lastName} onChange={(event) => update('lastName', event.target.value)} autoComplete="family-name" />
        </Field>
        <Field label="Phone Number" error={errors.phone}>
          <input className={fieldClass('phone')} value={values.phone} onChange={(event) => update('phone', formatPhoneNumber(event.target.value))} type="tel" autoComplete="tel" />
        </Field>
        <Field label="Email Address" optional error={errors.email}>
          <input className={fieldClass('email')} value={values.email} onChange={(event) => update('email', event.target.value)} type="email" autoComplete="email" />
        </Field>
        <Field label="Event Date" error={errors.eventDate}>
          <input className={fieldClass('eventDate')} value={values.eventDate} onChange={(event) => update('eventDate', event.target.value)} type="date" min={getToday()} />
        </Field>
        <Field label="Approximate Guest Count" error={errors.guestCount}>
          <input className={fieldClass('guestCount')} value={values.guestCount} onChange={(event) => update('guestCount', event.target.value.replace(/\D/g, ''))} type="number" min="1" step="1" inputMode="numeric" />
        </Field>
        <Field label="Event Location / City" error={errors.eventLocation}>
          <input className={fieldClass('eventLocation')} value={values.eventLocation} onChange={(event) => update('eventLocation', event.target.value)} autoComplete="address-level2" />
        </Field>
        <Field label="Additional Event Details" optional error={errors.additionalDetails} className="sm:col-span-2">
          <textarea className={`${fieldClass('additionalDetails')} min-h-32 resize-y`} value={values.additionalDetails} onChange={(event) => update('additionalDetails', event.target.value)} placeholder="Tell us a little about your event, special requests, or anything else you'd like us to know." />
        </Field>
      </div>

      {status === 'error' && (
        <div className="mt-5 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>We couldn't send your inquiry right now. Please try again.</span>
        </div>
      )}

      <button type="submit" disabled={status === 'submitting'} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-espresso-950 px-6 py-3.5 font-semibold text-cream-50 transition hover:bg-espresso-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
        {status === 'submitting' ? <><Loader2 className="h-5 w-5 animate-spin" /> Sending inquiry…</> : <>Submit Event Inquiry <ArrowRight className="h-4 w-4" /></>}
      </button>
    </form>
  );
}

interface FieldProps {
  label: string;
  optional?: boolean;
  error?: string;
  className?: string;
  children: React.ReactNode;
}

function Field({ label, optional, error, className = '', children }: FieldProps) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-sm font-semibold text-espresso-900">{label}{optional && <span className="ml-1 font-normal text-espresso-500">(optional)</span>}</label>
      {children}
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function EventInquiryConfirmation({ onReturn }: { onReturn: () => void }) {
  return (
    <div className="rounded-3xl border border-cream-200 bg-white p-8 text-center shadow-sm sm:p-12">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-caramel-100 text-caramel-700"><CheckCircle2 className="h-8 w-8" /></div>
      <h3 className="mt-6 font-serif text-3xl font-bold text-espresso-950">Thanks for reaching out!</h3>
      <p className="mx-auto mt-4 max-w-xl leading-relaxed text-espresso-700/80">We're excited to hear about your upcoming event. A member of the Common Grounds team will be in touch soon to discuss availability, menu options, and pricing.</p>
      <p className="mt-4 font-medium text-espresso-800">We look forward to brewing something special with you!</p>
      <button type="button" onClick={onReturn} className="mt-8 rounded-xl bg-espresso-950 px-6 py-3.5 font-semibold text-cream-50 transition hover:bg-espresso-800">Return to Menu</button>
    </div>
  );
}
