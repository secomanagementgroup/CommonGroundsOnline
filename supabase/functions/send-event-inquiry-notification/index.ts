import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey" };
function response(body: unknown, status = 200) { return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } }); }

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });
  try {
    const expectedAuthorization = `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`;
    if (req.headers.get("Authorization") !== expectedAuthorization) return response({ error: "Unauthorized." }, 401);
    const { inquiryId } = await req.json();
    if (typeof inquiryId !== "string") return response({ error: "Invalid request." }, 400);
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: inquiry, error: queryError } = await supabase.from("event_inquiries").select("*").eq("id", inquiryId).maybeSingle();
    if (queryError || !inquiry) return response({ error: "Inquiry not found." }, 404);

    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!apiKey) { console.warn("RESEND_API_KEY is not configured; inquiry was saved without email notification."); return response({ sent: false }); }
    const emailResponse = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: "Common Grounds Events <onboarding@resend.dev>", to: ["commongrounds.cafeco@gmail.com"], subject: `New event inquiry from ${inquiry.first_name} ${inquiry.last_name}`, text: [`Name: ${inquiry.first_name} ${inquiry.last_name}`, `Phone: ${inquiry.phone}`, `Email: ${inquiry.email || "Not provided"}`, `Event date: ${inquiry.event_date}`, `Guest count: ${inquiry.guest_count}`, `Location: ${inquiry.event_location}`, `Details: ${inquiry.additional_details || "None provided"}`].join("\n") }) });
    if (!emailResponse.ok) { console.error("notification provider rejected email", await emailResponse.text()); return response({ sent: false }); }
    await supabase.from("event_inquiries").update({ notification_sent_at: new Date().toISOString() }).eq("id", inquiryId);
    return response({ sent: true });
  } catch (error) { console.error("event inquiry notification failed", error); return response({ error: "Notification failed." }, 500); }
});
