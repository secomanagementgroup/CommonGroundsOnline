import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, LogOut, Search, ShieldCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { QRSharePanel } from '@/components/QRSharePanel';

const statuses = ['New', 'Contacted', 'Quote Sent', 'Booked', 'Declined'] as const;
type InquiryStatus = typeof statuses[number];
interface Inquiry { id: string; first_name: string; last_name: string; phone: string; email: string | null; event_date: string; guest_count: number; event_location: string; additional_details: string | null; status: InquiryStatus; created_at: string; }

export function AdminInquiries() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'All' | InquiryStatus>('All');
  const [eventDate, setEventDate] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => { void loadInquiries(); }, []);

  async function loadInquiries() {
    const { data, error: queryError } = await supabase.from('event_inquiries').select('*').order('created_at', { ascending: false });
    if (queryError) setError(true); else setInquiries((data || []) as Inquiry[]);
  }

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return inquiries.filter((inquiry) => {
      const haystack = `${inquiry.first_name} ${inquiry.last_name} ${inquiry.phone} ${inquiry.email || ''} ${inquiry.event_location}`.toLowerCase();
      return (!term || haystack.includes(term)) && (status === 'All' || inquiry.status === status) && (!eventDate || inquiry.event_date === eventDate);
    });
  }, [eventDate, inquiries, search, status]);

  const updateStatus = async (id: string, nextStatus: InquiryStatus) => {
    const { error: updateError } = await supabase.from('event_inquiries').update({ status: nextStatus }).eq('id', id);
    if (updateError) setError(true); else setInquiries((current) => current.map((inquiry) => inquiry.id === id ? { ...inquiry, status: nextStatus } : inquiry));
  };

  return <main className="min-h-screen bg-cream-100 px-4 py-8 sm:px-6"><div className="mx-auto max-w-6xl"><header className="flex flex-col gap-4 border-b border-cream-300 pb-6 sm:flex-row sm:items-center sm:justify-between"><div><div className="flex items-center gap-2 text-caramel-700"><ShieldCheck className="h-5 w-5" /><span className="text-xs font-bold uppercase tracking-[0.2em]">Private workspace</span></div><h1 className="mt-2 font-serif text-3xl font-bold text-espresso-950 sm:text-4xl">Event inquiries</h1><p className="mt-1 text-espresso-700/75">Review requests and keep every conversation moving.</p></div><button type="button" onClick={() => void supabase.auth.signOut()} className="inline-flex items-center gap-2 self-start rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm font-semibold text-espresso-800 transition hover:bg-cream-50"><LogOut className="h-4 w-4" /> Sign out</button></header>
    <div className="mt-6 grid gap-3 rounded-2xl border border-cream-200 bg-white p-4 sm:grid-cols-[1fr_180px_180px]"><label className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-espresso-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search inquiries" className="w-full rounded-xl border border-cream-300 bg-cream-50 py-2.5 pl-9 pr-3 text-sm text-espresso-950 outline-none focus:border-caramel-500" /></label><select value={status} onChange={(event) => setStatus(event.target.value as 'All' | InquiryStatus)} className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2.5 text-sm text-espresso-950"><option>All</option>{statuses.map((item) => <option key={item}>{item}</option>)}</select><label className="relative"><CalendarDays className="absolute left-3 top-3 h-4 w-4 text-espresso-400" /><input type="date" value={eventDate} onChange={(event) => setEventDate(event.target.value)} className="w-full rounded-xl border border-cream-300 bg-cream-50 py-2.5 pl-9 pr-3 text-sm text-espresso-950" /></label></div>
    <QRSharePanel />
    {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">Something went wrong while loading or updating inquiries.</p>}
    <div className="mt-6 space-y-4">{visible.length === 0 ? <div className="rounded-2xl border border-dashed border-cream-300 bg-white p-12 text-center text-espresso-600">No inquiries match these filters.</div> : visible.map((inquiry) => <article key={inquiry.id} className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm"><div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><div className="flex flex-wrap items-center gap-3"><h2 className="font-serif text-xl font-bold text-espresso-950">{inquiry.first_name} {inquiry.last_name}</h2><span className="rounded-full bg-caramel-100 px-2.5 py-1 text-xs font-semibold text-caramel-800">{inquiry.status}</span></div><p className="mt-2 text-sm text-espresso-700">{inquiry.phone}{inquiry.email && <> · {inquiry.email}</>}</p></div><select value={inquiry.status} onChange={(event) => void updateStatus(inquiry.id, event.target.value as InquiryStatus)} className="rounded-lg border border-cream-300 bg-cream-50 px-3 py-2 text-sm font-semibold text-espresso-900"><option disabled>Update status</option>{statuses.map((item) => <option key={item}>{item}</option>)}</select></div><div className="mt-4 grid gap-3 text-sm text-espresso-700 sm:grid-cols-3"><p><span className="block text-xs font-bold uppercase tracking-wider text-espresso-500">Event date</span>{inquiry.event_date}</p><p><span className="block text-xs font-bold uppercase tracking-wider text-espresso-500">Guests</span>{inquiry.guest_count}</p><p><span className="block text-xs font-bold uppercase tracking-wider text-espresso-500">Location</span>{inquiry.event_location}</p></div>{inquiry.additional_details && <p className="mt-4 rounded-xl bg-cream-100 p-3 text-sm leading-relaxed text-espresso-700">{inquiry.additional_details}</p>}<p className="mt-4 text-xs text-espresso-500">Submitted {new Date(inquiry.created_at).toLocaleString()}</p></article>)}</div>
  </div></main>;
}
