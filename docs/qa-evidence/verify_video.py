import json, os
from playwright.sync_api import sync_playwright

OUT="/home/ubuntu/livingdiary/docs/qa-evidence/verify4"
os.makedirs(OUT, exist_ok=True)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox","--autoplay-policy=no-user-gesture-required"])
    ctx=browser.new_context(viewport={"width":1440,"height":900}, record_video_dir=OUT, record_video_size={"width":1440,"height":900})
    page=ctx.new_page()
    errors=[]
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto("http://localhost:3000/", wait_until="networkidle")
    page.wait_for_timeout(3500)
    page.screenshot(path=f"{OUT}/00_closed.png")
    page.get_by_text("Open diary").first.click()
    page.wait_for_timeout(9000)
    page.screenshot(path=f"{OUT}/01_held.png")
    page.keyboard.press("ArrowRight")
    page.wait_for_timeout(7000)
    page.screenshot(path=f"{OUT}/02_after_turn.png")
    print("errors:", errors[:5])
    ctx.close()
    browser.close()
print("files:", sorted(os.listdir(OUT)))
