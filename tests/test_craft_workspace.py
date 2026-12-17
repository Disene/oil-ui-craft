"""Focused real-browser checks for the independently authored adaptive-workspace example."""
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import ux_journey


class WorkspaceFixtureTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.fixture = ROOT / "examples" / "adaptive-workspace.html"
        if not cls.fixture.exists():
            raise AssertionError("Example HTML not found")

    def test_fixture_contains_visible_labels(self):
        content = self.fixture.read_text(encoding="utf-8")
        for mark in ('<label for="query">', '<label for="state">', 'id="backList"', 'id="bulkTitle"', 'prefers-reduced-motion'):
            self.assertIn(mark, content)
        self.assertIn("不执行账号修改", content)
        self.assertNotIn("fetch(", content)

    def assert_journey(self, viewport, steps):
        try:
            from playwright.sync_api import sync_playwright
            with sync_playwright() as pw:
                browser, _ = ux_journey.launch(pw, None)
                browser.close()
        except Exception as exc:
            self.skipTest("Optional Playwright Chromium unavailable: " + type(exc).__name__)
        with tempfile.TemporaryDirectory(prefix="oil-craft-workspace-") as temp:
            report = ux_journey.run({"name": "workbench", "viewport": viewport, "steps": [
                {"action": "loadHtml", "file": str(self.fixture)}, *steps,
            ]}, Path(temp))
            self.assertEqual(report["execution_status"], "pass", report)
            self.assertEqual(report["status"], "pass", report)
            self.assertFalse(report["browser_errors"])

    def test_content_width_at_css_zoom(self):
        try:
            from playwright.sync_api import sync_playwright
        except ImportError:
            self.skipTest('Optional Playwright not installed')
        with sync_playwright() as pw:
            browser, _ = ux_journey.launch(pw, None)
            try:
                for width in (320, 390, 768, 1024, 1440):
                    page = browser.new_page(viewport={"width": width, "height": 900})
                    page.set_content(self.fixture.read_text(encoding="utf-8"))
                    for zoom in ("100%", "200%"):
                        page.evaluate("z => document.body.style.zoom = z", zoom)
                        overflow = page.evaluate("Math.max(document.body.scrollWidth,document.documentElement.scrollWidth)-innerWidth")
                        self.assertLessEqual(overflow, 3, (width, zoom, overflow))
                    page.close()
            finally:
                browser.close()

    def test_mobile_batch_entry_and_focus(self):
        self.assert_journey("390x844", [
            {"action": "expectHidden", "target": "#selectedBar"},
            {"action": "check", "target": 'input[data-select="content-editor"]'},
            {"action": "expectText", "target": "#selectedCount", "value": "已选 1 个"},
            {"action": "click", "target": "#jump"},
            {"action": "expectVisible", "target": "#bulk"},
            {"action": "expectFocused", "target": "#bulkTitle"},
            {"action": "click", "target": "#cancelBatch"},
            {"action": "expectHidden", "target": "#bulk"},
            {"action": "expectFocused", "target": "#jump"},
            {"action": "expectNoDocumentOverflow"},
        ])

    def test_mobile_detail_return(self):
        self.assert_journey("390x844", [
            {"action": "click", "target": 'button[data-open="content-reviewer"]'},
            {"action": "expectVisible", "target": "#detail"},
            {"action": "expectFocused", "target": "#detailTitle"},
            {"action": "expectText", "target": "#permissionInfo", "value": "可发布"},
            {"action": "click", "target": "#backList"},
            {"action": "expectFocused", "target": 'button[data-open="content-reviewer"]'},
            {"action": "expectNoDocumentOverflow"},
        ])

    def test_desktop_compare_without_overflow(self):
        self.assert_journey("1440x900", [
            {"action": "expectVisible", "target": ".headingrow"},
            {"action": "click", "target": 'button[data-open="pilot-admin"]'},
            {"action": "expectText", "target": "#permissionInfo", "value": "可管理"},
            {"action": "click", "target": '[data-demo="导入"]'},
            {"action": "expectVisible", "target": "#infoDialog"},
            {"action": "expectFocused", "target": "#closeDialog"},
            {"action": "press", "key": "Escape"},
            {"action": "expectHidden", "target": "#infoDialog"},
            {"action": "expectFocused", "target": '[data-demo="导入"]'},
            {"action": "expectNoDocumentOverflow"},
        ])


    def test_edit_and_cross_filter_batch(self):
        from playwright.sync_api import sync_playwright, expect
        with sync_playwright() as pw:
            browser, _ = ux_journey.launch(pw, None)
            try:
                page = browser.new_page(viewport={"width": 390, "height": 844})
                page.goto(self.fixture.as_uri())
                page.locator('[data-select="content-editor"]').check()
                page.select_option("#state", "off")
                page.locator('[data-select="former-support"]').check()
                expect(page.locator("#selectedCount")).to_contain_text("筛选外 1 个")
                page.click("#jump")
                expect(page.locator("#bulkTargets li")).to_have_count(2)
                expect(page.locator("#impact")).to_contain_text("将修改 1 个")
                page.click("#applyBatch")
                expect(page.locator("#selectedBar")).to_be_hidden()
                expect(page.locator(".accountrow")).to_have_count(2)
                page.click('[data-open="content-editor"]')
                page.click("#edit")
                page.fill("#displayName", " ")
                page.click("#save")
                expect(page.locator("#displayName")).to_be_focused()
                expect(page.locator("#formError")).to_be_visible()
                page.fill("#displayName", "跨境业务亚太地区多语言售后支持团队")
                page.select_option("#newState", "on")
                page.click("#save")
                expect(page.locator("#receipt")).to_contain_text("已移出")
                expect(page.locator(".accountrow")).to_have_count(1)
                page.click("#reset")
                page.click('[data-open="content-editor"]')
                expect(page.locator("#detailTitle")).to_have_text("跨境业务亚太地区多语言售后支持团队")
                expect(page.locator("#detailInfo")).to_contain_text("启用")
            finally:
                browser.close()

    def test_create_duplicate_import_and_keyboard_focus(self):
        from playwright.sync_api import sync_playwright, expect
        with sync_playwright() as pw:
            browser, _ = ux_journey.launch(pw, None)
            try:
                page = browser.new_page(viewport={"width": 1440, "height": 900})
                page.goto(self.fixture.as_uri())
                fields = page.locator("#filter input,#filter select")
                geometry = fields.evaluate_all("""els => els.map(el => {
                  const s = getComputedStyle(el);
                  return [s.backgroundColor, s.height, s.border, s.borderRadius];
                })""")
                self.assertEqual(geometry, [geometry[0]] * 3)
                page.keyboard.press("/")
                expect(page.locator("#query")).to_be_focused()
                page.keyboard.press("Tab")
                expect(page.locator("#role")).to_be_focused()
                expect(page.locator("#role")).to_have_css("outline-offset", "0px")
                role = page.locator("#role")
                self.assertTrue(role.evaluate("""el => {
                  const s = getComputedStyle(el);
                  return s.outlineStyle === 'solid' && s.outlineColor === s.borderTopColor;
                }"""))
                page.click('[data-demo="创建"]')
                page.click("#save")
                name = page.locator("#displayName")
                expect(name).to_be_focused()
                expect(name).to_have_attribute("aria-describedby", "formError")
                name.hover()
                edge = name.evaluate("el => getComputedStyle(el).outlineColor")
                expect(name).to_have_css("outline-style", "solid")
                expect(name).to_have_css("border-top-color", edge)
                expect(page.locator("#identifier")).to_have_css("border", geometry[0][2])
                page.keyboard.press("Tab")
                expect(name).not_to_have_css("border-top-color", edge)
                expect(page.locator("#formError")).to_be_visible()
                page.fill("#displayName", "林悦")
                expect(page.locator("#formError")).to_be_hidden()
                page.fill("#identifier", "new-editor")
                page.click("#save")
                expect(page.locator("#detailTitle")).to_have_text("林悦")
                page.click('[data-demo="导入"]')
                lines = "温言, editor-west\n陈曦, NEW-EDITOR"
                page.fill("#importList", lines)
                page.click("#save")
                expect(page.locator("#formError")).to_contain_text("第 2 行")
                expect(page.locator("#importList")).to_have_value(lines)
                expect(page.locator(".accountrow")).to_have_count(11)
                page.fill("#importList", lines.replace("NEW-EDITOR", "editor-east"))
                page.click("#save")
                expect(page.locator(".accountrow")).to_have_count(13)
                page.click('[data-demo="操作记录"]')
                expect(page.locator("#logs li")).to_have_count(2)
                page.keyboard.press("Escape")
                expect(page.locator('[data-demo="操作记录"]')).to_be_focused()
                page.reload()
                expect(page.locator(".accountrow")).to_have_count(10)
            finally:
                browser.close()

    def test_account_name_hover_is_not_underline(self):
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            browser, _ = ux_journey.launch(pw, None)
            try:
                for motion in ("no-preference", "reduce"):
                    page = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion=motion)
                    page.set_content(self.fixture.read_text(encoding="utf-8"))
                    button = page.locator('button[data-open="content-editor"]')
                    original = button.evaluate('(el) => getComputedStyle(el).color')
                    button.hover()
                    # Wait for the cosmetic transition to settle, not for an asynchronous business state.
                    page.wait_for_timeout(210 if motion == "no-preference" else 15)
                    self.assertEqual(button.evaluate('(el) => getComputedStyle(el).textDecorationLine'), 'none')
                    self.assertNotEqual(button.evaluate('(el) => getComputedStyle(el).color'), original)
                    row = page.locator('.accountrow').first
                    self.assertNotEqual(row.evaluate('(el) => getComputedStyle(el).backgroundColor'), 'rgba(0, 0, 0, 0)')
                    page.close()
            finally:
                browser.close()

    def test_interaction_motion_and_reduced_motion(self):
        from playwright.sync_api import sync_playwright, expect
        with sync_playwright() as pw:
            browser, _ = ux_journey.launch(pw, None)
            try:
                for motion in ("no-preference", "reduce"):
                    page = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion=motion)
                    page.set_content(self.fixture.read_text(encoding="utf-8"))
                    page.evaluate('''() => {
                      window.__detailMotionCalls = 0;
                      const original = Element.prototype.animate;
                      Element.prototype.animate = function(...args) {
                        if (this.id === 'detail') window.__detailMotionCalls++;
                        return original.apply(this, args);
                      };
                    }''')
                    page.locator('button[data-open="content-reviewer"]').click()
                    expect(page.locator('#detailTitle')).to_be_focused()
                    self.assertEqual(page.evaluate('window.__detailMotionCalls'), 1 if motion == 'no-preference' else 0)
                    page.locator('#backList').click()
                    expect(page.locator('button[data-open="content-reviewer"]')).to_be_focused()
                    page.locator('input[data-select="content-editor"]').check()
                    selected_animation = page.locator('#selectedBar').evaluate('(el) => getComputedStyle(el).animationName')
                    self.assertEqual(selected_animation, 'craft-selection-in' if motion == 'no-preference' else 'none')
                    page.locator('[data-demo="导入"]').click()
                    expect(page.locator('#closeDialog')).to_be_focused()
                    dialog_animation = page.locator('#infoDialog').evaluate('(el) => getComputedStyle(el).animationName')
                    self.assertEqual(dialog_animation, 'craft-dialog-in' if motion == 'no-preference' else 'none')
                    page.keyboard.press('Escape')
                    expect(page.locator('[data-demo="导入"]')).to_be_focused()
                    page.close()
            finally:
                browser.close()


if __name__ == "__main__":
    unittest.main()
