// =====================================================================
// orderService - writes to the shared `orders` and `transactions` Supabase
// tables (the same tables the website checkout uses). RLS allows a signed-in
// user to INSERT an order for themselves. Online payments (eSewa / Khalti)
// run through the shared Supabase Edge Functions, which verify and mark the
// order paid server-side; this module only starts the gateway session and
// reads the result back.
// =====================================================================
import { supabase } from "../config/supabase";
import type { CheckoutInput, Order } from "../types";

// Supabase Edge Function URLs (configured via environment)
export const EDGE_BASE =
  "https://jxgmbodzkmxanuwfaqxo.supabase.co/functions/v1";

export const edgeUrls = {
  paymentEsewa: `${EDGE_BASE}/payment-esewa`,
  paymentKhalti: `${EDGE_BASE}/payment-khalti`,
  paymentWebhook: `${EDGE_BASE}/payment-webhook`,
  contact: `${EDGE_BASE}/contact`,
  adminProducts: `${EDGE_BASE}/admin-products`,
  adminServices: `${EDGE_BASE}/admin-services`,
  siteContent: `${EDGE_BASE}/site-content`,
};

/** Create an order for the current signed-in user. Returns the created row. */
export async function createOrder(input: CheckoutInput): Promise<Order | null> {
  const { data, error } = await supabase
    .from("orders")
    .insert({
      items: input.items,
      total_npr: input.totalNpr,
      status: "pending",
      provider: input.provider,
      customer_name: input.customerName,
      email: input.email,
      phone: input.phone,
      address: input.address,
      user_id: (await supabase.auth.getUser()).data.user?.id,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Order;
}

/** List the signed-in user's orders (newest first). */
export async function getMyOrders(): Promise<Order[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data as Order[]) ?? [];
}

/** List the signed-in user's support messages (newest first). */
export async function getMyMessages(): Promise<
  { id: string; message: string; status: string; createdAt: string }[]
> {
  const { data, error } = await supabase
    .from("customer_messages")
    .select("id, message, status, created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map((m) => ({
    id: (m as any).id,
    message: (m as any).message,
    status: (m as any).status,
    createdAt: (m as any).created_at,
  }));
}

/** Initiate eSewa payment for the given order.
 *  Returns a `renderUrl` served by the shared `payment-esewa` edge function:
 *  a small auto-submitting HTML form page (no website dependency). eSewa then
 *  bounces the user back to a deep link (genumsolutions://checkout/success).
 */
export async function initiateEsewaPayment(
  orderId: string,
  amountNpr: number,
  productCode?: string,
): Promise<{ renderUrl: string }> {
  const res = await fetch(edgeUrls.paymentEsewa, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "initiate",
      amount: String(amountNpr),
      transactionUuid: orderId,
      productCode: productCode || "EPAYTEST",
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`eSewa initiate failed: ${err}`);
  }
  const data = await res.json();
  if (!data.renderUrl) throw new Error("eSewa is not configured yet.");
  return { renderUrl: data.renderUrl };
}

/** Initiate Khalti payment for the given order.
 *  Returns the Khalti payment URL; the return trip comes back through the
 *  shared `payment-khalti` edge function and deep link below.
 */
export async function initiateKhaltiPayment(
  orderId: string,
  amountNpr: number,
): Promise<{ url: string; pidx: string }> {
  const res = await fetch(edgeUrls.paymentKhalti, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "initiate",
      amount: amountNpr,
      purchaseOrderId: orderId,
      purchaseOrderName: `GENUM order ${orderId.slice(0, 8)}`,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Khalti initiate failed: ${err}`);
  }
  const data = await res.json();
  if (!data.url) throw new Error("Khalti is not configured yet.");
  return { url: data.url, pidx: data.pidx || "" };
}

/** Ask Supabase whether an order is already paid (used after the gateway
 *  deep-links back or the in-app browser closes without a deep link). */
export async function getOrderById(orderId: string): Promise<Order | null> {
  if (!orderId) return null;
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .maybeSingle();
  if (error || !data) return null;
  return data as Order;
}

/** Send a contact inquiry - persists to customer_messages + sends email via Resend. */
export async function sendContactInquiry(
  name: string,
  email: string,
  message: string,
): Promise<{ success: boolean; persisted: boolean }> {
  const res = await fetch(edgeUrls.contact, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, message }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Contact failed: ${err}`);
  }
  return res.json();
}

/** Fetch current site content (home hero title/body) from Supabase via Edge Function.
 *
 * The function is caller-gated, so a raw fetch (no Authorization header) was
 * answered with 401 UNAUTHORIZED_NO_AUTH_HEADER and the Content tab only ever
 * showed "Content not loaded". Calling it through the Supabase client attaches
 * the signed-in admin's JWT - the same fix upsertSiteContent already had.
 */
export async function fetchSiteContent() {
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) {
    throw new Error("Your session expired - sign in again, then retry.");
  }
  const res = await fetch(edgeUrls.siteContent, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ action: "get" }),
  });

  if (!res.ok) throw new Error("Failed to fetch site content");
  return res.json();
}

/** Upsert site content (home hero title/body) - admin only.
 *
 * U-48 (2026-09-27): the edge function's `upsert` action is now caller-gated
 * (it previously ran on the service role with NO auth, so anyone could
 * rewrite the home hero). It must be called through the Supabase client so the
 * signed-in admin's JWT rides along in the Authorization header - a raw fetch
 * sends no token and would 401.
 */
export async function upsertSiteContent(content: {
  id: number;
  home_title: string;
  home_body: string;
}) {
  // U-39 pattern: refresh/validate the session before the JWT sails out,
  // otherwise a stale in-memory token fails as a bogus 401.
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) {
    throw new Error("Your session expired - sign in again, then retry.");
  }
  const { data, error } = await supabase.functions.invoke("site-content", {
    body: { action: "upsert", content },
  });
  if (error) throw new Error("Failed to upsert site content");
  return data;
}

/** Update the signed-in user's profile (name, phone, address). */
export async function updateProfile(
  userId: string,
  patch: { name?: string; phone?: string; address?: string },
) {
  const update: Record<string, string> = {};
  if (typeof patch.name === "string")
    update.name = patch.name.trim().slice(0, 120);
  if (typeof patch.phone === "string")
    update.phone = patch.phone.trim().slice(0, 40);
  if (typeof patch.address === "string")
    update.address = patch.address.trim().slice(0, 500);
  if (!Object.keys(update).length) return;
  const { data, error } = await supabase
    .from("profiles")
    .update(update)
    .eq("id", userId)
    .select();
  if (error) throw error;
  return data;
}
