import json, sys
src, out = sys.argv[1], sys.argv[2]
rows = []
def short(inp, name):
    if not isinstance(inp, dict): return str(inp)[:200]
    for k in ("file_path","command","prompt","description","query","url","action","items","questions"):
        if k in inp:
            v = inp[k]
            if k == "questions": return " | ".join(q["question"] for q in v)
            if k == "items": return "; ".join(i["content"] for i in v)
            if k == "prompt": return v
            v = str(v)
            return (v if len(v) < 600 else v[:600] + " …") + ((" — " + inp["description"]) if k == "command" and "description" in inp else "")
    return json.dumps(inp, ensure_ascii=False)[:300]
for line in open(src, encoding="utf-8"):
    d = json.loads(line); t = d.get("type"); ts = d.get("timestamp", "")
    if t == "user":
        c = d["message"]["content"]
        if isinstance(c, str):
            if not c.startswith("[Image"): rows.append({"ts": ts, "kind": "USER", "text": c})
        else:
            for b in c:
                if b.get("type") == "text" and not b["text"].startswith("[Image"): rows.append({"ts": ts, "kind": "USER", "text": b["text"]})
                if b.get("type") == "tool_result":
                    cc = b.get("content"); txt = cc if isinstance(cc, str) else " ".join(x.get("text","") for x in (cc or []) if isinstance(x, dict))
                    if "answered your questions" in txt or "user answered" in txt.lower() or "questions have been answered" in txt:
                        rows.append({"ts": ts, "kind": "USER_ANSWER", "text": txt})
    elif t == "attachment":
        a = d.get("attachment", {})
        s = json.dumps(a, ensure_ascii=False)
        if "queued_command" in s or "sent a new message" in s:
            rows.append({"ts": ts, "kind": "USER_QUEUED", "text": a.get("prompt") or s[:500]})
    elif t == "assistant":
        for b in d["message"]["content"]:
            if b.get("type") == "text" and b["text"].strip(): rows.append({"ts": ts, "kind": "AI_TEXT", "text": b["text"]})
            if b.get("type") == "tool_use": rows.append({"ts": ts, "kind": "AI_TOOL", "name": b["name"], "text": short(b.get("input"), b["name"])})
json.dump(rows, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(rows))
for r in rows:
    if r["kind"].startswith("USER"): print(r["ts"], r["kind"], r["text"][:160].replace("\n"," "))
