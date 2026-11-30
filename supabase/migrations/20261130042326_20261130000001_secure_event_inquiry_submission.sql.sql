/*
# Secure event inquiry submission

1. Purpose
   - Moves public inquiry creation behind the server-side submission function.
   - Prevents anonymous callers from directly using the table as a read or write API.

2. Security changes
   - Removes anonymous and authenticated INSERT access from `event_inquiries`.
   - Grants INSERT to `service_role` for the validated server-side function.
   - Keeps administrator SELECT and status UPDATE policies unchanged.

3. Important notes
   - The public form still requires no account.
   - The server-side function performs the same validation before saving.
   - Existing orders and payment records are not modified.
*/

REVOKE INSERT ON public.event_inquiries FROM anon, authenticated;
GRANT INSERT ON public.event_inquiries TO service_role;
