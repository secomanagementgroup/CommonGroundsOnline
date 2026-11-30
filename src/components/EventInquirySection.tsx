import { useState } from 'react';
import { CalendarHeart } from 'lucide-react';
import { EventInquiryConfirmation, EventInquiryForm } from '@/components/EventInquiryForm';

export function EventInquirySection() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <section id="inquiries" className="bg-cream-100 px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-caramel-100 text-caramel-700"><CalendarHeart className="h-6 w-6" /></div>
          <h2 className="mt-5 font-serif text-3xl font-bold text-espresso-950 sm:text-5xl">Let's Brew Something Together</h2>
          <p className="mt-4 leading-relaxed text-espresso-700/80">Planning a celebration, corporate event, or private gathering? Bring the Common Grounds experience to your next event. Tell us a little about what you're planning, and we'll be in touch!</p>
        </div>
        <div className="mx-auto mt-10 max-w-3xl">
          {submitted ? <EventInquiryConfirmation onReturn={() => { setSubmitted(false); document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' }); }} /> : <EventInquiryForm onSubmitted={() => setSubmitted(true)} />}
        </div>
      </div>
    </section>
  );
}
