"""Playwright play-test for Gobble Run: states, controls, errors, screenshots."""
import sys, time, json
sys.path.insert(0, "/home/hatch/workspace/tools/playwright-test")
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:8123/index.html"
OUT = "/home/hatch/workspace/makefun/build-turkey-run-game/screenshots"
results = {"console_errors": [], "checks": {}}

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    page.on("console", lambda m: results["console_errors"].append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: results["console_errors"].append(str(e)))

    # 1. Title screen
    page.goto(BASE)
    page.wait_for_timeout(1200)
    state = page.evaluate("window.__gobbleRun && window.__gobbleRun.state")
    results["checks"]["title_state"] = state
    page.screenshot(path=f"{OUT}/1-title.png")

    # 2. Start with Enter, move right, jump, dash
    page.keyboard.press("Enter")
    page.wait_for_timeout(500)
    results["checks"]["after_enter"] = page.evaluate("window.__gobbleRun.state")
    page.keyboard.down("ArrowRight")
    page.wait_for_timeout(1800)
    page.keyboard.press("ArrowUp")
    page.wait_for_timeout(400)
    page.keyboard.press("Shift")
    page.wait_for_timeout(1200)
    page.keyboard.up("ArrowRight")
    g = page.evaluate("({x: window.__gobbleRun.turkey.x, score: window.__gobbleRun.score, farmer: window.__gobbleRun.farmer.state, lives: window.__gobbleRun.lives})")
    results["checks"]["after_play"] = g
    page.wait_for_timeout(600)
    page.screenshot(path=f"{OUT}/2-play.png")

    # 3. Hide: walk to a haystack and hold Down (turkey near x=520)
    page.keyboard.down("ArrowLeft")
    page.wait_for_timeout(900)
    page.keyboard.up("ArrowLeft")
    page.keyboard.down("ArrowDown")
    page.wait_for_timeout(700)
    results["checks"]["hidden"] = page.evaluate("window.__gobbleRun.turkey.hidden")
    page.keyboard.up("ArrowDown")
    page.wait_for_timeout(300)

    # 4. Pause toggle
    page.keyboard.press("p")
    page.wait_for_timeout(200)
    results["checks"]["paused"] = page.evaluate("window.__gobbleRun.paused")
    page.keyboard.press("p")

    # 5. Caught end screen via scene param, then restart with R
    page.goto(BASE + "?scene=caught")
    page.wait_for_timeout(800)
    results["checks"]["caught_state"] = page.evaluate("window.__gobbleRun.state")
    page.keyboard.press("r")
    page.wait_for_timeout(400)
    results["checks"]["after_restart"] = page.evaluate("window.__gobbleRun.state")

    # 6. Escaped end screen (cover candidate check) + farmer catch path
    page.goto(BASE + "?scene=escaped")
    page.wait_for_timeout(800)
    results["checks"]["escaped_state"] = page.evaluate("window.__gobbleRun.state")
    page.screenshot(path=f"{OUT}/3-escaped.png")

    # 7. Farmer catch: force farmer onto turkey in play scene
    page.goto(BASE + "?scene=play")
    page.wait_for_timeout(500)
    page.evaluate("() => { const g = window.__gobbleRun; g.farmer.x = g.turkey.x; g.farmer.y = g.turkey.y; g.turkey.invuln = 0; }")
    page.wait_for_timeout(400)
    results["checks"]["lives_after_catch"] = page.evaluate("window.__gobbleRun.lives")

    # 8. Oven hit in stage 3 (teleport turkey into oven zone)
    page.evaluate("() => { const g = window.__gobbleRun; g.loadStage(2); g.state='play'; g.turkey.x = 1500; g.turkey.y = 560; g.turkey.invuln = 0; }")
    page.wait_for_timeout(400)
    results["checks"]["lives_after_oven"] = page.evaluate("window.__gobbleRun.lives")
    results["checks"]["stage3"] = page.evaluate("window.__gobbleRun.stageIndex")

    browser.close()

print(json.dumps(results, indent=2))
