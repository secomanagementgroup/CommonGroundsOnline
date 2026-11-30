# Project memory

## Product intent & audience

- Common Grounds Coffee mobile-friendly landing page with product ordering, customizable milk/quantity options, running order tab, and Square payment integration.
- Expanding to include Event Inquiry feature for mobile coffee and matcha catering services.
- Audience: regular coffee customers (ordering) and prospective catering clients (event inquiries).
- No account creation or booking commitment required for inquiries; no payment to submit inquiry.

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

## Decisions, constraints & rationale

- Event inquiries kept in a separate table/collection from regular orders.
- Inquiry fields: unique ID, first/last name, phone, email (optional), event date, guest count, location, additional details (optional), submission timestamp, status (default "New").
- Inquiry statuses: New, Contacted, Quote Sent, Booked, Declined.
- Public users can only submit inquiries; cannot view, edit, or retrieve existing records.
- Server-side validation required in addition to client-side checks.
- Admin area is password-protected and separate from public ordering experience; supports view, search (name/phone/email/location), filter (status, event date), and status updates.
- New inquiry triggers admin email notification; inquiry still saved if email delivery fails.
- Must not disrupt existing menu, ordering, checkout, or payment functionality.
- Reuse existing components and infrastructure wherever possible.

## Open questions & assumptions

- Which email address should receive new event inquiry notifications?
- Single admin account or multiple administrator accounts?
- Preferred email delivery service, or use existing server-side infrastructure?
- Specific backend/database and auth implementation details not yet confirmed.