import json, time, os
from playwright.sync_api import sync_playwright

OUT = "/home/ubuntu/livingdiary/docs/qa-evidence/verify"
os.makedirs(OUT, exist_ok=True)
results = {}

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox","--autoplay-policy=no-user-gesture-required"])
    page = browser.new_page(viewport={"width":1440,"height":900})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type=="error" else None)
    page.goto("http://localhost:3000/", wait_until="networkidle")
    page.wait_for_timeout(4000)
    # Click Open diary
    btn = page.get_by_text("Open diary")
    results["open_button_visible"] = btn.count() > 0
    if btn.count():
        btn.first.click()
    page.wait_for_timeout(3000)
    page.screenshot(path=f"{OUT}/01_opening.png")
    # Wait for first spread holding, then advance to a chapter turn: click next arrow
    page.wait_for_timeout(6000)
    page.screenshot(path=f"{OUT}/02_first_spread.png")
    # Use keyboard ArrowRight to queue turn, then screenshot series through curl
    page.keyboard.press("ArrowRight")
    for i, wait in enumerate([400,400,400,400,600,800]):
        page.wait_for_timeout(wait)
        page.screenshot(path=f"{OUT}/curl_{i}.png")
    page.wait_for_timeout(5000)
    page.screenshot(path=f"{OUT}/03_next_chapter.png")
    # Pause check
    pause_btn = page.get_by_text("Pause")
    if pause_btn.count():
        pause_btn.first.click()
        page.wait_for_timeout(800)
    page.screenshot(path=f"{OUT}/04_paused.png")
    # Mute toggle presence
    results["errors"] = errors[:10]
    results["title"] = page.title()
    browser.close()

print(json.dumps(results, indent=2))
print("shots in", OUT, os.listdir(OUT))
