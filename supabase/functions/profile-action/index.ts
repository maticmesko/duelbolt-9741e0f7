// DUELBOLT · profile-action
// Every action that changes coins, XP, owned items or rewards. Same rules as the prototype
// handlers (shopAct, claimQuest, claimStreak, claimTier, claimHoliday, tourEnd, watchRewardAd).
//
// POST { action: "sync", tz }                    -> daily quests / season / week / streak roll over; returns the wallet
// POST { action: "buy", kind, id }               -> buy, or equip when already owned
// POST { action: "equip", kind, id }
// POST { action: "claim_quest", id }
// POST { action: "claim_streak", day }
// POST { action: "claim_tier", i }
// POST { action: "claim_holiday", id }
// POST { action: "welcome_gift" }                -> once, at the end of the first tour
// POST { action: "reward_ad" }                   -> a finished rewarded ad (daily cap from app_config.ads)
// POST { action: "double_coins", match_id }      -> a finished rewarded ad on the result screen: that match's coins once more
// POST { action: "support", topic, message, email? } -> Profile › Help & support: stored for the admin, emailed when emails are on
// deno-lint-ignore-file no-explicit-any
import { handler, caller, json, fail, Db, Caller } from "../_shared/supa.ts";
import { GAME } from "../_shared/data.ts";
import { mailSupport } from "../_shared/notify.ts";
import { addXp, dayNum, grant, itemOf, levelInfo, loadProgress, questDefs, refreshPeriods } from "../_shared/rules.ts";

Deno.serve(handler(async (req, body, db) => {
  // the week closes on the first request after Monday 00:00 UTC (league moves, tournament prizes), before the player is read
  if (body.action === "sync") await db.rpc("close_week_if_due");
  const me = await caller(req, db);
  if (body.action === "sync" && Number.isFinite(Number(body.tz))) {
    const tz = Math.max(-840, Math.min(840, Math.round(Number(body.tz))));
    await db.from("player_private").update({ prefs: { ...(me.priv.prefs || {}), tz } }).eq("profile_id", me.profileId);
    me.tz = tz;
  }
  if (body.action === "support") {
    const topic = String(body.topic || ""), message = String(body.message || "").trim(), email = String(body.email || "").trim();
    if (["account", "bug", "question", "idea", "other"].indexOf(topic) < 0) fail(400, "support", "Pick what it is about.");
    if (message.length < 5) fail(400, "support", "Write a few words about what happened.");
    if (message.length > 2000) fail(400, "support", "That message is too long. Keep it under 2000 characters.");
    if (email && (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) fail(400, "support", "Enter a valid email address.");
    const { error } = await db.from("support_requests").insert({ profile_id: me.profileId, topic, message, email: email || null });
    if (error) throw error;
    await mailSupport(me.cfg, { topic, message, email, username: me.profile.username || "" });
    return json({ ok: true });
  }
  const P = loadProgress(me.cfg, me.priv.progress), W = { xp: me.profile.xp, coins: me.priv.coins };
  const now = Date.now();
  refreshPeriods(me.cfg, P, W.xp, now, me.tz);
  let toast = "", levelUp: any = null;

  switch (body.action) {
    case "sync": break;
    case "buy": case "equip": {
      const kind = String(body.kind), id = String(body.id);
      const it = itemOf(kind, id);
      if (!it || !P.owned[kind]) fail(404, "item", "Not in the shop.");
      if (P.owned[kind].indexOf(id) >= 0) {
        if (kind !== "emote") { P.eq[kind] = id; toast = "Equipped: " + (it.name || it.t); }
        break;
      }
      if (body.action === "equip") fail(409, "item", "You do not own this yet.");
      const price = me.cfg.shop.prices[id] != null && it.price != null ? me.cfg.shop.prices[id] : it.price;
      if (price == null || me.cfg.shop.off[id]) fail(409, "item", "This item is not for sale.");
      // an item with a level is a free gift at that level (LEVEL_REWARDS); before that it can be bought with coins, as in the prototype
      if (W.coins < price) fail(409, "coins", "Not enough coins yet. Finish quests to earn more.");
      W.coins -= price; P.owned[kind].push(id); if (kind !== "emote") P.eq[kind] = id;
      toast = "Unlocked: " + (it.name || it.t);
      break;
    }
    case "claim_quest": {
      const q = P.quests.list.find((x: any) => x.id === body.id);
      const def = questDefs(me.cfg).find((x) => x.id === body.id);
      if (!q || !def || q.claimed || q.progress < def.goal) fail(409, "quest", "Not ready yet.");
      q.claimed = true; W.coins += def.r; levelUp = addXp(P, W, me.cfg.econ.questXp);
      toast = "+" + def.r + " coins and +" + me.cfg.econ.questXp + " XP";
      break;
    }
    case "claim_streak": {
      const ms = (GAME.STREAK_MILES as any[]).find((x) => x.day === Number(body.day));
      const S = P.streak;
      if (!ms || S.count < ms.day || S.claimed.indexOf(ms.day) >= 0) fail(409, "streak", "Not ready yet.");
      S.claimed.push(ms.day); toast = "Streak reward: " + grant(P, W, ms.r);
      break;
    }
    case "claim_tier": {
      const i = Number(body.i), Sx = P.season, tier = Math.floor(Sx.xp / GAME.PASS_STEP);
      if (!(i >= 0) || i >= tier || i >= GAME.PASS_FREE.length || Sx.claimed.indexOf(i) >= 0) fail(409, "season", "Not ready yet.");
      Sx.claimed.push(i); toast = "Season reward: " + grant(P, W, (GAME.PASS_FREE as any[])[i]);
      break;
    }
    case "claim_holiday": {
      const id = String(body.id), live = holidayNow(me);
      if (!live || live !== id || !itemOf("table", id)) fail(409, "holiday", "Not available today.");
      if (P.owned.table.indexOf(id) < 0) P.owned.table.push(id);
      P.eq.table = id; toast = "Equipped: " + itemOf("table", id).name;
      break;
    }
    case "welcome_gift": {
      if (P.welcomeGift) break;
      P.welcomeGift = true; P.tourDone = true; W.coins += 200; toast = "Welcome gift: +200 coins. Have fun!";
      break;
    }
    case "reward_ad": {
      const A = me.cfg.ads, dn = dayNum(now, me.tz);
      if (!A.enabled || me.priv.under15) fail(409, "ads", "Ads are off.");
      if (!P.ads || P.ads.day !== dn) P.ads = { day: dn, n: 0 };
      if (P.ads.n >= A.rewardPerDay) fail(409, "ads", "No more reward ads today. Come back tomorrow.");
      P.ads.n++; W.coins += A.rewardCoins; toast = "+" + A.rewardCoins + " coins";
      break;
    }
    case "double_coins": {
      const A = me.cfg.ads, dn = dayNum(now, me.tz);
      if (!A.enabled || me.priv.under15) fail(409, "ads", "Ads are off.");
      if (!P.ads || P.ads.day !== dn) P.ads = { day: dn, n: 0 };
      if (P.ads.n >= A.rewardPerDay) fail(409, "ads", "No more reward ads today. Come back tomorrow.");
      const { data: row } = await db.from("match_players").select("match_id, seat, rewards").eq("match_id", String(body.match_id || "")).eq("profile_id", me.profileId).maybeSingle();
      const rw = row?.rewards as any;
      if (!row || !rw || !(rw.coins > 0) || rw.doubled) fail(409, "ads", "Nothing to double.");
      // marked first: two taps can pay only once
      const { data: marked } = await db.from("match_players").update({ rewards: { ...rw, doubled: true } })
        .eq("match_id", row.match_id).eq("seat", row.seat).is("rewards->doubled", null).select("seat");
      if (!marked?.length) fail(409, "ads", "Nothing to double.");
      P.ads.n++; W.coins += rw.coins; toast = "+" + rw.coins + " coins";
      break;
    }
    default: fail(400, "action", "Unknown action.");
  }

  await save(db, me, P, W);
  return json({ ok: true, toast, level_up: levelUp, coins: W.coins, xp: W.xp, level: levelInfo(W.xp).level, league: me.profile.league || 0, lp: me.profile.league_points || 0, progress: P });
}));

function holidayNow(me: Caller) {
  if (!me.cfg.events.holidays) return "";
  const d = new Date(Date.now() - (me.tz || 0) * 60000), mo = d.getUTCMonth(), day = d.getUTCDate();
  return mo === 11 ? "winter" : (mo === 1 && day >= 10 && day <= 16) ? "valentine" : mo === 5 ? "summer" : "";
}

async function save(db: Db, me: Caller, P: any, W: { xp: number; coins: number }) {
  const { error: e1 } = await db.from("player_private").update({ progress: P, coins: W.coins }).eq("profile_id", me.profileId);
  if (e1) throw e1;
  if (W.xp !== me.profile.xp) {
    const { error: e2 } = await db.from("profiles").update({ xp: W.xp, level: levelInfo(W.xp).level }).eq("id", me.profileId);
    if (e2) throw e2;
  }
}
