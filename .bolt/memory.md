# Project memory

## Product intent & audience

- Common Grounds Coffee mobile-friendly landing page with product ordering, customizable milk/quantity options, running order tab, and Square payment integration.
- Event Inquiry feature for mobile coffee and matcha catering services.
- Audience: regular coffee customers (ordering) and prospective catering clients (event inquiries).
- No account creation or booking commitment required for inquiries; no payment to submit inquiry.
- Admin-side QR code sharing panel with two codes: one for Event Inquiry, one for Order Menu (links directly to ordering menu).

## Brand personality & voice

- Warm, welcoming, approachable coffee shop tone.
- Friendly conversational copy (e.g., "Let's Brew Something Together", "brewing something special with you").
- Clean, modern, minimalist aesthetic.

## Visual design & UX direction

- Color palette: white, cream, warm neutral browns.
- Fully responsive across mobile and desktop.
- Built with vite-react, Tailwind CSS, React hooks, Lucide React icons; `@/` path alias maps to `src/`.
- Existing site has menu, cart/order tab, checkout, and payment flows to preserve.
- Event inquiry form uses inline validation messages, US phone auto-formatting, date picker blocking past dates, positive whole-number guest count.
- Confirmation view with "Return to Menu" button shown only after successful DB save.
- Admin QR panel: two labeled QR codes (Event Inquiry, Order Menu) with visible share link and copy option per code; download option for print/save; branded to match cream/white/brown palette.

## Decisions, constraints & rationale

- Order Menu QR code links directly to the ordering menu (not the top of the page).
- Event inquiries kept in a separate table/collection from regular orders.
- Inquiry fields: unique ID, first/last name, phone, email (optional), event date, guest count, location, additional details (optional), submission timestamp, status (default "New").
- Inquiry statuses: New, Contacted, Quote Sent, Booked, Declined.
- Public users can only submit inquiries; cannot view, edit, or retrieve existing records.
- Server-side validation required in addition to client-side checks.
- Admin area is password-protected and separate from public ordering experience; supports view, search (name/phone/email/location), filter (status, event date), status updates, and QR sharing.
- New inquiry triggers admin email notification; inquiry still saved if email delivery fails.
- Email delivery service: Resend; server-side secret `RESEND_API_KEY` required (managed via Bolt Cloud Secrets, never in client code or `.env`).
- Admin notification recipient: `commongrounds.cafeco@gmail.com`.
- Currently using Resend's temporary/sandbox sender address for testing; production should verify a Common Grounds domain in Resend for reliable delivery.
- QR codes must remain valid when site is published at its permanent address; links must work on mobile and desktop.
- Must not disrupt existing menu, ordering, checkout, payment, inquiry form, or admin tools.

## Open questions & assumptions

- Single admin account or multiple administrator accounts?
- Specific backend/database and auth implementation details not yet confirmed.
- When to transition from Resend sandbox sender to verified Common Grounds domain (e.g., `events@yourdomain.com`).