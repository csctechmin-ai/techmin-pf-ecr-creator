"""TECHMIN Bank Reconciliation v2.0.0 - browser end-to-end test (Chromium, Playwright for Python).

Serves the repository root the way GitHub Pages does and drives the real UI.
Run from the repository root:  python3 bank-reconciliation/tests/e2e_browser.py
Network calls to the Techmin sign-in service and CDNs are blocked; the gate is tested locked (real config)
and the workspace is tested with the gate switched off through a stubbed gate-config.js.
"""
import json, os, re, subprocess, sys, tempfile, time, hashlib, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
PORT = 8765
BASE = f"http://127.0.0.1:{PORT}/bank-reconciliation/"
OUT = pathlib.Path(tempfile.mkdtemp(prefix="tbr-e2e-"))
errors, results = [], []

from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.primitives import hashes, serialization
import base64 as _b64
KEY = rsa.generate_private_key(public_exponent=65537, key_size=2048)
PUB = _b64.b64encode(KEY.public_key().public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo)).decode()
API = "https://script.google.com/macros/s/TEST-SERVICE/exec"
ACCOUNT = {"email": "asha@example.com", "name": "Asha Menon", "status": "ACTIVE"}
SERVICE_EVENTS = []
ACTIVITY_COUNTS = {}
def signed_pass():
    payload = json.dumps({"v": 1, "k": "BANK_RECONCILIATION", "email": ACCOUNT["email"], "until": "2099-01-01T00:00:00Z", "iat": int(time.time() * 1000)})
    sig = _b64.b64encode(KEY.sign(payload.encode(), padding.PKCS1v15(), hashes.SHA256())).decode()
    return {"payload": payload, "sig": sig}
def fake_service(route):
    req = route.request
    if req.method != "POST":
        return route.fulfill(status=200, body=json.dumps({"ok": True, "data": {}}))
    b = json.loads(req.post_data or "{}")
    if b.get("product") != "BANK_RECONCILIATION":
        return route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": False, "error": {"code": "EP-ACC-000", "message": "Unknown product."}}))
    a = b.get("action")
    if a == "tool.me":
        data = {"account": ACCOUNT, "pass": signed_pass()}
    elif a == "tool.activity":
        for k, v in (b.get("counts") or {}).items(): ACTIVITY_COUNTS[k] = ACTIVITY_COUNTS.get(k, 0) + v
        data = {"saved": len(b.get("counts") or {})}
    elif a == "report.events":
        SERVICE_EVENTS.extend(b.get("events", [])); data = {"stored": len(b.get("events", []))}
    else:
        data = {}
    route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "data": data}))
def signed_in_context(browser, **kw):
    ctx = browser.new_context(**kw)
    ctx.route(re.compile(r"https://(script\.googleusercontent|cdn\.)"), lambda r: r.abort())
    ctx.route(API, fake_service)
    ctx.route("**/shared/gate-config.js", lambda r: r.fulfill(status=200, content_type="application/javascript", body="window.TGCFG=" + json.dumps({"api": API, "pub": PUB}) + ";"))
    seed = json.dumps({"token": "T" * 48, "account": ACCOUNT, "pass": signed_pass()})
    ctx.add_init_script("try{if(!localStorage.getItem('tg-account-BANK_RECONCILIATION'))localStorage.setItem('tg-account-BANK_RECONCILIATION'," + json.dumps(seed) + ")}catch(e){}")
    return ctx

def check(cond, msg):
    results.append(("PASS" if cond else "FAIL", msg))
    if not cond:
        errors.append(msg)

def make_real_backup():
    demo = json.loads((ROOT / "bank-reconciliation/samples/demo-company/TECHMIN-DEMO-WORKSPACE.json").read_text())
    st = demo["state"]
    names = {"DEMO-ALPHA": ("P-ALPHA", "Alpha Industries Pvt Ltd"), "DEMO-BETA": ("P-BETA", "Beta Traders LLP")}
    for r in st["projects"]:
        nid, biz = names[r["id"]]
        r["id"] = nid; r["project"]["id"] = nid; r["project"]["business"] = biz; r["project"]["name"] = biz + " - HDFC Current"
    st["project"] = None
    st["companies"] = [{"name": v[1]} for v in names.values()]
    for b in st.get("bankAccounts", []):
        b["company"] = names["DEMO-ALPHA"][1] if "Malabar" in json.dumps(b) else names["DEMO-BETA"][1]
    payload = {"product": "TECHMIN BANK RECONCILIATION", "version": "1.2.0", "exportedAt": "2026-11-30T10:00:00Z", "state": st}
    p = OUT / "v1.2.0-real-backup.json"; p.write_text(json.dumps(payload)); return p

srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1"], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.2)
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch()

        # ---------- A. gate locked with the real configuration ----------
        ctx = browser.new_context()
        ctx.route(re.compile(r"https://(script\.google|script\.googleusercontent|cdn\.)"), lambda r: r.abort())
        pg = ctx.new_page()
        pg.goto(BASE); pg.wait_for_timeout(1500)
        locked = pg.evaluate("document.documentElement.classList.contains('tg-locked')")
        check(locked, "Gate locks the tool for a visitor who is not signed in")
        home = pg.inner_text("#tg-root") if pg.query_selector("#tg-root") else ""
        check("TECHMIN Bank Reconciliation" in home and "Reconcile bank statements" in home, "Gate welcome page shows the Bank Reconciliation entry")
        check(pg.query_selector("#tg-root img[src='/assets/logos/bank-reconciliation.svg']") is not None, "Gate welcome page uses the new logo")
        pg.screenshot(path=str(OUT / "01-gate-home.png"), full_page=True)
        check(pg.evaluate("document.querySelector('link[rel=canonical]').href") == "https://tools.complypro.co.in/bank-reconciliation/", "Canonical URL points to tools.complypro.co.in")
        ctx.close()

        # ---------- B. signed-in workspace (fake Techmin service with a test signing key) ----------
        ctx = signed_in_context(browser, accept_downloads=True, viewport={"width": 1366, "height": 900})
        pg = ctx.new_page()
        console = []
        pg.on("console", lambda m: console.append(f"{m.type}: {m.text}") if m.type == "error" else None)
        pg.on("pageerror", lambda e: console.append(f"pageerror: {e}"))
        pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE); pg.wait_for_timeout(1500)

        check(not pg.evaluate("document.documentElement.classList.contains('tg-locked')"), "Signed-in user (valid signed pass) gets the tool")
        check(pg.is_visible("#tbrModal"), "First-run storage guide opens")
        pg.click("#wizBrowser"); pg.wait_for_timeout(200)
        check(pg.is_visible("#tbrModal"), "Guide refuses to finish until backup responsibility is acknowledged")
        pg.check("#wizAck"); pg.click("#wizBrowser"); pg.wait_for_timeout(800)
        check(not pg.is_visible("#tbrModal"), "Guide closes after acknowledgement")
        status = pg.inner_text("#saveStatus")
        check(status.startswith("Saved") or status == "All changes saved", f"Save status shows saved ({status})")
        pg.screenshot(path=str(OUT / "02-dashboard-empty.png"))

        # demo mode is isolated
        pg.click("#loadDemoBtn"); pg.wait_for_load_state("load"); pg.wait_for_timeout(1800)
        check(pg.is_visible(".demo-banner"), "Demo mode banner is shown")
        n_demo = pg.evaluate("document.querySelectorAll('#projectSwitcher option[value]:not([value=\"\"])').length")
        check(n_demo == 2, f"Demo mode has the two demo projects ({n_demo})")
        pg.screenshot(path=str(OUT / "03-demo-mode.png"))
        pg.click("#demoExit"); pg.wait_for_load_state("load"); pg.wait_for_timeout(1500)
        check(not pg.is_visible(".demo-banner"), "Exit demo returns to the real workspace")
        n_real = pg.evaluate("document.querySelectorAll('#projectSwitcher option[value]:not([value=\"\"])').length")
        check(n_real == 0, f"Real workspace was not touched by demo data ({n_real} projects)")

        # restore a v1.2.0 backup (preview, dry run, merge)
        real = make_real_backup()
        pg.click("nav a[data-view=settings]"); pg.click("#restoreBtn")
        pg.set_input_files("#rsFile", str(real)); pg.wait_for_timeout(600)
        prev = pg.inner_text("#rsPreview")
        check("format v1.2.0" in prev and "Alpha Industries" in prev and "no checksum" in prev, "Restore preview lists v1.2.0 backup contents")
        pg.click("#rsDry"); pg.wait_for_timeout(200)
        check("Dry run" in pg.inner_text("#rsResult") and "2 added" in pg.inner_text("#rsResult"), "Dry run reports 2 projects added without saving")
        with pg.expect_download() as d0:
            pg.click("#rsGo")
        safety = d0.value
        check("before-restore" in safety.suggested_filename, "A safety backup is downloaded before restoring")
        pg.wait_for_load_state("load"); pg.wait_for_timeout(1800)
        n_after = pg.evaluate("document.querySelectorAll('#projectSwitcher option[value]:not([value=\"\"])').length")
        check(n_after == 2, f"Workspace has 2 projects after restore ({n_after})")
        pg.select_option("#projectSwitcher", "P-ALPHA"); pg.wait_for_timeout(800)
        check("Alpha" in pg.inner_text("#dashProject"), "Restored project opens")
        mbank = int(pg.inner_text("#mBank") or 0)
        check(mbank > 0, f"Restored project has bank transactions ({mbank})")
        diff = pg.inner_text("#mDiff") if pg.query_selector("#mDiff") else ""
        pg.screenshot(path=str(OUT / "04-restored-dashboard.png"))

        # employees
        pg.click("nav a[data-view=team]"); pg.wait_for_timeout(300)
        pg.click("#empSave"); pg.wait_for_timeout(200)
        check("TBR-EMP-001" in pg.inner_text("#toast"), "Employee without a name is refused with TBR-EMP-001")
        pg.fill("#empName", "Asha Menon"); pg.fill("#empCode", "E01"); pg.select_option("#empRole", "Accountant"); pg.click("#empSave"); pg.wait_for_timeout(400)
        pg.fill("#empName", "Ravi Nair"); pg.fill("#empCode", "e01"); pg.click("#empSave"); pg.wait_for_timeout(300)
        check("TBR-EMP-002" in pg.inner_text("#toast"), "Duplicate employee code is refused (case-insensitive)")
        pg.fill("#empCode", "E02"); pg.select_option("#empRole", "Reviewer"); pg.click("#empSave"); pg.wait_for_timeout(400)
        check(pg.inner_text("#teamWorkspace").count("ACTIVE") >= 2, "Two active employees listed")
        emp_id = pg.evaluate("[...document.querySelectorAll('#empActing option')].find(o=>o.textContent.startsWith('Asha')).value")
        pg.select_option("select[data-assign='P-ALPHA']", emp_id); pg.wait_for_timeout(300)
        pg.select_option("#empActing", emp_id); pg.wait_for_timeout(300)
        check("as Asha Menon (Accountant)" in pg.inner_text("#actorChip"), "Acting employee shows on the actor label")
        pg.screenshot(path=str(OUT / "05-team.png"), full_page=True)

        # scoped backup + checksum
        pg.click("nav a[data-view=settings]"); pg.click("#settingsBackup"); pg.wait_for_timeout(200)
        pg.select_option("#bkType", "EMPLOYEE"); pg.wait_for_timeout(100)
        check("1 project" in pg.inner_text("#bkSummary"), "Employee scope selects only the assigned project")
        with pg.expect_download() as d1:
            pg.click("#bkGo")
        bk = d1.value; bk_path = OUT / bk.suggested_filename; bk.save_as(bk_path)
        data = json.loads(bk_path.read_text())
        check(data["schemaVersion"] == 2 and data["scope"]["type"] == "EMPLOYEE", "Backup carries schema version and scope")
        check([p["id"] for p in data["state"]["projects"]] == ["P-ALPHA"], "Employee backup contains only that employee's project")
        check("Beta Traders" not in json.dumps(data["state"]), "Employee backup does not leak the other company")
        check(data["checksum"]["algorithm"] == "SHA-256" and len(data["checksum"]["value"]) == 64, "Backup has a SHA-256 checksum")
        # verify the checksum the way the app does, inside the browser
        ok = pg.evaluate("async t => { const m = await import('./js/backup.js'); const r = await m.parseBackup(t); return r.ok && r.checksumOk; }", bk_path.read_text())
        check(ok is True, "Downloaded backup verifies in the browser")
        # tampered copy is refused
        data["state"]["projects"][0]["project"]["closingBank"] = 1
        tam = OUT / "tampered.json"; tam.write_text(json.dumps(data))
        pg.click("#restoreBtn"); pg.set_input_files("#rsFile", str(tam)); pg.wait_for_timeout(500)
        check("TBR-RST-002" in pg.inner_text("#rsPreview"), "Tampered backup is refused with TBR-RST-002")
        pg.keyboard.press("Escape"); pg.click("[data-close]") if pg.is_visible("#tbrModal") else None
        # demo backup cannot enter the real workspace
        pg.click("#restoreBtn"); pg.set_input_files("#rsFile", str(ROOT / "bank-reconciliation/samples/demo-company/TECHMIN-DEMO-WORKSPACE.json")); pg.wait_for_timeout(500)
        check("TBR-RST-004" in pg.inner_text("#rsPreview"), "Demo backup is refused in the real workspace (TBR-RST-004)")
        pg.click("[data-close]")

        # downloads counted + audit actor
        pg.click("nav a[data-view=reports]"); pg.wait_for_timeout(200)
        with pg.expect_download() as d2:
            pg.click("#transactionReportBtn")
        csv_name = d2.value.suggested_filename
        pg.click("nav a[data-view=settings]"); pg.wait_for_timeout(300)
        st = pg.inner_text("#storagePanel")
        m = re.search(r"Files downloaded from this workspace\s*(\d+)", st)
        check(m and int(m.group(1)) >= 3, f"Download counter counts every file ({m.group(1) if m else '?'})")
        check("Last JSON backup" in st and "Never" not in st.split("Last JSON backup")[1][:30], "Last backup time is shown")
        pg.wait_for_timeout(1200)
        audit = pg.evaluate("""async () => { const m = await import('./js/storage.js'); const s = await m.loadState(); return (s.audit||[]).slice(0,40).map(a=>[a.action, a.actor||'']); }""")
        acts = [a[0] for a in audit]
        check("EXPORT_DOWNLOADED" in acts and "BACKUP_CREATED" in acts and "BACKUP_RESTORED" in acts and "EMPLOYEE_CREATED" in acts, "Audit trail records downloads, backup, restore and employee changes")
        check(all(a[1] for a in audit), "Every recent audit entry has an actor")
        check(any("asha@example.com" in a[1] for a in audit), "Audit actor carries the verified signed-in e-mail")
        pg.wait_for_timeout(3500)
        evs = [e["e"] for e in SERVICE_EVENTS]
        check("app_open" in evs and "export_download" in evs and "backup_download" in evs, f"Activity reached the Techmin service ({sorted(set(evs))})")
        sent = json.dumps([[e.get("e"), e.get("d")] for e in SERVICE_EVENTS])
        check("Alpha" not in sent and "HDFC" not in sent and "Beta" not in sent and not re.search(r"\d{6,}", sent), f"Service events carry only action and file type ({sent[:160]})")
        pg.screenshot(path=str(OUT / "06-settings.png"), full_page=True)

        # daily action counts through the shared TGSYNC / tool.activity path
        pg.reload(); pg.wait_for_load_state("load"); pg.wait_for_timeout(1500)
        cats = sorted({k.split("|", 1)[1] for k in ACTIVITY_COUNTS})
        check(any(c.startswith("Employee created") for c in cats) and any(c.startswith("Export downloaded") for c in cats), f"Daily action counts reach the service via tool.activity ({cats[:8]})")
        check(all(re.fullmatch(r"\d{4}-\d{2}-\d{2}\|[A-Za-z0-9 ]{1,30}", k) for k in ACTIVITY_COUNTS), "Action counts carry only a date and an action name")
        pg.click("nav a[data-view=settings]"); pg.wait_for_timeout(200)

        # help / error codes / disclaimer
        pg.click("nav a[data-view=errors]"); pg.fill("#errSearch", "checksum"); pg.wait_for_timeout(100)
        et = pg.inner_text("#errTable"); check("TBR-RST-002" in et and "TBR-IMP-001" not in et, f"Error code search filters the catalogue ({et[:120]!r})")
        pg.click("nav a[data-view=help]"); check("Getting started" in pg.inner_text("#helpWorkspace"), "Help page renders")
        pg.click("nav a[data-view=disclaimer]"); check("never sent to Techmin" in pg.inner_text("#disclaimerWorkspace"), "Privacy statement renders")

        # BRS report works on restored data
        pg.click("nav a[data-view=reports]")
        with ctx.expect_page() as popup:
            pg.click("#brsBtn")
        rep = popup.value; rep.wait_for_load_state(); txt = rep.inner_text("body")
        check("TECHMIN Bank Reconciliation v2.0.0 by Techmin Wealth Partners" in txt, "BRS report footer carries the version and publisher")
        rep.close()

        # mobile layout
        mob = signed_in_context(browser, viewport={"width": 390, "height": 844}, is_mobile=True)
        mp = mob.new_page(); mp.goto(BASE); mp.wait_for_timeout(1200); mp.screenshot(path=str(OUT / "07-mobile.png"))
        check(mp.is_visible("#saveStatus"), "Save status visible on a phone-sized screen")
        mob.close()

        relevant = [c for c in console if "net::ERR" not in c and "Failed to load resource" not in c and "xlsx" not in c.lower()]
        check(not relevant, "No JavaScript errors in the console" + ("" if not relevant else f": {relevant[:3]}"))
        browser.close()
finally:
    srv.terminate()

for s, m in results:
    print(f"{s}  {m}")
print(f"\n{sum(1 for s, _ in results if s == 'PASS')}/{len(results)} browser checks passed. Screenshots: {OUT}")
sys.exit(1 if errors else 0)
