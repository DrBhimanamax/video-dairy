import json, os
from playwright.sync_api import sync_playwright

OUT="/home/ubuntu/livingdiary/docs/qa-evidence/verify3"
os.makedirs(OUT, exist_ok=True)
log=[]

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox","--autoplay-policy=no-user-gesture-required"])
    page=browser.new_page(viewport={"width":1440,"height":900})
    page.goto("http://localhost:3000/", wait_until="networkidle")
    page.wait_for_timeout(3500)
    page.get_by_text("Open diary").first.click()
    page.wait_for_timeout(9000)
    # queue turn, poll __diary leafProgress, pause near peak (~0.5)
    page.keyboard.press("ArrowRight")
    paused=False
    for i in range(120):
        st=page.evaluate("window.__diary ? {phase:window.__diary.phase, leafProgress:window.__diary.leafProgress, chapter:window.__diary.chapter} : null")
        log.append(st)
        if st and st.get("leafProgress",0) >= 0.30 and not paused:
            page.get_by_text("Pause").first.click()
            page.wait_for_timeout(600)
            page.screenshot(path=f"{OUT}/peak_paused.png")
            st2=page.evaluate("window.__diary ? {phase:window.__diary.phase, leafProgress:window.__diary.leafProgress, camera:window.__diary.camera} : null")
            log.append({"paused_at":st2})
            paused=True
            break
        page.wait_for_timeout(40)
    if not paused:
        page.screenshot(path=f"{OUT}/peak_missed.png")
    print(json.dumps(log[-6:], indent=1))
    print("paused:", paused, "files:", sorted(os.listdir(OUT)))
    browser.close()
