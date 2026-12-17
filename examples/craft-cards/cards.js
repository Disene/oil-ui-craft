// Local demonstration. Use text nodes for data that may later come from the host project.
(() => {
  'use strict';
  const data = {
    signal: {
      kicker: '01 / 运行监控', title: '本周服务记录',
      lead: '周四图片加载超时。切换缓存后服务已恢复，周末没有新增异常。',
      columns: [['本周可用率', '99.2%'], ['异常事件', '1 次'], ['最后检查', '08:42']],
      subtitle: '运行日志',
      rows: [['周一至周三', '正常'], ['周四', '图片缓存超时 · 98%'], ['周五至周日', '回升至 99.9%']]
    },
    ledger: {
      kicker: '02 / 稿费结算', title: '九月刊稿费明细',
      lead: '周予和林禾的稿费已核对。陈川的插画还缺一份签收单，补齐后可继续核对。',
      columns: [['总额', '¥8,640.00'], ['已核对', '2 / 3'], ['待补资料', '1 笔']],
      subtitle: '作者与金额',
      rows: [['周予 · 长文', '¥3,200 · 已核对'], ['林禾 · 摄影', '¥2,880 · 已核对'], ['陈川 · 插画', '¥2,560 · 待补资料']]
    },
    route: {
      kicker: '03 / 项目进度', title: '读者来信改版',
      lead: '下一次试用，请读者在手机上回复一封长信。重点看键盘弹出后，能否找到发送入口。',
      columns: [['已完成', '2 / 4'], ['当前阶段', '原型验证'], ['下一阶段', '交付上线']],
      subtitle: '阶段安排',
      rows: [['梳理目标', '访谈读者 · 已完成'], ['设计方向', '确定回信版式 · 已完成'], ['原型验证', '手机试用 · 进行中'], ['交付上线', '检查反馈 · 待开始']]
    },
    atelier: {
      kicker: '04 / 临水手作展', title: '器物与日常之光',
      lead: '早晨的第一束光穿过窗棂，刚好落在杯口。沿着木台走一圈，看看同一层白釉，在不同角度下有多少种颜色。',
      columns: [['展期', '11.14 — 02.28'], ['地点', '二号展厅'], ['开放时间', '10:00 — 17:00']],
      subtitle: '参观路线',
      rows: [['窗边', '一只口沿微斜的杯子'], ['木台', '陶瓶与烧制的痕迹'], ['走廊尽头', '来自手艺人的日记']]
    },
    dispatch: {
      kicker: '05 / 工作队列', title: '今天的六件事',
      lead: '三位读者在等回信，先答复他们。校样批注要赶在午前交给排版同事。',
      columns: [['待办', '6 项'], ['优先', '1 项'], ['下次检查', '16:00']],
      subtitle: '按处理顺序',
      rows: [['回复 3 封读者来信', '优先'], ['整理校样批注', '午前'], ['检查排版结果', '16:00'], ['确认插画授权', '16:30'], ['更新作者名录', '17:00'], ['归档本周来信', '下班前']]
    },
    people: {
      kicker: '06 / 成员权限', title: '林禾的权限',
      lead: '林禾可以发布内容。新增成员、调整角色或停用账号需要联系管理员陈川。',
      columns: [['角色', '内容编辑'], ['内容发布', '允许'], ['账号管理', '不允许']],
      subtitle: '编辑部成员',
      rows: [['林禾 · 内容编辑', '可发布 · 不可管理'], ['周予 · 审阅者', '仅可审阅'], ['陈川 · 管理员', '可发布 · 可管理']]
    }
  };
  const dialog = document.getElementById('cardDialog');
  const openerSelector = '[data-card]';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let opener = null;
  let animation = null;
  function addTextNode(parent, tag, value, cls) {
    const el = document.createElement(tag);
    el.textContent = value;
    if (cls) el.className = cls;
    parent.append(el);
    return el;
  }
  function draw(key) {
    const card = data[key];
    document.getElementById('panelKicker').textContent = card.kicker;
    document.getElementById('panelTitle').textContent = card.title;
    document.getElementById('panelLead').textContent = card.lead;
    const body = document.getElementById('panelBody');
    body.replaceChildren();
    const stats = addTextNode(body, 'div', '', 'sheet-stats');
    for (const [name, val] of card.columns) {
      const block = addTextNode(stats, 'div', '', 'sheet-stat');
      addTextNode(block, 'span', name);
      addTextNode(block, 'strong', val);
    }
    addTextNode(body, 'h3', card.subtitle, 'sheet-subtitle');
    const list = addTextNode(body, 'ul', '', 'sheet-list');
    for (const [name, val] of card.rows) {
      const row = addTextNode(list, 'li', '', 'sheet-list-row');
      addTextNode(row, 'span', name);
      addTextNode(row, 'b', val);
    }
  }
  function expand(trigger) {
    const key = trigger.dataset.card;
    if (!data[key] || dialog.open) return;
    opener = trigger;
    draw(key);
    const origin = trigger.closest('.design-card').getBoundingClientRect();
    dialog.showModal();
    dialog.scrollTop = 0;
    const target = dialog.getBoundingClientRect();
    // FLIP-style position/scale from the trigger's card into a focused sheet.
    if (!prefersReducedMotion.matches && target.width > 0 && target.height > 0) {
      const dx = origin.left + origin.width / 2 - (target.left + target.width / 2);
      const dy = origin.top + origin.height / 2 - (target.top + target.height / 2);
      const scale = Math.max(.35, Math.min(1, origin.width / target.width));
      animation = dialog.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: .65 },
        { transform: 'translate(0, 0) scale(1)', opacity: 1 }
      ], { duration: 260, easing: 'cubic-bezier(.2,.78,.2,1)', fill: 'none' });
      animation.finished.catch(() => {});
    }
    document.getElementById('closePanel').focus({ preventScroll: true });
  }
  document.querySelectorAll(openerSelector).forEach(btn => btn.addEventListener('click', () => expand(btn)));
  document.getElementById('closePanel').addEventListener('click', () => dialog.close());
  document.getElementById('donePanel').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (animation) { animation.cancel(); animation = null; }
    if (opener?.isConnected && !opener.disabled) opener.focus({ preventScroll: true });
  });
  // Disallow outside-click accidental closes: explicit close/Escape only.
})();
