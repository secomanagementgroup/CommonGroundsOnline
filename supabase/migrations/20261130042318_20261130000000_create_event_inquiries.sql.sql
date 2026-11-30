/*
# Create secure event inquiries

1. Purpose
   - Adds a dedicated intake table for mobile coffee and matcha catering requests.
   - Keeps event inquiries separate from customer orders and payment records.

2. New Table: `event_inquiries`
   - `id` (uuid) — unique inquiry identifier.
   - `first_name` (text) — prospective client first name.
   - `last_name` (text) — prospective client last name.
   - `phone` (text) — required contact phone number.
   - `email` (text) — optional contact email address.
   - `event_date` (date) — requested event date.
   - `guest_count` (integer) — approximate positive guest count.
   - `event_location` (text) — event city or location.
   - `additional_details` (text) — optional event notes and requests.
   - `status` (text) — New, Contacted, Quote Sent, Booked, or Declined; defaults to New.
   - `created_at` (timestamptz) — submission timestamp.
   - `notification_sent_at` (timestamptz) — server-side notification timestamp.

3. Security
   - Enables row-level security.
   - Public visitors may insert inquiries only.
   - Only the approved administrator email may read and update inquiries after signing in.
   - Public visitors and non-admin accounts cannot read, update, or delete inquiry records.
   - Grants are limited to the operations used by the public form, administrator area, and server-side notification function.

4. Integrity
   - Database checks enforce non-empty names, phone, location, future-or-today event dates, positive guest counts, and allowed statuses.
   - Indexes support newest-first display, event-date filtering, and status filtering.

5. Notes
   - The administrator account is restricted to commongrounds.cafeco@gmail.com through the row policies.
   - Email delivery is intentionally handled by a server-side function so provider credentials never reach the browser.
*/

CREATE TABLE IF NOT EXISTS public.event_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL CHECK (length(btrim(first_name)) > 0),
  last_name text NOT NULL CHECK (length(btrim(last_name)) > 0),
  phone text NOT NULL CHECK (length(btrim(phone)) >= 10),
  email text,
  event_date date NOT NULL CHECK (event_date >= current_date),
  guest_count integer NOT NULL CHECK (guest_count > 0),
  event_location text NOT NULL CHECK (length(btrim(event_location)) > 0),
  additional_details text,
  status text NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Quote Sent', 'Booked', 'Declined')),
  created_at timestamptz NOT NULL DEFAULT now(),
  notification_sent_at timestamptz
);

ALTER TABLE public.event_inquiries ENABLE ROW LEVEL SECURITY;

GRANT INSERT (first_name, last_name, phone, email, event_date, guest_count, event_location, additional_details)
  ON public.event_inquiries TO anon, authenticated;
GRANT SELECT, UPDATE (status) ON public.event_inquiries TO authenticated;
GRANT SELECT, UPDATE (notification_sent_at) ON public.event_inquiries TO service_role;

DROP POLICY IF EXISTS "Anyone can submit event inquiries" ON public.event_inquiries;
CREATE POLICY "Anyone can submit event inquiries"
  ON public.event_inquiries FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Administrator can view event inquiries" ON public.event_inquiries;
CREATE POLICY "Administrator can view event inquiries"
  ON public.event_inquiries FOR SELECT
  TO authenticated
  USING (lower(coalesce(auth.jwt() ->> 'email', '')) = 'commongrounds.cafeco@gmail.com');

DROP POLICY IF EXISTS "Administrator can update inquiry status" ON public.event_inquiries;
CREATE POLICY "Administrator can update inquiry status"
  ON public.event_inquiries FOR UPDATE
  TO authenticated
  USING (lower(coalesce(auth.jwt() ->> 'email', '')) = 'commongrounds.cafeco@gmail.com')
  WITH CHECK (lower(coalesce(auth.jwt() ->> 'email', '')) = 'commongrounds.cafeco@gmail.com');

DROP POLICY IF EXISTS "Service role can mark notifications sent" ON public.event_inquiries;
CREATE POLICY "Service role can mark notifications sent"
  ON public.event_inquiries FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS event_inquiries_created_at_idx
  ON public.event_inquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS event_inquiries_event_date_idx
  ON public.event_inquiries (event_date);
CREATE INDEX IF NOT EXISTS event_inquiries_status_idx
  ON public.event_inquiries (status);
