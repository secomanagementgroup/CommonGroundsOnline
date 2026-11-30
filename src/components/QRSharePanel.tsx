import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Clipboard, Download, QrCode } from 'lucide-react';

interface ShareCode {
  id: 'inquiries' | 'menu';
  label: string;
  description: string;
  hash: string;
}

const shareCodes: ShareCode[] = [
  {
    id: 'inquiries',
    label: 'Event Inquiry',
    description: 'Share this code with clients who want to ask about catering.',
    hash: '#inquiries',
  },
  {
    id: 'menu',
    label: 'Order Menu',
    description: 'Send guests straight to the drinks and ordering menu.',
    hash: '#menu',
  },
];

function getSiteUrl(hash: string): string {
  return `${window.location.origin}${window.location.pathname}${hash}`;
}

export function QRSharePanel() {
  const [images, setImages] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState<string | null>(null);
  const urls = useMemo(() => Object.fromEntries(shareCodes.map((code) => [code.id, getSiteUrl(code.hash)])), []);

  useEffect(() => {
    let active = true;
    void Promise.all(shareCodes.map(async (code) => {
      const image = await QRCode.toDataURL(urls[code.id], {
        width: 320,
        margin: 2,
        color: { dark: '#2a1710', light: '#fffdf8' },
      });
      return [code.id, image] as const;
    })).then((entries) => {
      if (active) setImages(Object.fromEntries(entries));
    });
    return () => { active = false; };
  }, [urls]);

  const copyUrl = async (id: string, url: string) => {
    await navigator.clipboard.writeText(url);
    setCopied(id);
    window.setTimeout(() => setCopied((current) => current === id ? null : current), 1800);
  };

  const download = (code: ShareCode) => {
    const image = images[code.id];
    if (!image) return;
    const link = document.createElement('a');
    link.href = image;
    link.download = `common-grounds-${code.id}-qr.png`;
    link.click();
  };

  return (
    <section className="mt-6 rounded-2xl border border-cream-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-caramel-100 text-caramel-700"><QrCode className="h-5 w-5" /></div>
        <div><h2 className="font-serif text-xl font-bold text-espresso-950">Share Common Grounds</h2><p className="mt-1 text-sm text-espresso-700/75">Download or copy a link to share your menu and catering inquiry form.</p></div>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {shareCodes.map((code) => (
          <article key={code.id} className="rounded-2xl border border-cream-200 bg-cream-50 p-4 sm:flex sm:items-center sm:gap-5">
            <div className="mx-auto flex h-44 w-44 shrink-0 items-center justify-center rounded-xl bg-white p-2 sm:mx-0"><img src={images[code.id]} alt={`${code.label} QR code`} className="h-full w-full" /></div>
            <div className="mt-4 min-w-0 sm:mt-0"><h3 className="font-semibold text-espresso-950">{code.label}</h3><p className="mt-1 text-sm leading-relaxed text-espresso-700/75">{code.description}</p><p className="mt-3 truncate rounded-lg bg-white px-3 py-2 text-xs text-espresso-600" title={urls[code.id]}>{urls[code.id]}</p><div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => void copyUrl(code.id, urls[code.id])} className="inline-flex items-center gap-1.5 rounded-lg border border-cream-300 bg-white px-3 py-2 text-xs font-semibold text-espresso-800 transition hover:bg-cream-100">{copied === code.id ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Clipboard className="h-3.5 w-3.5" />}{copied === code.id ? 'Copied' : 'Copy link'}</button><button type="button" onClick={() => download(code)} disabled={!images[code.id]} className="inline-flex items-center gap-1.5 rounded-lg bg-espresso-950 px-3 py-2 text-xs font-semibold text-cream-50 transition hover:bg-espresso-800 disabled:opacity-50"><Download className="h-3.5 w-3.5" /> Download</button></div></div>
          </article>
        ))}
      </div>
    </section>
  );
}
