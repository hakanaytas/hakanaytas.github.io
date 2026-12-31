"""Run with Playwright and Chromium against a local HTTP server serving cephe/."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as driver:
    browser = driver.chromium.launch(
        executable_path=os.getenv("CHROMIUM"), args=["--disable-webgl"]
    )
    context = browser.new_context(has_touch=True, is_mobile=True,
                                  viewport={"width": 820, "height": 390})
    page = context.new_page()
    page.goto(os.environ.get("GAME_URL", "http://127.0.0.1:8080/"))
    page.frame_locator("iframe").locator("#identity .gold").tap()
    game = page.frame(url="**/oyun.html*")
    game.tap("#start")
    game.tap("[data-mode=D]")
    game.tap("#go21")
    game.tap('[data-gun="0"]')
    game.wait_for_function("playing && !choosing && me.cd<=0")
    assert game.locator("#cards button[data-gun]").count() == 20
    game.evaluate("()=>{ammo=8;me.hp=74;me.immune=0}")
    game.tap("#ammo")
    game.tap('[data-gun="4"]')
    assert game.evaluate("wp===4 && me.w===4")
    game.evaluate("()=>{me.x=sites[0].x;me.z=sites[0].z}")
    game.tap("#ammo")
    assert game.evaluate("!swapping && !$('picker').open")
    game.evaluate("()=>{[me.x,me.z]=me.origin}")
    game.press("body", "b")
    game.tap('[data-gun="0"]')
    assert game.evaluate("ammo===8 && me.hp===74 && me.immune<=0")
    game.evaluate("ammo=15")
    session = context.new_cdp_session(page)

    def send(action, *points):
        session.send("Input.dispatchTouchEvent", {
            "type": "touch" + action,
            "touchPoints": [dict(x=x, y=y, id=i) for i, x, y in points],
        })

    def center(selector, i):
        box = game.locator(selector).bounding_box()
        return i, box["x"] + box["width"]/2, box["y"] + box["height"]/2

    pad, sight, trigger = center("#pad", 1), (2, 535, 180), center("#fire", 3)
    initial = game.evaluate("me.a")
    send("Start", pad)
    send("Start", pad, sight)
    send("Start", pad, sight, trigger)
    pad, sight = (1, pad[1], pad[2]-45), (2, 575, 165)
    send("Move", pad, sight, trigger)
    game.wait_for_function("fire && jz<0 && ammo<=12", timeout=4000)
    assert game.evaluate("me.a") != initial
    assert game.evaluate("!zoom && shell.visualViewport.scale===1 && visualViewport.scale===1")
    send("End", sight)
    game.wait_for_function("fire && jz<0 && ammo<=10", timeout=3000)
    send("End", trigger)
    game.wait_for_function("!fire && jz<0", timeout=2000)
    remaining = game.evaluate("ammo")
    page.wait_for_timeout(400)
    assert remaining == game.evaluate("ammo")
    send("End")
    game.tap("#quickExit")
    game.tap("#stay25")
    assert game.evaluate("!paused")
    game.tap("#quickExit")
    game.tap("#leave25")
    page.frame_locator("iframe").locator("#start").wait_for(state="visible")
    assert page.evaluate("!!document.fullscreenElement")
    assert page.evaluate("visualViewport.scale===1")
    page.frame_locator("iframe").locator('[aria-label="Tam ekran"]').tap()
    page.wait_for_function("!document.fullscreenElement && visualViewport.scale===1")
    browser.close()
