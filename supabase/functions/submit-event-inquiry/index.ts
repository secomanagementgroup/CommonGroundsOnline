import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey" };
const emailPattern = /^\S+@\S+\.\S+$/;

function response(body: unknown, status = 200) { return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } }); }

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });
  try {
    const body = await req.json();
    const firstName = typeof body.firstName === "string" ? body.firstName.trim() : "";
    const lastName = typeof body.lastName === "string" ? body.lastName.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const email = body.email === null || body.email === undefined ? null : String(body.email).trim();
    const eventDate = typeof body.eventDate === "string" ? body.eventDate : "";
    const guestCount = Number(body.guestCount);
    const eventLocation = typeof body.eventLocation === "string" ? body.eventLocation.trim() : "";
    const additionalDetails = body.additionalDetails === null || body.additionalDetails === undefined ? null : String(body.additionalDetails).trim();
    const today = new Date().toISOString().slice(0, 10);

    if (!firstName || !lastName || phone.replace(/\D/g, "").length < 10 || !eventDate || eventDate < today || !Number.isInteger(guestCount) || guestCount < 1 || !eventLocation || (email && !emailPattern.test(email))) return response({ error: "Please check the inquiry details and try again." }, 400);

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: inquiry, error } = await supabase.from("event_inquiries").insert({ first_name: firstName, last_name: lastName, phone, email, event_date: eventDate, guest_count: guestCount, event_location: eventLocation, additional_details: additionalDetails }).select("id").maybeSingle();
    if (error || !inquiry) { console.error("event inquiry insert failed", error); return response({ error: "Could not save the inquiry." }, 500); }

    const notificationUrl = `${Deno.env.get("SUPABASE_URL")}/functions/v1/send-event-inquiry-notification`;
    fetch(notificationUrl, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}` }, body: JSON.stringify({ inquiryId: inquiry.id }) }).catch((notificationError) => console.error("event inquiry notification failed", notificationError));
    return response({ id: inquiry.id });
  } catch (error) { console.error("event inquiry submission failed", error); return response({ error: "Could not save the inquiry." }, 500); }
});
