"""Check the offline motion lab and game in their actual file layout."""
import os
from pathlib import Path
import shutil
import unittest

try:
    from playwright.sync_api import expect, sync_playwright
except ImportError:
    sync_playwright = None

EXAMPLES = Path(__file__).resolve().parents[1] / 'examples'
ART = Path(os.environ.get('CRAFT_ARTIFACTS', EXAMPLES.parent / 'artifacts' / 'motion'))


class MotionExamples(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        chrome = os.getenv('CHROME_PATH') or shutil.which('chromium') or shutil.which('google-chrome')
        if not sync_playwright or not chrome:
            raise unittest.SkipTest('Playwright and installed Chrome required')
        pw = sync_playwright().start()
        cls.addClassCleanup(pw.stop)
        cls.browser = pw.chromium.launch(executable_path=chrome, headless=True)
        cls.addClassCleanup(cls.browser.close)
        ART.mkdir(parents=True, exist_ok=True)

    def page(self, name, width=1440):
        p = self.browser.new_page(viewport={'width': width, 'height': 844 if width < 500 else 900},
                                  has_touch=width < 500, reduced_motion='no-preference')
        self.addCleanup(p.close)
        errors = []
        self.addCleanup(self.assertEqual, errors, [])
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('request', lambda r: None if r.url.startswith(('file:', 'data:')) else errors.append(r.url))
        p.goto((EXAMPLES / ('craft-' + name) / 'index.html').as_uri())
        expect(p.locator('header a')).to_have_attribute('href', '../index.html')
        p.keyboard.press('Tab')
        expect(p.locator('header a')).to_be_focused()
        return p

    def test_game_focus_resume_and_motion(self):
        for width in (1440, 390):
            p = self.page('game', width)
            p.keyboard.press('Tab')
            p.keyboard.press('Tab')
            expect(p.locator('#difficulty')).to_be_focused()
            p.screenshot(path=str(ART / f'garden-{width}.png'))
            p.keyboard.press('Tab')
            p.keyboard.press('Enter')
            p.keyboard.press('ArrowDown')
            p.keyboard.press('Space')
            tile = p.locator('.tile').nth(4)
            expect(tile).to_have_attribute('aria-pressed', 'true')
            expect(tile.locator('.print')).not_to_have_css('transition-duration', '0s')
            p.wait_for_function('document.getAnimations().length === 0')
            p.screenshot(path=str(ART / f'flip-{width}.png'))
            p.keyboard.press('p')
            expect(p.locator('#board')).to_have_js_property('inert', True)
            p.screenshot(path=str(ART / f'pause-{width}.png'))
            p.keyboard.press('p')
            expect(tile).to_be_focused()
            p.emulate_media(reduced_motion='reduce')
            expect(tile.locator('.print')).to_have_css('transition-duration', '0s')
            if width == 390:
                p.locator('#restart').tap()
                expect(p.locator('.tile[aria-pressed=true]')).to_have_count(0)
                tile.tap()
                expect(tile).to_have_attribute('aria-pressed', 'true')

    def test_effects_parameters_and_static_fallback(self):
        for width in (1440, 390):
            p = self.page('effects', width)
            p.keyboard.press('Tab')
            p.keyboard.press('Space')
            expect(p.locator('body')).to_have_attribute('data-running', 'false')
            d = p.locator('#threads path').first.get_attribute('d')
            p.keyboard.press('Tab')
            p.keyboard.press('ArrowRight')
            self.assertNotEqual(d, p.locator('#threads path').first.get_attribute('d'))
            p.screenshot(path=str(ART / f'loom-{width}.png'))
            p.emulate_media(reduced_motion='reduce')
            p.locator('#size').fill('0')
            self.assertFalse(p.locator('#dots').evaluate(
                "c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v)"))
            p.locator('#hue').fill('125')
            expect(p.locator('#stage')).to_have_css('filter', 'hue-rotate(125deg)')
            p.locator('#reset').click()
            expect(p.locator('#arc')).to_have_value('65')
            expect(p.locator('#hue')).to_have_value('0')
            expect(p.locator('#size')).to_have_value('52')
            if width == 390 and p.locator('#shader').get_attribute('data-renderer') == 'webgl':
                can_lose = p.evaluate("""() => {
                    window.loss = document.querySelector('#shader').getContext('webgl')
                        .getExtension('WEBGL_lose_context');
                    return Boolean(window.loss);
                }""")
                if can_lose:
                    p.evaluate('window.loss.loseContext()')
                    expect(p.locator('#shaderStatus')).to_contain_text('上下文丢失')
                    p.evaluate("setTimeout(() => window.loss.restoreContext(), 200)")
                    expect(p.locator('#shader')).to_have_attribute('data-renderer', 'webgl')
                    expect(p.locator('#shader')).to_be_visible()
            p.add_init_script("""const native = HTMLCanvasElement.prototype.getContext;
                HTMLCanvasElement.prototype.getContext = function(type, ...args) {
                  return type === 'webgl' ? null : native.call(this, type, ...args);
                }""")
            p.reload()
            expect(p.locator('#shader')).to_have_attribute('data-renderer', 'css-fallback')
            expect(p.locator('#shaderStatus')).to_contain_text('WebGL 不可用')
            p.screenshot(path=str(ART / f'fallback-{width}.png'))


if __name__ == '__main__':
    unittest.main(verbosity=2)
