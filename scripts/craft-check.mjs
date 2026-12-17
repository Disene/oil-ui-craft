// Executed in the page by shoot.mjs. Read layout only: never focus, open, select
// or submit a control. Keep field values, option labels and page text out of examples.
export function craftHints({ all, css, shown, opacity, textControl, rgba, ctx, focusOutline }) {
  const results = new Map();
  const identify = el => el.localName + (el.id ? "#" + el.id : "");
  function hint(rule, label, element, detail) {
    if (!results.has(rule)) results.set(rule, { rule, label, count: 0, examples: [] });
    const entry = results.get(rule);
    entry.count++;
    if (entry.examples.length < 3) entry.examples.push(identify(element) + " · " + detail);
  }

  // A deliberate gap can separate a filled button from a similar-coloured
  // ring. Check available space, including for outlines with offset zero.
  if (focusOutline?.status === "measured") {
    const el = document.activeElement;
    const rect = el.getBoundingClientRect();
    const reach = focusOutline.widthPx + focusOutline.offsetPx;
    const s = css(el);
    // Invalid fields can have two competing outlines even with ample room.
    // A separated ring on a solid action is a different case.
    if (textControl(el) && el.matches('[aria-invalid="true"], :user-invalid') &&
        focusOutline.offsetPx > 0 && parseFloat(s.borderTopWidth) > 0 &&
        rgba(s.borderTopColor).a > .5 && s.borderTopColor !== s.outlineColor) {
      hint("craftFocusLayers", "出错字段有分离的异色双边，请核对焦点和报错能否同时辨认", el,
        "边框 " + s.borderTopWidth + " · 间距 " + focusOutline.offsetPx + "px · 轮廓 " + focusOutline.widthPx + "px");
    }
    if (reach > 0 && el.getClientRects().length === 1) {
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const s = css(p);
        if (s.display === "contents" || s.display === "inline") continue;
        const clips = v => ["hidden","clip","scroll","auto"].includes(v);
        const box = p.getBoundingClientRect();
        const left = box.left + p.clientLeft, top = box.top + p.clientTop;
        if ((clips(s.overflowX) && (rect.left - reach < left - .5 || rect.right + reach > left + p.clientWidth + .5)) ||
            (clips(s.overflowY) && (rect.top - reach < top - .5 || rect.bottom + reach > top + p.clientHeight + .5))) {
          hint("craftFocusClip", "焦点轮廓可能被祖先容器裁切，请查看四边", el,
            "向外 " + reach + "px · " + identify(p));
          break;
        }
        if (p.matches(":modal")) break;
      }
      for (const peer of all) {
        if (peer.tabIndex < 0 || el.contains(peer) || peer.contains(el) ||
            peer.matches(":disabled") || peer.closest("[inert]") || !shown(peer) || opacity(peer) < .1) continue;
        if (el.closest(":modal") !== peer.closest(":modal")) continue;
        const r = peer.getBoundingClientRect();
        // Only rectilinear neighbours with a common span, not diagonals or overlays.
        const dx = Math.max(rect.left - r.right, r.left - rect.right);
        const dy = Math.max(rect.top - r.bottom, r.top - rect.bottom);
        const gap = Math.max(dx, dy);
        if (Math.min(dx, dy) < -2 && gap >= 0 && gap < reach - .25) {
          hint("craftFocusOverlap", "焦点轮廓可能碰到相邻操作，请核对留白或内收方案", el,
            "向外 " + reach + "px · 距 " + identify(peer) + " 约 " + Math.round(gap) + "px");
          break;
        }
      }
    }
  }

  // Only compare like controls in a common task. An SVG arrow need not affect
  // the field's fill. Skip translucent layers and complex backdrops.
  function fieldColor(field) {
    for (let node = field; node; node = node.parentElement) {
      const s = css(node);
      if (s.backgroundImage !== "none" && (node !== field || !field.matches("select") ||
          s.backgroundRepeat !== "no-repeat")) return;
      const c = rgba(s.backgroundColor);
      if (c.a === 1) return [c.r, c.g, c.b];
      if (c.a > 0) return;
    }
  }
  const forms = new Map();
  const fields = all.filter(el => textControl(el) && !el.matches(":disabled,[readonly],[aria-disabled=true]") &&
    !el.closest("[inert]") && shown(el) && opacity(el) >= .99);
  for (const field of fields) {
    const group = field.closest("fieldset,form,[role=form],dialog");
    if (group) {
      if (!forms.has(group)) forms.set(group, []);
      forms.get(group).push(field);
    }
    if (!ctx || !field.matches("select") || field.multiple || field.size > 1) continue;
    const s = css(field);
    // Native arrow gutters vary by platform. Compare the closed selection and
    // the widest alternative without changing the selected value.
    const available = field.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)
      - (s.appearance === "none" ? 0 : 16);
    if (available <= 0) continue;
    ctx.font = [s.fontStyle, s.fontWeight, s.fontSize, s.fontFamily].join(" ");
    ctx.letterSpacing = s.letterSpacing === "normal" ? "0px" : s.letterSpacing;
    const measure = o => o ? ctx.measureText(o.label.trim()).width : 0;
    const current = measure(field.selectedOptions[0]);
    let widest = current;
    for (const option of field.options) {
      if (!option.hidden && !option.disabled) widest = Math.max(widest, measure(option));
    }
    if (widest > available + 1) {
      const selected = current > available + 1;
      hint("craftSelectWidth", "选择框收起后可能截字，请核对完整选值和箭头", field,
        (selected ? "当前" : "最长") + "选项约 " + Math.ceil(selected ? current : widest) +
        "px，可用约 " + Math.floor(available) + "px");
    }
  }
  for (const [group, controls] of forms) {
    const text = controls.find(el => el.matches("input,textarea") && !el.matches("[aria-invalid=true]"))
      || controls.find(el => el.matches("input,textarea"));
    if (!text) continue;
    const fill = fieldColor(text);
    for (const select of controls.filter(el => el.matches("select"))) {
      const peer = fieldColor(select);
      if (fill && peer && fill.some((v, i) => Math.abs(v - peer[i]) > 3)) {
        hint("craftFieldSurface", "同组选择框与输入框底色不同，请核对状态和背景简写", select,
          "rgb(" + peer.join(",") + ") / " + identify(text) + " rgb(" + fill.join(",") + ")");
      }
    }
    if (controls.length < 2) continue;
    // A matching control and surrounding shell are a prompt for visual review,
    // not a prohibition on intentionally framed forms or dialogs.
    const radius = css(text).borderTopLeftRadius;
    if (parseFloat(radius) <= 0 || !parseFloat(css(text).borderLeftWidth)) continue;
    for (const panel of [group, group.parentElement]) {
      if (!panel || panel.matches("body,dialog,[role=dialog],fieldset")) continue;
      const s = css(panel);
      if (s.borderTopLeftRadius === radius && ["Left","Right","Top","Bottom"].every(k =>
        parseFloat(s["border" + k + "Width"]) > 0)) {
        hint("craftFrame", "表单容器和控件重复使用同形描边，请检查能否用留白分组", panel, "圆角 " + radius);
        break;
      }
    }
  }

  for (const el of all) {
    if (!el.matches("h1,h2,h3,h4,[role=heading],strong,th") || el.childNodes.length !== 1 ||
        el.firstChild.nodeType !== Node.TEXT_NODE || !shown(el)) continue;
    const node = el.firstChild;
    const text = node.data.trimEnd();
    if (!/[\u3400-\u9fff]{2}$/u.test(text) || text.trim().length < 5 || css(el).writingMode !== "horizontal-tb") continue;
    const r = document.createRange();
    r.setStart(node, text.length - 2);
    r.setEnd(node, text.length);
    const rects = [...r.getClientRects()].filter(x => x.width > 0);
    if (rects.length === 2 && rects[1].top >= rects[0].bottom - 1) {
      hint("craftOrphan", "中文标题末行疑似孤字，请检查相邻状态列和可用宽度", el, "末两字跨行");
    }
  }
  return [...results.values()];
}
