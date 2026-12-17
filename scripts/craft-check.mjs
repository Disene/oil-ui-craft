// Executed in the page by shoot.mjs. Read layout only: never focus, open, select
// or submit a control. Keep field values, option labels and page text out of examples.
export function craftHints({ all, css, shown, opacity, textControl, rgba, ratio, ctx, focusOutline }) {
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
    // Check the actual state collision, not a specific brand hue or offset.
    const form = el.closest('form,[role=form],dialog');
    if (form && textControl(el) && !el.matches('[aria-invalid=true],:user-invalid') &&
        !matchMedia('(forced-colors:active)').matches && parseFloat(s.borderTopWidth) > 0 &&
        s.borderTopColor === s.outlineColor) {
      const {r,g,b} = rgba(s.outlineColor);
      if (Math.max(r,g,b) - Math.min(r,g,b) > 32) {
        const other = [...form.querySelectorAll('[aria-invalid=true],:user-invalid')].find(peer =>
          textControl(peer) && shown(peer) && opacity(peer) > .5 && parseFloat(css(peer).borderTopWidth) > 0 &&
          css(peer).borderTopColor === s.outlineColor);
        if (other) hint("craftFocusConflict", "正常字段聚焦时与另一项报错同色，请核对含义是否清楚", el,
          "边框与焦点均使用 " + identify(other) + " 的错误边色");
      }
    }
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
  // Look only at bare text links surrounded by prose. Quiet navigation and
  // standalone actions are different cases. Do not infer quality from the
  // presence/absence of an underline alone.
  for (const el of all) {
    if (el.matches('p > a[href]') && !el.closest('nav, [role=navigation]') &&
        !el.children.length && el.textContent.trim() && shown(el) && opacity(el) > .5) {
      const prose = el.parentElement;
      const link = css(el), body = css(prose);
      const hasWords = [...prose.childNodes].some(n =>
        n.nodeType === Node.TEXT_NODE && /[\p{L}\p{N}]/u.test(n.data));
      if (hasWords && link.display === "inline" && link.textDecorationLine === "none" &&
          link.boxShadow === "none" && link.backgroundImage === "none" &&
          !parseFloat(link.borderBottomWidth) && (link.outlineStyle === "none" || !parseFloat(link.outlineWidth)) &&
          rgba(link.backgroundColor).a === 0 &&
          link.fontWeight === body.fontWeight && link.fontStyle === body.fontStyle &&
          link.fontFamily === body.fontFamily && link.fontSize === body.fontSize &&
          ["::before", "::after"].every(side => css(el, side).content === "none")) {
        const a = rgba(link.color), b = rgba(body.color);
        const difference = a.a === 1 && b.a === 1 ? ratio(a, b) : null;
        if (link.color === body.color || (difference !== null && difference < 3)) {
          hint("craftInlineLink", "段内链接与正文难以区分，请看静止状态和触屏画面", el,
            "未见下划线、底色或图标 · " + (difference === null ? "同色" :
              "与邻文颜色对比约 " + difference.toFixed(2) + ":1"));
        }
      }
    }
    if (!el.matches('[role="combobox"][aria-expanded="true"][aria-activedescendant]') ||
        !shown(el) || opacity(el) < .1) continue;
    const id = el.getAttribute("aria-activedescendant");
    if (!id) continue;
    const item = el.getRootNode().getElementById(id);
    if (!item || !shown(item) || item.closest('[hidden],[inert],[aria-hidden="true"]')) {
      hint("craftComboTarget", "组合框的活动项不存在或已隐藏，请核对筛选和键盘浏览", el,
        "展开状态下检查 aria-activedescendant");
    }
  }
  const fields = all.filter(el => textControl(el) && !el.matches(":disabled,[readonly],[aria-disabled=true]") &&
    !el.closest("[inert]") && shown(el) && opacity(el) >= .99);
  // Only measure an unambiguous end-aligned icon. Background artwork, flags
  // at the start, system pickers and sibling buttons need a visual check.
  function inspectIndicator(field, s) {
    if (s.writingMode !== "horizontal-tb" || matchMedia("(forced-colors:active)").matches) return;
    const px = v => /^\d+(?:\.\d+)?px$/.test(v) ? parseFloat(v) : NaN;
    let width, inset;
    if (s.appearance === "base-select" && CSS.supports("selector(select::picker-icon)")) {
      const icon = css(field, "::picker-icon");
      if (icon.position !== "absolute" || icon.display === "none" || icon.content === "none") return;
      width = px(icon.width);
      inset = px(icon.insetInlineEnd);
    } else if (s.backgroundImage.startsWith("url(") && s.backgroundRepeat === "no-repeat" &&
        s.backgroundOrigin === "padding-box" && s.backgroundPositionY === "50%") {
      width = px(s.backgroundSize.split(" ")[0]);
      const x = s.backgroundPositionX;
      if (s.direction === "rtl") inset = x === "0%" ? 0 : px(x);
      else inset = x === "100%" ? 0 : px(x.match(/^calc\(100% - ([\d.]+px)\)$/)?.[1]);
    }
    if (!(width >= 6 && width <= 32 && inset >= 0 && inset <= 32)) return;
    if (s.appearance === "auto" || s.appearance === "menulist") {
      hint("craftPickerDouble", "选择框末端有小图标且保留了原生外观，请检查是否出现双箭头", field,
        "末端图标 " + width + "px");
    } else if (width + inset > parseFloat(s.paddingInlineEnd) + .5) {
      hint("craftPickerSpace", "选择框末端图标可能压住长选项，请核对文字与图标占位", field,
        "图标及内缩 " + (width + inset) + "px · 预留 " + s.paddingInlineEnd);
    }
  }
  for (const field of fields) {
    const group = field.closest("fieldset,form,[role=form],dialog");
    if (group) {
      if (!forms.has(group)) forms.set(group, []);
      forms.get(group).push(field);
    }
    if (!ctx || !field.matches("select") || field.multiple || field.size > 1) continue;
    const s = css(field);
    inspectIndicator(field, s);
    // Native arrow gutters vary by platform. Compare the closed selection and
    // the widest alternative without changing the selected value.
    let gutter = s.appearance === "none" ? 0 : 16;
    if (s.appearance === "base-select" && CSS.supports("selector(select::picker-icon)")) {
      // Positioned icons already occupy the padding. Count only in-flow icons.
      const icon = css(field, "::picker-icon");
      gutter = icon.position === "absolute" || icon.display === "none" || icon.content === "none"
        ? 0 : (parseFloat(icon.width) || 16) + (parseFloat(s.columnGap) || 0);
    }
    const available = field.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) - gutter;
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

  // Mobile table labels may repeat the column name visually only.
  function clippedForSpeech(el) {
    for (let node = el; node; node = node.parentElement) {
      const s = css(node);
      if (s.clipPath === "inset(50%)" || s.clip === "rect(0px, 0px, 0px, 0px)") return true;
      if (s.overflow === "hidden" && node.clientWidth <= 1 && node.clientHeight <= 1) return true;
    }
    return false;
  }
  for (const el of document.querySelectorAll('label,th,td small,th small,dt,legend')) {
    if (el.childNodes.length !== 1 || el.firstChild.nodeType !== Node.TEXT_NODE ||
        !shown(el) || css(el).writingMode !== "horizontal-tb") continue;
    const raw = el.firstChild.data, value = raw.trim();
    if (!/^[\u3400-\u9fff]{2,4}$/u.test(value)) continue;
    const r = document.createRange(), end = raw.trimEnd().length;
    r.setStart(el.firstChild, end - 2);
    r.setEnd(el.firstChild, end);
    const lines = [...r.getClientRects()].filter(box => box.width > 0);
    if (lines.length === 2 && lines[1].top >= lines[0].bottom - 1 &&
        opacity(el) > .1 && !clippedForSpeech(el)) {
      hint("craftLabelBreak", "短标签末字单独换行，请检查窄列或操作占位", el, "末两字跨行");
    }
  }
  // A non-interactive toast can still cover text even with pointer-events:none.
  for (const toast of document.querySelectorAll('[role=status],output,[role=alert]')) {
    if (!toast.textContent.trim() || !shown(toast) || opacity(toast) < .5 ||
        css(toast).position !== "fixed") continue;
    const t = toast.getBoundingClientRect();
    if (t.width < 12 || t.height < 12) continue;
    const targets = document.querySelectorAll('header,h1,[role=banner],main button:focus-visible');
    for (const target of targets) {
      if (toast.contains(target) || !shown(target)) continue;
      const walk = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      let overlaps = false;
      for (let node; (node = walk.nextNode());) {
        if (!node.data.trim() || toast.contains(node) || !shown(node.parentElement)) continue;
        range.selectNodeContents(node);
        if ([...range.getClientRects()].some(b =>
          Math.min(t.right,b.right) - Math.max(t.left,b.left) > 3 &&
          Math.min(t.bottom,b.bottom) - Math.max(t.top,b.top) > 3)) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) {
        hint("craftStatusOverlap", "固定反馈与文字区域相交，请看实际遮挡和层级", toast, identify(target));
        break;
      }
    }
  }
  // The wrapped label is visible but hidden from AT to avoid reading it twice.
  const mirrors = document.querySelectorAll('.craft-combo .combo-value[aria-hidden="true"]');
  for (const el of [...all, ...mirrors]) {
    if (!el.matches("h1,h2,h3,h4,[role=heading],strong,th,.craft-combo .combo-value") || el.childNodes.length !== 1 ||
        el.firstChild.nodeType !== Node.TEXT_NODE || !shown(el)) continue;
    const node = el.firstChild;
    const text = node.data.trimEnd();
    if (!/[\u3400-\u9fff]{2}$/u.test(text) || text.trim().length < 5 || css(el).writingMode !== "horizontal-tb") continue;
    const r = document.createRange();
    r.setStart(node, text.length - 2);
    r.setEnd(node, text.length);
    const rects = [...r.getClientRects()].filter(x => x.width > 0);
    if (rects.length === 2 && rects[1].top >= rects[0].bottom - 1) {
      hint("craftOrphan", "中文标题或选值末行疑似孤字，请检查可用宽度和断行", el, "末两字跨行");
    }
  }
  return [...results.values()];
}
