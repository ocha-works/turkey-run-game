"""Retake the three Gobble Run screenshots with clean compositions."""
import sys
sys.path.insert(0, "/home/hatch/workspace/tools/playwright-test")
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:8123/index.html"
OUT = "/home/hatch/workspace/makefun/build-turkey-run-game/screenshots"
errors = []

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)

    page.goto(BASE)
    page.wait_for_timeout(1500)
    page.screenshot(path=f"{OUT}/1-title.png")

    page.goto(BASE + "?scene=play")
    page.wait_for_timeout(700)
    page.screenshot(path=f"{OUT}/2-play.png")

    page.goto(BASE + "?scene=escaped")
    page.wait_for_timeout(1200)
    page.screenshot(path=f"{OUT}/3-escaped.png")
    browser.close()

print("errors:", errors)
print("done")
