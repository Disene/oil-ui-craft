"""Exercise select-family hints through the existing real-browser shoot harness."""
import json
import unittest

if __package__:
    from . import test_shoot
else:
    import test_shoot


class SelectFamilyTests(unittest.TestCase):
    # Reuse the CLI fixture without inheriting or rediscovering the full suite.
    setUpClass = classmethod(test_shoot.ShootBrowserTests.setUpClass.__func__)
    setUp = test_shoot.ShootBrowserTests.setUp
    shoot = test_shoot.ShootBrowserTests.shoot
    audit_sample = test_shoot.ShootBrowserTests.audit_sample

    def family(self, markup, *args):
        rows = self.audit_sample("""
            <style>
            select {width:180px; background:white; border-radius:4px; font:16px sans-serif; padding:8px 32px}
            .other {height:48px; font-weight:bold; background:#eee; border-radius:10px; padding-inline-end:38px}
            </style>
            <form><select id="base"><option>Private label</option></select></form>
        """ + markup, "--craft-check", "--size", "640x780", *args)
        return next((h for h in rows[0]["lint"] if h["rule"] == "craftSelectFamily"), None)

    def test_cross_form_and_dialog_differences(self):
        hint = self.family("""
            <style>
            .icon {appearance:none; background:white url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3C/svg%3E") right 8px center / 16px no-repeat}
            </style>
            <form><select id="arrow" class="icon"><option>Private choice</option></select></form>
            <dialog open><select id="changed" class="other"></select></dialog>
            <nav>
                <select class="icon"></select>
                <select class="icon" style="background-position:right 12px center;border:3px solid red"></select>
            </nav>
        """)
        self.assertIsNotNone(hint)
        self.assertEqual(hint["count"], 3)
        first, second, third = hint["examples"]
        for token in ("#arrow", "#base", "箭头模式", "末端图标"):
            self.assertIn(token, first)
        for token in ("#changed", "#base", "高度", "字体", "圆角", "内边距", "底色"):
            self.assertIn(token, second)
        self.assertIn("箭头图形或位置", third)
        self.assertIn("描边", third)
        self.assertNotIn("Private", json.dumps(hint))
        self.assertNotIn("data:", json.dumps(hint))

    def test_states_and_distinct_contexts_are_excluded(self):
        self.assertIsNone(self.family("""
            <select class="other" id="focused"></select>
            <select class="other" disabled></select><select class="other" hidden></select>
            <select class="other" multiple></select><select class="other" size="2"></select>
            <select class="other" aria-invalid="true"></select><select class="other" required></select>
            <div role="toolbar"><select class="other"></select></div>
            <nav><select class="other"></select></nav>
            <table><tr><td><select class="other"></select></td></tr></table>
            <label data-craft-variant="small"><select class="other"></select></label>
            <select class="other" data-craft-variant="small"></select>
            <select style="padding-inline-end:33px;background:#fdfdfd"></select>
        """, "--steps", "key Tab; key Tab"))

    def test_matching_explicit_variants_still_compared(self):
        hint = self.family("""
            <div data-craft-variant="compact"><select class="other" id="compact"></select></div>
            <select data-craft-variant="compact" id="peer"></select>
        """)
        self.assertIsNotNone(hint)
        self.assertEqual(hint["count"], 1)
        self.assertIn("#compact", hint["examples"][0])
        self.assertIn("#peer", hint["examples"][0])
