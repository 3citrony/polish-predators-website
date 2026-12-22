import re, json, os, sys, time, urllib.request, urllib.error
T, C = os.environ.get("DISCORD_BOT_TOKEN", "").strip(), os.environ.get("DISCORD_CHANNEL_ID", "").strip()
RAW = C
_m = re.search(r"channels/\d+/(\d+)", C) or re.search(r"(\d{15,})\D*$", C)
C = _m.group(1) if _m else C
out = {"raw_channel": RAW, "token_set": bool(T), "channel_set": bool(C), "errors": []}
def get(path):
    for _ in range(4):
        try:
            r = urllib.request.Request("https://discord.com/api/v10" + path, headers={"Authorization": "Bot " + T, "User-Agent": "DiscordBot (https://github.com, 1.0)"})
            return json.load(urllib.request.urlopen(r, timeout=30))
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", "replace")[:300]
            if e.code == 429:
                time.sleep(3); continue
            out["errors"].append([path, e.code, body]); return None
def slim(ms):
    keep = ("id", "type", "timestamp", "content", "embeds", "message_snapshots", "flags", "pinned")
    return [{**{k: m[k] for k in keep if m.get(k)}, "attachments": [a.get("content_type") for a in m.get("attachments", [])],
             "reactions": [[r["emoji"].get("name"), r["count"]] for r in m.get("reactions", [])]} for m in ms or []]
if T and C.isdigit():
    ch = get(f"/channels/{C}")
    if ch:
        out["channel"] = {k: ch.get(k) for k in ("name", "type", "topic", "parent_id", "available_tags")}
        out["messages"] = slim(get(f"/channels/{C}/messages?limit=100")) if ch["type"] not in (4, 15, 16) else []
        act = get(f"/guilds/{ch['guild_id']}/threads/active") or {}
        arc = get(f"/channels/{C}/threads/archived/public?limit=100") or {}
        th = [t for t in act.get("threads", []) if t.get("parent_id") == C] + arc.get("threads", [])
        out["threads"] = [{**{k: t.get(k) for k in ("id", "name", "type", "message_count", "applied_tags", "thread_metadata", "flags")},
                           "messages": slim(get(f"/channels/{t['id']}/messages?limit=100"))} for t in th[:40]]
        out["thread_total"] = len(th)
else:
    out["channel_id_is_number"] = C.isdigit()
json.dump(out, open(sys.argv[1], "w"), ensure_ascii=False)
# 2
