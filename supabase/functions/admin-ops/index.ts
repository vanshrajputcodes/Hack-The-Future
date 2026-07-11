import { createClient } from "npm:@supabase/supabase-js@2";

const ADMIN_SECRET = "@Vansh407";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-admin-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } }
);

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const secret = req.headers.get("x-admin-secret");
  if (secret !== ADMIN_SECRET) return json({ error: "Unauthorized" }, 401);

  let payload: any = {};
  try { payload = await req.json(); } catch { /* noop */ }
  const action = payload.action as string;

  try {
    switch (action) {
      case "list_users": {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(500);
        if (error) throw error;
        return json({ users: data });
      }
      case "list_plans": {
        const { data, error } = await supabase.from("plans").select("*").order("sort_order");
        if (error) throw error;
        return json({ plans: data });
      }
      case "upsert_plan": {
        const p = payload.plan;
        const { data, error } = await supabase.from("plans").upsert(p).select().single();
        if (error) throw error;
        return json({ plan: data });
      }
      case "delete_plan": {
        const { error } = await supabase.from("plans").delete().eq("id", payload.id);
        if (error) throw error;
        return json({ ok: true });
      }
      case "list_purchase_requests": {
        const { data, error } = await supabase
          .from("plan_purchase_requests")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) throw error;
        return json({ requests: data });
      }
      case "update_purchase_request": {
        const { id, status, admin_notes, grant_premium_days } = payload;
        const { data: reqRow, error: rErr } = await supabase
          .from("plan_purchase_requests").select("*").eq("id", id).single();
        if (rErr) throw rErr;

        const { error: uErr } = await supabase
          .from("plan_purchase_requests")
          .update({ status, admin_notes: admin_notes ?? null })
          .eq("id", id);
        if (uErr) throw uErr;

        if (status === "approved" && reqRow?.user_id && grant_premium_days) {
          const until = new Date(Date.now() + grant_premium_days * 86400000).toISOString();
          const { error: pErr } = await supabase.from("profiles").update({
            is_premium: true,
            premium_until: until,
          }).eq("user_id", reqRow.user_id);
          if (pErr) throw pErr;
        }
        return json({ ok: true });
      }
      case "set_user_premium": {
        const { user_id, is_premium, days } = payload;
        const update: any = { is_premium };
        if (is_premium && days) update.premium_until = new Date(Date.now() + days * 86400000).toISOString();
        if (!is_premium) update.premium_until = null;
        const { error } = await supabase.from("profiles").update(update).eq("user_id", user_id);
        if (error) throw error;
        return json({ ok: true });
      }
      case "adjust_balance": {
        const { user_id, delta } = payload;
        const { data: prof, error: pErr } = await supabase
          .from("profiles").select("balance").eq("user_id", user_id).single();
        if (pErr) throw pErr;
        const { error } = await supabase.from("profiles")
          .update({ balance: Number(prof.balance) + Number(delta) })
          .eq("user_id", user_id);
        if (error) throw error;
        return json({ ok: true });
      }
      default:
        return json({ error: "Unknown action" }, 400);
    }
  } catch (e: any) {
    return json({ error: e.message ?? String(e) }, 500);
  }
});