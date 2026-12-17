"""Offline regression cases for the Craft gallery and the Chinese bookshop."""
from pathlib import Path
import sys
import unittest

try:
    from playwright.sync_api import sync_playwright, expect
except ImportError:
    sync_playwright = None

ROOT = Path(__file__).resolve().parents[1]
EXAMPLES = ROOT / 'examples'
sys.path.insert(0, str(ROOT / 'scripts'))
import ux_journey


class Bookshop(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if not sync_playwright:
            raise unittest.SkipTest('Optional Playwright not installed')
        pw = sync_playwright().start()
        cls.addClassCleanup(pw.stop)
        try:
            cls.browser, _ = ux_journey.launch(pw, None)
        except RuntimeError as exc:
            raise unittest.SkipTest(str(exc))
        cls.addClassCleanup(cls.browser.close)

    def page(self, width, path):
        p = self.browser.new_page(viewport={'width': width, 'height': 844}, reduced_motion='reduce')
        self.addCleanup(p.close)
        errors = []
        self.addCleanup(self.assertEqual, errors, [])
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('request', lambda r: None if r.url.startswith(('file:', 'data:')) else errors.append(r.url))
        p.goto((EXAMPLES / path).as_uri())
        return p

    def test_gallery_links_and_keyboard(self):
        p = self.page(320, 'index.html')
        links = p.locator('nav a').evaluate_all('items => items.map(a => a.getAttribute("href"))')
        self.assertEqual(len(set(links)), 9)
        for target in links:
            self.assertTrue((EXAMPLES / target).is_file(), target)
        p.keyboard.press('Tab')
        expect(p.locator('nav a').first).to_be_focused()
        p.keyboard.press('Enter')
        expect(p.locator('#list button')).to_have_count(6)
        p.locator('footer a').click()
        expect(p.locator('nav a')).to_have_count(9)

    def test_desktop_previews_follow_input_without_stealing_focus(self):
        p = self.page(1280, 'index.html')
        rows = p.locator('nav a')
        self.assertTrue(p.evaluate('Array.from(document.images).every(i => i.naturalWidth > 0)'))
        rows.nth(6).hover()
        expect(rows.nth(6)).to_have_attribute('data-preview', '')
        p.keyboard.press('Tab')
        expect(rows.first).to_be_focused()
        expect(rows.first).to_have_attribute('data-preview', '')
        expect(rows.first.locator('.print')).to_have_css('translate', 'none')
        expect(p.locator('nav [data-preview]')).to_have_count(1)

    def test_search_and_return(self):
        for width in (1280, 390, 320):
            with self.subTest(width=width):
                p = self.page(width, 'craft-bookshop/new.html')
                query = p.locator('#query')
                query.fill('没有这本书')
                expect(p.locator('#empty')).to_be_visible()
                p.locator('#reset').click()
                expect(query).to_be_focused()
                expect(p.locator('#list button')).to_have_count(6)
                # A title can wrap to a lone glyph even without page overflow.
                height = p.locator('li strong').first.evaluate(
                    'e => e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)')
                self.assertLess(height, 1.2)
                query.fill('漫长')
                p.keyboard.press('Tab')
                p.keyboard.press('Enter')
                expect(p.locator('dialog')).to_be_visible()
                expect(p.locator('#quantity')).to_have_text('7 册')
                expect(p.locator('#shelf')).to_have_text('A-03')
                p.keyboard.press('Escape')
                expect(query).to_have_value('漫长')
                expect(p.locator('#list button')).to_be_focused()
                query.fill('山海之间')
                p.locator('#list button').click()
                expect(p.locator('#quantity')).to_have_text('0 册')

    def test_long_selection_error_recovery_and_receipt(self):
        for width in (1280, 390, 320):
            with self.subTest(width=width):
                p = self.page(width, 'craft-bookshop/edit.html')
                store, title, qty = (p.locator('#'+key) for key in ('store', 'title', 'qty'))
                name = '城市文化中心地下一层联合展售点'
                store.select_option(label=name)
                expect(store).to_have_value(name)
                for field in (store, title, qty):
                    expect(field).to_have_css('background-color', 'rgb(255, 255, 255)')
                self.assertTrue(store.evaluate("""e => {
                    const c=document.createElement('canvas').getContext('2d'), s=getComputedStyle(e);
                    c.font=s.fontWeight+' '+s.fontSize+' '+s.fontFamily;
                    return c.measureText(e.value).width <= e.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)
                }"""))
                title.fill('  ')
                qty.fill('0')
                p.locator('#stock button[type=submit]').click()
                expect(title).to_be_focused()
                expect(title).to_have_css('outline-offset', '0px')
                expect(p.locator('[aria-invalid=true]')).to_have_count(2)
                p.keyboard.press('Tab')
                expect(qty).to_be_focused()
                expect(p.locator('#titleError')).to_be_visible()
                expect(p.locator('#qtyError')).to_be_visible()
                title.fill('漫长的旅程：城市植物图鉴（典藏修订版）')
                qty.fill('1.5')
                qty.press('Enter')
                expect(qty).to_be_focused()
                expect(p.locator('#log li')).to_have_count(0)
                qty.fill('12')
                qty.press('Enter')
                expect(p.locator('#log li')).to_have_count(1)
                for part in (name, '修订版', '12 册'):
                    expect(p.locator('#log li')).to_contain_text(part)
                self.assertTrue(p.evaluate("document.documentElement.scrollWidth <= innerWidth"))
                p.set_viewport_size({'width': 260, 'height': 810})
                expect(p.locator('#storeCopy')).to_have_text(name)
                if store.evaluate("e => getComputedStyle(e).appearance === 'base-select'"):
                    # Keep long values out of the icon gutter even when the picker is closed.
                    self.assertTrue(store.evaluate("""e => {
                        const text = e.querySelector('selectedcontent');
                        return text.scrollWidth > text.clientWidth &&
                            text.getBoundingClientRect().right <= e.getBoundingClientRect().right -
                                parseFloat(getComputedStyle(e).paddingInlineEnd);
                    }"""))
                store.select_option(index=0)
                expect(p.locator('#storeCopy')).to_be_hidden()
