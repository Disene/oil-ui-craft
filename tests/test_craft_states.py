"""Exercise keyboard focus, pointer states and selection on the offline reading list."""
import os
from pathlib import Path
import shutil
import unittest

try:
    from playwright.sync_api import expect, sync_playwright
except ImportError:
    sync_playwright = None

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / 'examples' / 'craft-states' / 'index.html'
ART = Path(os.environ.get('CRAFT_ARTIFACTS', ROOT / 'artifacts' / 'states'))


class CraftStates(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        chrome = (os.getenv('CHROME_PATH') or shutil.which('chrome') or
                  shutil.which('chromium') or shutil.which('google-chrome'))
        if not sync_playwright or not chrome:
            raise unittest.SkipTest('Playwright and installed Chrome required')
        pw = sync_playwright().start()
        cls.addClassCleanup(pw.stop)
        cls.browser = pw.chromium.launch(executable_path=chrome, headless=True)
        cls.addClassCleanup(cls.browser.close)
        ART.mkdir(parents=True, exist_ok=True)

    def test_inline_link_and_three_native_selects(self):
        for width in (1440, 390, 320):
            with self.subTest(width=width):
                p = self.browser.new_page(viewport={'width': width, 'height': 844})
                self.addCleanup(p.close)
                p.goto((PAGE.parent / 'choices.html').as_uri())
                expect(p.locator('.links p a')).to_have_css('text-decoration-line', 'underline')
                expect(p.locator('.destination')).to_have_css('text-decoration-line', 'none')
                expect(p.locator('button[type=reset]')).to_have_css('text-decoration-line', 'none')
                fields = p.locator('select')
                self.assertEqual(len(set(fields.evaluate_all(
                    "els => els.map(el => getComputedStyle(el).getPropertyValue('--indicator'))"))), 3)
                for field in fields.all():
                    field.select_option(index=1)
                p.locator('button[type=reset]').click()
                self.assertEqual(fields.evaluate_all('els => els.map(el => el.selectedIndex)'), [0, 0, 0])
                self.assertTrue(p.evaluate('document.documentElement.scrollWidth <= innerWidth'))
                p.locator('.links p a').click()
                expect(p.locator('#finder [role=combobox]')).to_be_visible()

    def test_reading_list(self):
        for width in (1440, 390, 320):
            with self.subTest(width=width):
                p = self.browser.new_page(viewport={'width': width, 'height': 900 if width > 500 else 844})
                self.addCleanup(p.close)
                errors = []
                p.on('pageerror', lambda e: errors.append(str(e)))
                p.on('request', lambda r: None if r.url.startswith('file:') else errors.append(r.url))
                p.goto(PAGE.as_uri())

                def shot(state):
                    self.assertTrue(p.evaluate('document.documentElement.scrollWidth <= innerWidth'))
                    p.screenshot(path=str(ART / f'states-{width}-{state}.png'), full_page=True,
                                 animations='disabled')

                def tab(control, offset):
                    before = control.bounding_box()
                    p.keyboard.press('Tab')
                    expect(control).to_be_focused()
                    expect(control).to_have_css('outline-style', 'solid')
                    expect(control).to_have_css('outline-offset', offset)
                    self.assertEqual(before, control.bounding_box())

                link = p.locator('header .brand')
                name = p.get_by_role('textbox')
                save = p.get_by_role('button')
                first, second, third = p.get_by_role('checkbox').all()
                tab(link, '0px')
                tab(p.locator('header [aria-current]'), '0px')
                tab(p.locator('a[href="choices.html"]'), '0px')
                tab(name, '0px')
                shot('name')
                tab(save, '2px')
                shot('button')
                tab(first, '-3px')
                expect(first).to_be_checked()
                shot('both')
                tab(second, '-3px')
                expect(second).not_to_be_checked()
                expect(first).to_be_checked()
                shot('focus')
                p.keyboard.press('Space')
                expect(second).to_be_checked()
                expect(p.locator('#total')).to_contain_text('26 分钟')
                tab(third, '-3px')
                expect(second).to_be_checked()
                p.keyboard.press('Space')
                first.click()
                second.click()
                expect(save).to_be_disabled()
                shot('disabled')

                p.emulate_media(reduced_motion='reduce')
                row = p.locator('.rows label').nth(1)
                expect(row).to_have_css('transition-duration', '0s')
                p.mouse.move(0, 0)
                normal = row.evaluate('el => getComputedStyle(el).backgroundColor')
                second.hover()
                hovered = row.evaluate('el => getComputedStyle(el).backgroundColor')
                p.mouse.down()
                pressed = row.evaluate('el => getComputedStyle(el).backgroundColor')
                self.assertEqual(len({normal, hovered, pressed}), 3)
                expect(second).not_to_be_checked()
                shot('pressed')
                p.mouse.up()
                expect(second).to_be_checked()
                expect(save).to_be_enabled()
                name.fill('  ')
                save.click()
                expect(name).to_be_focused()
                expect(name).to_have_attribute('aria-invalid', 'true')
                expect(p.get_by_role('alert')).to_contain_text('清单名称')
                shot('error')
                name.fill('周末散步时沿街观察到的城市细节与老城记忆')
                name.press('Enter')
                expect(p.locator('#saved')).to_contain_text('沿着旧城墙')
                expect(p.get_by_role('alert')).to_be_empty()
                shot('saved')
                p.emulate_media(forced_colors='active')
                tab(save, '2px')
                tab(first, '-3px')
                shot('forced')
                link.click()
                expect(p).to_have_url((PAGE.parent.parent / 'index.html').as_uri())
                self.assertEqual(errors, [])


if __name__ == '__main__':
    unittest.main(verbosity=2)
