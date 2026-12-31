import json, os, time
from playwright.sync_api import sync_playwright

OUT = "/home/ubuntu/livingdiary/docs/qa-evidence/verify2"
os.makedirs(OUT, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox","--autoplay-policy=no-user-gesture-required"])
    page = browser.new_page(viewport={"width":1440,"height":900})
    errors=[]
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto("http://localhost:3000/", wait_until="networkidle")
    page.wait_for_timeout(3500)
    page.get_by_text("Open diary").first.click()
    # wait until holding first chapter (progress bar Pause visible) ~ opening takes time; poll for chapter selector enabled
    page.wait_for_timeout(9000)
    page.screenshot(path=f"{OUT}/00_before_turn.png")
    # trigger turn via keyboard, then burst capture every 250ms
    page.keyboard.press("ArrowRight")
    t0=time.time()
    for i in range(14):
        page.wait_for_timeout(250)
        page.screenshot(path=f"{OUT}/burst_{i:02d}.png")
    page.wait_for_timeout(4000)
    page.screenshot(path=f"{OUT}/01_after_turn.png")
    print("errors:", errors[:5])
    print("burst files:", sorted(os.listdir(OUT)))
    browser.close()
