// DUELBOLT · delete-account
// Profile › Settings › Delete account › "Delete everything".
// Deletes the auth user; the database cascades to the profile, wallet, progress, seen
// history, friends, scores and analytics events. Match rows keep the seat with no player
// (profile_id set null) so the other player's history stays intact. Reports stay without
// the reporter. Works for anonymous and linked accounts alike.
//
// POST {}   (Authorization: Bearer <the player's access token>)
// deno-lint-ignore-file no-explicit-any
import { handler, json, fail } from "../_shared/supa.ts";

Deno.serve(handler(async (req, _body, db) => {
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) fail(401, "auth", "Sign in first.");
  const { data: u, error } = await db.auth.getUser(token);
  if (error || !u?.user) fail(401, "auth", "Sign in first.");
  const uid = u.user.id;
  const { data: staff } = await db.from("user_roles").select("role").eq("user_id", uid);
  if (staff?.length) fail(409, "staff", "Staff accounts are removed by an admin in the SQL editor.");

  const { data: p } = await db.from("profiles").select("id").eq("user_id", uid).maybeSingle();
  if (p) {
    await db.from("match_queue").delete().eq("profile_id", p.id);
    await db.from("challenges").update({ status: "expired" }).or(`from_id.eq.${p.id},to_id.eq.${p.id}`).eq("status", "open");
  }
  const { error: e2 } = await db.auth.admin.deleteUser(uid);
  if (e2) throw e2;
  return json({ ok: true });
}));
