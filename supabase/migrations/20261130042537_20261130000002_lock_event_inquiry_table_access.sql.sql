/*
# Lock down event inquiry table access

1. Purpose
   - Removes broad default Data API privileges from the private inquiry table.
   - Ensures public visitors cannot read, update, or delete customer contact information.

2. Security changes
   - Revokes SELECT, UPDATE, and DELETE from anon.
   - Revokes DELETE from authenticated.
   - Replaces broad authenticated UPDATE access with status-only updates.
   - Removes the unused public INSERT policy because the server-side submission function uses service_role.
   - Preserves administrator SELECT and status UPDATE access.
   - Preserves service-role notification timestamp updates.

3. Important notes
   - The existing orders and payment tables are not modified.
   - The public inquiry experience continues through the validated edge function.
*/

REVOKE SELECT, UPDATE, DELETE ON public.event_inquiries FROM anon;
REVOKE DELETE ON public.event_inquiries FROM authenticated;
REVOKE UPDATE ON public.event_inquiries FROM authenticated;
GRANT UPDATE (status) ON public.event_inquiries TO authenticated;

DROP POLICY IF EXISTS "Anyone can submit event inquiries" ON public.event_inquiries;
