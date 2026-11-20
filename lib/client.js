/**
 * dsh-study —— 客户端半边
 *
 * 导航结构：
 *   学习首页（科目卡片，例如「大学英语」）
 *     → 科目页（模块卡片：词汇 / 语法 / 听力 / 口语 / 阅读 / 写作 / 翻译）
 *       → 模块页（词汇：四 / 六级词库学习；其它模块：任务 + 笔记）
 *
 * 三个挂载点：
 *   1. 设置 →「学习」：默认科目、每日目标、笔记目录、模型路由。
 *   2. 侧边栏 →「智能学习」：上面的导航页面。
 *   3. 主面板：同一个页面的完整版。
 */
window.__ModuleLoader__.load({
  id: 'dsh-study',
  factory: (require) => {
    const module = { exports: {} }
    const exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    const React = require('react')
    const { createElement: h, useCallback, useEffect, useMemo, useRef, useState } = React

    const API = '/dsh-study/api'
    const CSS_TAG = 'dsh-study/section.css'
    const VOCAB_BOOK_KEY = 'dsh-study:vocab:book'
    const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
    const STATUS_FILTERS = [
      { id: '', label: '全部' },
      { id: 'new', label: '未学' },
      { id: 'learning', label: '学习中' },
      { id: 'mastered', label: '已掌握' },
      { id: 'starred', label: '收藏' },
    ]
    const STATUS_ACTIONS = [
      { id: 'new', label: '未学' },
      { id: 'learning', label: '学习中' },
      { id: 'mastered', label: '已掌握' },
    ]
    // 视觉强调色：卡片左侧色条、模块图标和进度条按科目 / 模块区分。
    const ACCENTS = [
      ['#5b8cff', 'rgba(91,140,255,.14)'],
      ['#10b981', 'rgba(16,185,129,.14)'],
      ['#8b5cf6', 'rgba(139,92,246,.14)'],
      ['#f59e0b', 'rgba(245,158,11,.16)'],
      ['#ec4899', 'rgba(236,72,153,.14)'],
    ]
    const MODULE_ACCENTS = {
      vocabulary: ACCENTS[0],
      grammar: ACCENTS[2],
      listening: ['#0ea5e9', 'rgba(14,165,233,.14)'],
      speaking: ACCENTS[3],
      reading: ACCENTS[1],
      writing: ACCENTS[4],
      translation: ['#6366f1', 'rgba(99,102,241,.14)'],
      competition: ['#ef4444', 'rgba(239,68,68,.14)'],
    }
    const accentStyle = (id, index = 0) => {
      const pair = MODULE_ACCENTS[id] || ACCENTS[index % ACCENTS.length]
      return { '--ds-accent': pair[0], '--ds-accent-soft': pair[1] }
    }

    const CSS = [
      ".ds,.ds-panel{color-scheme:light dark;--ds-surface:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.06));--ds-surface-2:var(--dsw-alias-bg-layer-3,rgba(127,127,127,.1));--ds-line:var(--dsw-alias-border-l2,rgba(127,127,127,.2));--ds-line-strong:var(--dsw-alias-border-l3,rgba(127,127,127,.34));--ds-brand:var(--dsw-alias-brand-primary,#5b8cff);--ds-brand-soft:var(--dsw-alias-brand-primary-soft,rgba(91,140,255,.12));--ds-text:var(--dsw-alias-label-primary,#1f2329);--ds-text-2:var(--dsw-alias-label-secondary,#4e5969);--ds-text-3:var(--dsw-alias-label-tertiary,#86909c);--ds-success:var(--dsw-alias-state-success-primary,#2ea121);--ds-warn:var(--dsw-alias-state-warn-primary,#d97706);--ds-error:var(--dsw-alias-state-error-primary,#dc5050);--ds-shadow:0 1px 2px rgba(15,23,42,.04);--ds-shadow-hover:0 18px 40px -28px rgba(15,23,42,.5)}",
      ".ds{width:100%;max-width:1200px;margin:0 auto;color:var(--ds-text);display:flex;flex-direction:column;gap:10px;padding-bottom:8px}",
      ".ds *{box-sizing:border-box}",
      ".ds-panel{height:100%;min-height:0;overflow:auto;color:var(--dsw-alias-label-primary)}",
      ".ds-panel-inner{width:100%;max-width:1080px;margin:0 auto;padding:20px 24px 30px;display:flex;flex-direction:column;gap:12px}",
      ".ds-hero{display:flex;flex-direction:column;gap:6px;padding:2px}",
      ".ds-hero-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}",
      ".ds-title{margin:0;font-size:20px;font-weight:700;line-height:28px;letter-spacing:.2px}",
      ".ds-intro{color:var(--dsw-alias-label-tertiary);margin:0;font-size:13px;line-height:21px;max-width:820px}",
      ".ds-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}",
      ".ds-col{display:flex;flex-direction:column;gap:8px}",
      ".ds-spacer{flex:1}",
      ".ds-group{margin-top:14px;display:flex;align-items:center;gap:8px;padding-left:10px;font-size:15px;font-weight:700;line-height:22px;border-left:3px solid var(--dsw-alias-brand-primary)}",
      ".ds-card{background:rgba(127,127,127,.06);border:1px solid var(--dsw-alias-border-l2);border-radius:12px;padding:16px 18px;display:flex;flex-direction:column;gap:10px;box-shadow:0 1px 2px rgba(0,0,0,.03);min-width:0}",
      ".ds-label{font-size:13px;font-weight:600}",
      ".ds-hint{color:var(--dsw-alias-label-tertiary);font-size:11.5px;line-height:18px}",
      ".ds-hint code,.ds-code-inline{font-family:ui-monospace,Consolas,monospace;font-size:11.5px;background:rgba(127,127,127,.12);border-radius:5px;padding:1px 5px}",
      ".ds-input,.ds-select{background:transparent;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;color:var(--dsw-alias-label-primary);font-size:13px;height:34px;padding:0 11px;min-width:180px;outline:none;transition:border-color .15s ease,box-shadow .15s ease}",
      ".ds-input:focus,.ds-select:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 3px rgba(90,140,255,.15)}",
      ".ds-input.ds-wide{flex:1;min-width:280px}",
      // 原生下拉是系统弹层，普通 CSS / color-scheme 都管不到它，深色主题下会白底浅字。
      // Chromium 135+ 的 appearance:base-select 让弹层改由 Blink 在文档内绘制，
      // ::picker(select) 可以完全按主题上色；旧内核忽略后仍退回原生控件。
      ":is(.ds select,.ds-panel select,.ds-select,.ds-listen-select),:is(.ds select,.ds-panel select,.ds-select,.ds-listen-select)::picker(select){appearance:base-select}",
      // 深色主题里弹层若用页面同色（bg-base）会和背景糊在一起，看着像全透明；
      // 这里改用比页面浅一档的 layer-3，并加边框与投影，形成清晰的悬浮面。
      ":is(.ds select,.ds-panel select,.ds-select,.ds-listen-select)::picker(select){margin-top:6px;padding:6px;min-width:anchor-size(width);max-width:min(92vw,400px);max-height:min(320px,60vh);overflow:auto;background-color:var(--dsw-alias-bg-layer-3,light-dark(#fff,#353638));background-image:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.01));border:1px solid var(--dsw-alias-border-l3,light-dark(rgba(0,0,0,.16),rgba(255,255,255,.22)));border-radius:12px;color:var(--dsw-alias-label-primary,light-dark(#1f2329,#e9eaee));font-family:inherit;font-size:13px;box-shadow:0 24px 64px light-dark(rgba(15,23,42,.2),rgba(0,0,0,.62)),0 0 0 1px light-dark(rgba(15,23,42,.06),rgba(0,0,0,.25))}",
      ":is(.ds select,.ds-panel select,.ds-select,.ds-listen-select) option{min-height:34px;line-height:34px;padding:0 10px;border-radius:8px;background-color:transparent;color:inherit;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ":is(.ds select,.ds-panel select,.ds-select,.ds-listen-select) option+option{margin-top:2px}",
      ":is(.ds select,.ds-panel select,.ds-select,.ds-listen-select) option:hover{background-color:var(--dsw-alias-brand-primary-soft,light-dark(rgba(91,140,255,.14),rgba(109,124,255,.2)))}",
      ":is(.ds select,.ds-panel select,.ds-select,.ds-listen-select) option:checked{background-color:var(--dsw-alias-brand-primary-soft,light-dark(rgba(91,140,255,.2),rgba(109,124,255,.3)));font-weight:600}",
      ":is(.ds select,.ds-panel select,.ds-select,.ds-listen-select) option::checkmark{color:var(--dsw-alias-brand-primary,#5b8cff);margin-inline-end:8px}",
      ":is(.ds select,.ds-panel select,.ds-select,.ds-listen-select)::picker-icon{color:var(--dsw-alias-label-tertiary,#86909c);margin-left:6px;transition:transform .16s ease}",
      ":is(.ds select,.ds-panel select,.ds-select,.ds-listen-select):open::picker-icon{transform:rotate(180deg)}",
      ".ds-btn{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-foreground,#fff);border:none;border-radius:8px;font-size:13px;font-weight:500;height:34px;padding:0 16px;cursor:pointer;white-space:nowrap;transition:filter .15s ease,opacity .15s ease}",
      ".ds-btn:hover:not(:disabled){filter:brightness(1.07)}",
      ".ds-btn:disabled{opacity:.5;cursor:default}",
      ".ds-btn2{background:transparent;border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary)}",
      ".ds-btn2:hover:not(:disabled){background:rgba(127,127,127,.08);filter:none}",
      ".ds-btn3{background:transparent;border:none;border-radius:6px;color:var(--dsw-alias-label-secondary);font-size:12px;height:26px;padding:0 8px;cursor:pointer;transition:background .15s ease,color .15s ease}",
      ".ds-btn3:hover:not(:disabled){background:rgba(127,127,127,.1);color:var(--dsw-alias-label-primary)}",
      ".ds-btn3:disabled{opacity:.5;cursor:default}",
      ".ds-btn:focus-visible,.ds-btn2:focus-visible,.ds-btn3:focus-visible,.ds-chip:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}",
      ".ds-badge{display:inline-flex;align-items:center;justify-content:center;font-size:11px;line-height:16px;padding:2px 9px;border-radius:999px;background:rgba(127,127,127,.14);color:var(--dsw-alias-label-secondary);white-space:nowrap}",
      ".ds-badge-big{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:10px;background:rgba(127,127,127,.12);color:var(--dsw-alias-brand-primary);font-size:15px;font-weight:700;flex-shrink:0}",
      ".ds-meta{color:var(--dsw-alias-label-tertiary);font-size:11.5px;line-height:17px}",
      ".ds-crumb{display:flex;align-items:center;gap:4px;flex-wrap:wrap;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}",
      ".ds-crumb-btn{background:transparent;border:none;color:var(--dsw-alias-brand-primary);font-size:12px;cursor:pointer;padding:2px 4px;border-radius:5px}",
      ".ds-crumb-btn:hover{background:rgba(127,127,127,.1)}",
      ".ds-subjects{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}",
      ".ds-subject{text-align:left;background:rgba(127,127,127,.06);border:1px solid var(--dsw-alias-border-l2);border-radius:14px;padding:18px 20px;display:flex;flex-direction:column;gap:10px;cursor:pointer;color:var(--dsw-alias-label-primary);transition:border-color .15s ease,background .15s ease,transform .06s ease}",
      ".ds-subject:hover{border-color:var(--dsw-alias-brand-primary);background:rgba(127,127,127,.09)}",
      ".ds-subject:active{transform:translateY(1px)}",
      ".ds-subject-head{display:flex;align-items:center;gap:10px}",
      ".ds-subject-name{font-size:17px;font-weight:700;line-height:24px}",
      ".ds-subject-desc{font-size:12.5px;line-height:19px;color:var(--dsw-alias-label-tertiary);min-height:38px}",
      ".ds-subject-stats{display:flex;gap:12px;flex-wrap:wrap;font-size:11.5px;color:var(--dsw-alias-label-tertiary)}",
      ".ds-subject-mods{display:flex;flex-wrap:wrap;gap:5px}",
      ".ds-mini{font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(127,127,127,.1);color:var(--dsw-alias-label-secondary)}",
      ".ds-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}",
      ".ds-module{text-align:left;background:rgba(127,127,127,.06);border:1px solid var(--dsw-alias-border-l2);border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:9px;color:var(--dsw-alias-label-primary);cursor:pointer;transition:border-color .15s ease,background .15s ease,transform .06s ease}",
      ".ds-module:hover{background:rgba(127,127,127,.1);border-color:rgba(127,127,127,.42)}",
      ".ds-module:active{transform:translateY(1px)}",
      ".ds-module.is-active{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-brand-primary-soft,rgba(90,140,255,.12))}",
      ".ds-module-head{display:flex;align-items:center;gap:9px;min-width:0}",
      ".ds-module-name{font-size:14px;font-weight:700;line-height:20px}",
      ".ds-count{font-size:11.5px;color:var(--dsw-alias-label-tertiary);white-space:nowrap}",
      ".ds-module-intro{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px;min-height:36px}",
      ".ds-progress{height:5px;border-radius:999px;background:rgba(127,127,127,.16);overflow:hidden;flex-shrink:0}",
      ".ds-progress-fill{height:100%;border-radius:999px;background:var(--dsw-alias-brand-primary);transition:width .3s ease}",
      ".ds-progress-fill.is-done{background:var(--dsw-alias-state-success-primary)}",
      ".ds-detail{display:flex;flex-direction:column;gap:10px}",
      ".ds-detail-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}",
      ".ds-detail-title{margin:0;font-size:16px;font-weight:700;line-height:24px}",
      ".ds-two-col{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:start}",
      ".ds-card-title{font-size:13px;font-weight:700;line-height:20px}",
      ".ds-check{display:flex;align-items:flex-start;gap:9px;padding:6px 8px;border-radius:8px;cursor:pointer;font-size:12.5px;line-height:19px}",
      ".ds-check:hover{background:rgba(127,127,127,.07)}",
      ".ds-check input{margin:3px 0 0;flex-shrink:0}",
      ".ds-check span.is-done{color:var(--dsw-alias-label-tertiary);text-decoration:line-through}",
      ".ds-goals{display:flex;flex-direction:column;gap:4px;padding-top:4px;border-top:1px dashed var(--dsw-alias-border-l2)}",
      ".ds-goal{font-size:12px;line-height:19px;color:var(--dsw-alias-label-secondary)}",
      ".ds-goal::before{content:'·';margin-right:6px;color:var(--dsw-alias-brand-primary);font-weight:700}",
      ".ds-empty{color:var(--dsw-alias-label-tertiary);font-size:12.5px;line-height:19px}",
      ".ds-notes{display:flex;flex-direction:column;gap:4px;max-height:260px;overflow:auto}",
      ".ds-note{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:transparent;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;padding:7px 10px;cursor:pointer;color:var(--dsw-alias-label-primary);font-size:12.5px;line-height:18px}",
      ".ds-note:hover{background:rgba(127,127,127,.08)}",
      ".ds-note.is-active{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-brand-primary-soft,rgba(90,140,255,.12))}",
      ".ds-note-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".ds-note-view{border-top:1px solid var(--dsw-alias-border-l2);padding-top:8px;display:flex;flex-direction:column;gap:6px}",
      ".ds-pre{margin:0;padding:11px 13px;border-radius:10px;background:rgba(127,127,127,.08);border:1px solid var(--dsw-alias-border-l2);font-family:ui-monospace,Consolas,monospace;font-size:12.5px;line-height:1.6;white-space:pre-wrap;word-break:break-word;max-height:420px;overflow:auto;color:var(--dsw-alias-label-primary)}",
      ".ds-msg{color:var(--dsw-alias-label-secondary);font-size:12.5px;line-height:19px;white-space:pre-line;padding:9px 12px;border-radius:8px;background:rgba(127,127,127,.07);border-left:3px solid var(--dsw-alias-border-l2)}",
      ".ds-err{color:var(--dsw-alias-state-error-primary);font-size:12.5px;line-height:19px;white-space:pre-line;padding:9px 12px;border-radius:8px;background:rgba(220,80,80,.08);border-left:3px solid var(--dsw-alias-state-error-primary)}",
      ".ds-books{display:flex;gap:8px;flex-wrap:wrap}",
      ".ds-book{border:1px solid var(--dsw-alias-border-l2);background:rgba(127,127,127,.06);border-radius:10px;padding:8px 14px;font-size:13px;color:var(--dsw-alias-label-primary);cursor:pointer;display:inline-flex;align-items:center;gap:8px}",
      ".ds-book:hover{background:rgba(127,127,127,.1)}",
      ".ds-book.is-active{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-brand-primary-soft,rgba(90,140,255,.12));font-weight:600}",
      ".ds-book-count{font-size:11px;color:var(--dsw-alias-label-tertiary)}",
      ".ds-stats{display:flex;gap:8px;flex-wrap:wrap}",
      ".ds-stat{font-size:11.5px;padding:4px 10px;border-radius:999px;background:rgba(127,127,127,.09);color:var(--dsw-alias-label-secondary);white-space:nowrap}",
      ".ds-stat b{color:var(--dsw-alias-label-primary);font-weight:600}",
      ".ds-chipbar{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;scrollbar-width:thin}",
      ".ds-chip{flex-shrink:0;border:1px solid var(--dsw-alias-border-l2);background:rgba(127,127,127,.06);color:var(--dsw-alias-label-secondary);border-radius:999px;font-size:12px;padding:4px 11px;cursor:pointer;white-space:nowrap}",
      ".ds-chip:hover{background:rgba(127,127,127,.1)}",
      ".ds-chip.is-on{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-brand-primary-soft,rgba(90,140,255,.12));font-weight:600}",
      ".ds-vocab{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:12px;align-items:start}",
      ".ds-word-list{display:flex;flex-direction:column;gap:4px;min-width:0}",
      ".ds-word-row{display:flex;align-items:stretch;gap:4px}",
      ".ds-word{flex:1;min-width:0;display:flex;align-items:center;gap:10px;text-align:left;background:transparent;border:1px solid transparent;border-radius:8px;padding:7px 9px;cursor:pointer;color:var(--dsw-alias-label-primary)}",
      ".ds-word:hover{background:rgba(127,127,127,.07);border-color:var(--dsw-alias-border-l2)}",
      ".ds-word.is-active{background:var(--dsw-alias-brand-primary-soft,rgba(90,140,255,.12));border-color:var(--dsw-alias-brand-primary)}",
      ".ds-word-main{display:flex;flex-direction:column;gap:1px;width:150px;flex-shrink:0}",
      ".ds-word-name{font-size:13.5px;font-weight:600;line-height:19px;overflow:hidden;text-overflow:ellipsis}",
      ".ds-word-phone{font-size:11px;color:var(--dsw-alias-label-tertiary);line-height:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".ds-word-trans{flex:1;min-width:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".ds-status{font-size:10.5px;line-height:16px;padding:1px 7px;border-radius:999px;background:rgba(127,127,127,.12);color:var(--dsw-alias-label-tertiary);white-space:nowrap}",
      ".ds-status.is-learning{color:var(--dsw-alias-state-warn-primary)}",
      ".ds-status.is-mastered{color:var(--dsw-alias-state-success-primary)}",
      ".ds-star-btn{border:none;background:transparent;color:var(--dsw-alias-label-tertiary);font-size:15px;width:28px;cursor:pointer;border-radius:6px;flex-shrink:0}",
      ".ds-star-btn:hover{background:rgba(127,127,127,.1)}",
      ".ds-star-btn.is-on{color:#d9a520}",
      ".ds-speak-btn{border:none;background:transparent;color:var(--dsw-alias-label-tertiary);font-size:14px;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;border-radius:6px;flex-shrink:0}",
      ".ds-speak-btn:hover{background:rgba(127,127,127,.1);color:var(--dsw-alias-label-primary)}",
      ".ds-speak-btn.is-on{color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-brand-primary-soft,rgba(90,140,255,.12))}",
      ".ds-pager{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;flex-wrap:wrap}",
      ".ds-word-title{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}",
      ".ds-word-title h3{margin:0;font-size:22px;line-height:30px}",
      ".ds-phone{font-size:13px;color:var(--dsw-alias-label-tertiary)}",
      ".ds-trans-list{display:flex;flex-direction:column;gap:4px;font-size:13px;line-height:20px}",
      ".ds-example{font-size:12.5px;line-height:19px;padding:9px 11px;border-radius:8px;background:rgba(127,127,127,.07);border-left:3px solid var(--dsw-alias-brand-primary)}",
      ".ds-example .en{margin:0 0 2px;color:var(--dsw-alias-label-primary)}",
      ".ds-example .zh{margin:0;color:var(--dsw-alias-label-tertiary)}",
      ".ds-phrase{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}",
      ".ds-actions{display:flex;gap:6px;flex-wrap:wrap}",
      ".ds-action{border:1px solid var(--dsw-alias-border-l2);background:rgba(127,127,127,.06);color:var(--dsw-alias-label-secondary);border-radius:7px;font-size:12px;padding:5px 10px;cursor:pointer}",
      ".ds-action:hover:not(:disabled){background:rgba(127,127,127,.12)}",
      ".ds-action.is-on{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-brand-primary-soft,rgba(90,140,255,.12))}",
      ".ds-action:disabled{opacity:.5;cursor:default}",
      /* ── 视觉升级：层级、卡片、筛选与词汇阅读体验 ───────────────── */
      ".ds-panel-inner{padding:24px 26px 36px;gap:14px}",
      ".ds-hero{position:relative;overflow:hidden;gap:10px;padding:22px 24px;border:1px solid var(--ds-line);border-radius:20px;background:radial-gradient(1100px 240px at 100% -40%,rgba(91,140,255,.18),transparent 62%),linear-gradient(155deg,var(--ds-surface-2),var(--ds-surface))}",
      ".ds-hero::after{content:'';position:absolute;right:-44px;top:-66px;width:196px;height:196px;border-radius:50%;background:radial-gradient(circle,rgba(91,140,255,.15),transparent 68%);pointer-events:none}",
      ".ds-hero-head,.ds-intro{position:relative;z-index:1}",
      ".ds-title{font-size:22px;line-height:30px}",
      ".ds-intro{color:var(--ds-text-3)}",
      ".ds-kpis{position:relative;z-index:1;display:grid;grid-template-columns:repeat(auto-fit,minmax(108px,1fr));gap:8px;margin-top:4px}",
      ".ds-kpi{display:flex;flex-direction:column;gap:1px;padding:10px 13px;border:1px solid var(--ds-line);border-radius:12px;background:var(--ds-surface)}",
      ".ds-kpi b{font-size:18px;line-height:24px;font-weight:700;color:var(--ds-text)}",
      ".ds-kpi span{font-size:11px;line-height:16px;color:var(--ds-text-3)}",
      ".ds-card{background:var(--ds-surface);border:1px solid var(--ds-line);border-radius:16px;padding:18px 20px;gap:12px;box-shadow:var(--ds-shadow)}",
      ".ds-group{margin-top:16px;padding-left:11px;border-left:3px solid var(--ds-brand)}",
      ".ds-label{color:var(--ds-text)}",
      ".ds-hint{color:var(--ds-text-3)}",
      ".ds-hint code,.ds-code-inline{background:var(--ds-surface-2);border:1px solid var(--ds-line);border-radius:6px;padding:1px 5px}",
      ".ds-input,.ds-select{background:var(--ds-surface-2);border:1px solid var(--ds-line);border-radius:10px;height:36px;padding:0 12px;transition:border-color .15s ease,box-shadow .15s ease,background .15s ease}",
      ".ds-input:hover,.ds-select:hover{border-color:var(--ds-line-strong)}",
      ".ds-input:focus,.ds-select:focus{border-color:var(--ds-brand);background:var(--ds-surface);box-shadow:0 0 0 3px var(--ds-brand-soft)}",
      ".ds-input::placeholder{color:var(--ds-text-3)}",
      ".ds-search{position:relative;flex:1;min-width:220px;display:flex;align-items:center}",
      ".ds-search .ds-input{width:100%;min-width:0;padding-left:34px}",
      ".ds-search-icon{position:absolute;left:11px;color:var(--ds-text-3);pointer-events:none;flex-shrink:0}",
      ".ds-btn{border-radius:10px;font-weight:600;height:36px;padding:0 18px;box-shadow:0 8px 18px -12px rgba(91,140,255,.9);transition:filter .15s ease,opacity .15s ease,transform .06s ease}",
      ".ds-btn:active:not(:disabled){transform:translateY(1px)}",
      ".ds-btn:disabled{opacity:.45;box-shadow:none}",
      ".ds-btn2{background:var(--ds-surface-2);border:1px solid var(--ds-line);color:var(--ds-text);box-shadow:none;font-weight:500}",
      ".ds-btn2:hover:not(:disabled){background:var(--ds-surface);border-color:var(--ds-line-strong);filter:none}",
      ".ds-btn3{border-radius:7px;height:28px;padding:0 9px}",
      ".ds-btn3:hover:not(:disabled){background:var(--ds-surface-2);color:var(--ds-text)}",
      ".ds-btn:focus-visible,.ds-btn2:focus-visible,.ds-btn3:focus-visible,.ds-chip:focus-visible,.ds-word:focus-visible,.ds-subject:focus-visible,.ds-module:focus-visible{outline:2px solid var(--ds-brand);outline-offset:2px}",
      ".ds-badge{background:var(--ds-surface-2);border:1px solid var(--ds-line);color:var(--ds-text-2);font-weight:500}",
      ".ds-badge-big{width:40px;height:40px;border-radius:12px;background:var(--ds-accent-soft,var(--ds-brand-soft));color:var(--ds-accent-ink,var(--ds-accent,var(--ds-brand)));border:1px solid var(--ds-line)}",
      ".ds-meta{color:var(--ds-text-3)}",
      ".ds-crumb{gap:5px;color:var(--ds-text-3)}",
      ".ds-crumb-btn{color:var(--ds-brand);font-weight:500;padding:3px 6px;border-radius:6px}",
      ".ds-crumb-btn:hover{background:var(--ds-brand-soft)}",
      ".ds-subjects{grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}",
      ".ds-subject{position:relative;overflow:hidden;background:linear-gradient(160deg,var(--ds-surface-2),var(--ds-surface));border:1px solid var(--ds-line);border-radius:18px;padding:20px 22px 18px;gap:11px;box-shadow:var(--ds-shadow);transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease}",
      ".ds-subject::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--ds-accent,var(--ds-brand));opacity:.85}",
      ".ds-subject:hover{transform:translateY(-2px);border-color:var(--ds-accent,var(--ds-brand));background:linear-gradient(160deg,var(--ds-surface-2),var(--ds-surface));box-shadow:var(--ds-shadow-hover)}",
      ".ds-subject:active{transform:translateY(0)}",
      ".ds-subject-head{gap:11px;min-width:0}",
      ".ds-subject-name{font-size:17px;line-height:24px}",
      ".ds-subject-desc{font-size:12.5px;line-height:20px;color:var(--ds-text-3);min-height:40px}",
      ".ds-subject-stats{gap:14px;font-size:11.5px;color:var(--ds-text-3)}",
      ".ds-subject-stats b{color:var(--ds-text);font-weight:600}",
      ".ds-mini{background:var(--ds-surface-2);border:1px solid var(--ds-line);color:var(--ds-text-2)}",
      ".ds-subject-foot{display:flex;align-items:center;gap:9px;margin-top:2px}",
      ".ds-subject-arrow{margin-left:auto;font-size:12px;font-weight:600;color:var(--ds-accent-ink,var(--ds-accent,var(--ds-brand)));white-space:nowrap}",
      ".ds-subject-bar{flex:1;max-width:130px}",
      ".ds-grid{grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}",
      ".ds-module{background:var(--ds-surface);border:1px solid var(--ds-line);border-radius:16px;padding:16px 18px;gap:9px;box-shadow:var(--ds-shadow);transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease,background .18s ease}",
      ".ds-module:hover{transform:translateY(-2px);border-color:var(--ds-accent,var(--ds-brand));background:var(--ds-surface);box-shadow:var(--ds-shadow-hover)}",
      ".ds-module:active{transform:translateY(0)}",
      ".ds-module.is-active{border-color:var(--ds-brand);background:var(--ds-brand-soft)}",
      ".ds-module-head{gap:10px}",
      ".ds-module-name{font-size:14.5px;line-height:20px}",
      ".ds-module-intro{color:var(--ds-text-3)}",
      ".ds-module-foot{display:flex;align-items:center;gap:8px}",
      ".ds-module-pct{font-size:11px;font-weight:600;color:var(--ds-accent-ink,var(--ds-accent,var(--ds-brand)));white-space:nowrap}",
      ".ds-progress{height:6px;background:rgba(127,127,127,.18)}",
      ".ds-progress-fill{background:var(--ds-accent,var(--ds-brand))}",
      ".ds-two-col{gap:14px}",
      ".ds-check{padding:8px 10px;border-radius:9px;transition:background .15s ease}",
      ".ds-check:hover{background:var(--ds-surface-2)}",
      ".ds-check input{accent-color:var(--ds-brand)}",
      ".ds-goals{padding-top:10px;margin-top:2px;border-top:1px dashed var(--ds-line)}",
      ".ds-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;padding:26px 14px;color:var(--ds-text-3)}",
      ".ds-notes{gap:5px;max-height:300px;padding-right:2px}",
      ".ds-note{background:var(--ds-surface-2);border:1px solid var(--ds-line);border-radius:9px;padding:8px 11px;transition:background .15s ease,border-color .15s ease}",
      ".ds-note:hover{background:var(--ds-surface);border-color:var(--ds-line-strong)}",
      ".ds-note.is-active{border-color:var(--ds-brand);background:var(--ds-brand-soft)}",
      ".ds-pre{background:var(--ds-surface-2);border-radius:11px;padding:12px 14px;line-height:1.65}",
      ".ds-msg{border:1px solid var(--ds-line);border-left:3px solid var(--ds-brand);border-radius:9px;padding:10px 13px}",
      ".ds-err{border:1px solid rgba(220,80,80,.22);border-left:3px solid var(--ds-error);border-radius:9px;padding:10px 13px}",
      ".ds-books{display:inline-flex;align-self:flex-start;gap:4px;padding:4px;border:1px solid var(--ds-line);border-radius:13px;background:var(--ds-surface-2);max-width:100%;flex-wrap:wrap}",
      ".ds-book{border:1px solid transparent;background:transparent;border-radius:9px;padding:8px 14px;color:var(--ds-text-2);transition:background .15s ease,color .15s ease,box-shadow .15s ease}",
      ".ds-book:hover{background:var(--ds-surface);color:var(--ds-text)}",
      ".ds-book.is-active{background:var(--ds-surface);color:var(--ds-text);font-weight:600;border-color:var(--ds-line);box-shadow:var(--ds-shadow)}",
      ".ds-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:8px}",
      ".ds-stat{display:flex;flex-direction:column;align-items:flex-start;gap:1px;font-size:11px;line-height:15px;padding:9px 12px;border-radius:11px;background:var(--ds-surface);border:1px solid var(--ds-line);color:var(--ds-text-3);white-space:nowrap}",
      ".ds-stat b{color:var(--ds-text);font-size:16px;line-height:22px;font-weight:700}",
      ".ds-filter{display:flex;align-items:flex-start;gap:10px;min-width:0}",
      ".ds-filter-label{flex-shrink:0;width:34px;padding-top:5px;font-size:11.5px;font-weight:600;color:var(--ds-text-3)}",
      ".ds-chipbar{padding-bottom:2px;min-width:0}",
      ".ds-chip{background:var(--ds-surface-2);border:1px solid var(--ds-line);line-height:18px;padding:4px 12px;transition:background .15s ease,color .15s ease,border-color .15s ease}",
      ".ds-chip:hover{background:var(--ds-surface);color:var(--ds-text);border-color:var(--ds-line-strong)}",
      ".ds-chip.is-on{border-color:var(--ds-brand);color:var(--ds-brand);background:var(--ds-brand-soft);font-weight:600}",
      ".ds-vocab{grid-template-columns:minmax(0,1.18fr) minmax(0,1fr);gap:14px}",
      ".ds-vocab-side{position:sticky;top:14px;min-width:0}",
      ".ds-vocab-side .ds-card{box-shadow:var(--ds-shadow-hover)}",
      ".ds-word-list{gap:2px;max-height:min(66vh,720px);overflow:auto;padding-right:3px}",
      ".ds-word-row{gap:2px;border-radius:10px;transition:background .15s ease}",
      ".ds-word-row:hover{background:var(--ds-surface-2)}",
      ".ds-word{border-radius:10px;padding:8px 10px;transition:background .15s ease,border-color .15s ease}",
      ".ds-word:hover{background:transparent;border-color:transparent}",
      ".ds-word.is-active{background:var(--ds-brand-soft);border-color:var(--ds-brand)}",
      ".ds-word-main{width:152px}",
      ".ds-word-phone{font-family:ui-monospace,Consolas,monospace}",
      ".ds-status{background:var(--ds-surface-2);border:1px solid var(--ds-line)}",
      ".ds-status.is-learning{color:var(--ds-warn);background:rgba(217,119,6,.12);border-color:rgba(217,119,6,.22)}",
      ".ds-status.is-mastered{color:var(--ds-success);background:rgba(46,161,33,.12);border-color:rgba(46,161,33,.22)}",
      ".ds-star-btn{width:30px;border-radius:8px;transition:background .15s ease,color .15s ease,transform .15s ease}",
      ".ds-star-btn:hover{background:var(--ds-surface-2);transform:scale(1.08)}",
      ".ds-star-btn.is-on{color:#e0a30a}",
      ".ds-speak-btn{width:30px;height:30px;border-radius:8px;transition:background .15s ease,color .15s ease}",
      ".ds-speak-btn:hover{background:var(--ds-surface-2);color:var(--ds-text)}",
      ".ds-speak-btn.is-on{color:var(--ds-brand);background:var(--ds-brand-soft)}",
      ".ds-pager{margin-top:6px;padding-top:10px;border-top:1px solid var(--ds-line)}",
      ".ds-word-title h3{font-size:24px;line-height:32px;letter-spacing:.2px}",
      ".ds-phone{font-family:ui-monospace,Consolas,monospace}",
      ".ds-trans-list{gap:6px}",
      ".ds-trans-list>div{padding-left:10px;border-left:2px solid var(--ds-line)}",
      ".ds-example{padding:10px 12px;border-radius:9px;background:var(--ds-brand-soft);border-left:3px solid var(--ds-brand)}",
      ".ds-example .en{margin:0 0 3px;color:var(--ds-text)}",
      ".ds-example .zh{color:var(--ds-text-2)}",
      ".ds-phrase{padding:5px 0;border-bottom:1px dashed var(--ds-line);color:var(--ds-text-2)}",
      ".ds-action{border:1px solid var(--ds-line);background:var(--ds-surface-2);border-radius:8px;padding:6px 11px;transition:background .15s ease,color .15s ease,border-color .15s ease}",
      ".ds-action:hover:not(:disabled){background:var(--ds-surface);color:var(--ds-text);border-color:var(--ds-line-strong)}",
      ".ds-action.is-on{border-color:var(--ds-brand);color:var(--ds-brand);background:var(--ds-brand-soft)}",
      ".ds-insert{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:38px 18px;text-align:center}",
      ".ds-insert-mark{width:64px;height:64px;border-radius:18px;display:flex;align-items:center;justify-content:center;font-size:23px;font-weight:700;letter-spacing:.5px;color:var(--ds-brand);background:var(--ds-brand-soft);border:1px dashed var(--ds-brand)}",
      ".ds-insert-text{font-size:12.5px;line-height:20px;color:var(--ds-text-3);max-width:280px}",
      ".ds-skeleton{display:flex;flex-direction:column;gap:10px;padding:8px 2px}",
      ".ds-sk{height:14px;border-radius:7px;background:linear-gradient(90deg,rgba(127,127,127,.1),rgba(127,127,127,.2),rgba(127,127,127,.1));background-size:200% 100%;animation:ds-shimmer 1.4s ease-in-out infinite}",
      ".ds-sk.is-sm{height:10px;width:46%}",
      ".ds-panel ::-webkit-scrollbar,.ds ::-webkit-scrollbar{width:8px;height:8px}",
      ".ds-panel ::-webkit-scrollbar-thumb,.ds ::-webkit-scrollbar-thumb{background:rgba(127,127,127,.28);border-radius:999px}",
      ".ds-panel ::-webkit-scrollbar-thumb:hover,.ds ::-webkit-scrollbar-thumb:hover{background:rgba(127,127,127,.45)}",
      ".ds-panel ::-webkit-scrollbar-track,.ds ::-webkit-scrollbar-track{background:transparent}",
      "@keyframes ds-shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}",
      "@keyframes ds-rise{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}",
      ".ds-panel-inner>*{animation:ds-rise .22s ease both}",
      ".ds button,.ds input,.ds select,.ds-panel button,.ds-panel input,.ds-panel select{font-family:inherit}",
      ".ds-book-count,.ds-stat b,.ds-kpi b,.ds-count,.ds-module-pct{font-variant-numeric:tabular-nums}",
      /* ── V3：压缩层级、细化密度、增加视觉识别 ───────────────────── */
      ".ds-panel-inner{max-width:1040px;padding:22px 24px 32px;gap:12px}",
      ".ds-panel-inner.is-wide{max-width:1200px}",
      ".ds-hero{padding:17px 20px 16px;border-radius:16px;gap:8px;background:radial-gradient(520px 160px at 100% 0,var(--ds-accent-soft,var(--ds-brand-soft)),transparent 72%),linear-gradient(160deg,var(--ds-surface-2),var(--ds-surface));box-shadow:inset 0 1px 0 rgba(255,255,255,.045),var(--ds-shadow)}",
      ".ds-hero::after{display:none}",
      ".ds-hero-kicker{position:relative;z-index:1;display:inline-flex;align-items:center;gap:6px;font-size:10px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--ds-text-3)}",
      ".ds-hero-kicker::before{content:'';width:5px;height:5px;border-radius:50%;background:var(--ds-accent,var(--ds-brand));box-shadow:0 0 0 3px var(--ds-accent-soft,var(--ds-brand-soft))}",
      ".ds-hero-mark{position:absolute;right:12px;bottom:-24px;z-index:0;font-size:104px;line-height:1;font-weight:800;letter-spacing:-.05em;color:var(--ds-accent,var(--ds-brand));opacity:.065;pointer-events:none;user-select:none}",
      ".ds-title{font-size:20px;line-height:27px}",
      ".ds-intro{font-size:12.5px;line-height:20px;max-width:740px}",
      ".ds-kpis{margin-top:2px;grid-template-columns:repeat(auto-fit,minmax(100px,1fr))}",
      ".ds-kpi{padding:8px 12px;border-radius:10px;background:rgba(127,127,127,.06)}",
      ".ds-kpi b{font-size:16px;line-height:22px}",
      ".ds-kpi span{font-size:10.5px}",
      ".ds-card{border-radius:13px;background:linear-gradient(180deg,rgba(255,255,255,.03),rgba(255,255,255,.006)),var(--ds-surface);box-shadow:inset 0 1px 0 rgba(255,255,255,.04),var(--ds-shadow)}",
      ".ds-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(94px,1fr));gap:0;border:1px solid var(--ds-line);border-radius:11px;background:var(--ds-surface);overflow:hidden}",
      ".ds-stat{flex-direction:row;align-items:baseline;justify-content:center;gap:6px;padding:8px 13px;border:none;border-right:1px solid var(--ds-line);border-radius:0;background:transparent;font-size:10.5px;line-height:15px;color:var(--ds-text-3)}",
      ".ds-stat:last-child{border-right:none}",
      ".ds-stat b{font-size:14.5px;line-height:19px}",
      ".ds-books{gap:2px;padding:3px;border-radius:10px;background:var(--ds-surface);border:1px solid var(--ds-line)}",
      ".ds-book{padding:6px 12px;border-radius:7px;font-size:12px}",
      ".ds-book.is-active{background:var(--ds-brand-soft);border-color:transparent;box-shadow:inset 0 0 0 1px var(--ds-line-strong)}",
      ".ds-book-count{font-size:10.5px}",
      ".ds-msg,.ds-err{padding:8px 12px}",
      ".ds-vocab{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:stretch}",
      ".ds-vocab-side{position:static;display:flex;flex-direction:column;min-width:0}",
      ".ds-detail-card{flex:1}",
      ".ds-detail-card>.ds-col{flex:1;min-height:0}",
      ".ds-detail-card>.ds-insert{flex:1;justify-content:center}",
      ".ds-detail-card>.ds-col>.ds-actions{margin-top:auto}",
      ".ds-vocab-list-card{padding:15px 16px 13px;gap:9px}",
      ".ds-filters{display:flex;flex-direction:column;gap:5px;padding-top:9px;border-top:1px solid var(--ds-line)}",
      ".ds-filter{gap:8px}",
      ".ds-filter-label{width:30px;padding-top:3px;font-size:10.5px}",
      ".ds-chipbar{gap:5px;scrollbar-width:none;padding-bottom:0}",
      ".ds-chipbar::-webkit-scrollbar{display:none}",
      ".ds-chipbar.is-wrap{flex-wrap:wrap;overflow:visible;row-gap:5px;scrollbar-width:auto}",
      ".ds-chip{padding:3px 10px;font-size:11.5px;line-height:16px}",
      ".ds-word-list{gap:0;max-height:clamp(320px,48vh,560px);margin:0 -4px;padding-right:2px}",
      ".ds-word-row{gap:0;border-bottom:1px solid var(--ds-line);border-radius:0}",
      ".ds-word-row:last-child{border-bottom:none}",
      ".ds-word-row:hover{background:rgba(127,127,127,.055)}",
      ".ds-word{padding:9px 6px;border-radius:7px}",
      ".ds-word.is-active{background:var(--ds-brand-soft)}",
      ".ds-word-main{width:138px;gap:0}",
      ".ds-word-name{font-size:13.5px;line-height:18px}",
      ".ds-word-phone{font-size:10.5px;line-height:15px;color:var(--ds-text-3)}",
      ".ds-word-trans{font-size:11.8px;line-height:16px;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
      ".ds-status{font-size:10px;line-height:15px;padding:0 6px;border-radius:5px}",
      ".ds-status-dot{width:6px;height:6px;margin:0 5px;border-radius:50%;border:1px solid var(--ds-line-strong);flex-shrink:0}",
      ".ds-status-dot.is-learning{background:var(--ds-warn);border-color:var(--ds-warn)}",
      ".ds-status-dot.is-mastered{background:var(--ds-success);border-color:var(--ds-success)}",
      ".ds-word-row .ds-speak-btn,.ds-word-row .ds-star-btn{opacity:.55}",
      ".ds-word-row:hover .ds-speak-btn,.ds-word-row:hover .ds-star-btn,.ds-word-row .ds-speak-btn.is-on,.ds-word-row .ds-star-btn.is-on{opacity:1}",
      ".ds-pager{margin-top:0;padding-top:8px}",
      ".ds-pager .ds-btn{height:29px;padding:0 12px;font-size:12px}",
      ".ds-vocab-side .ds-card{padding:18px 18px 16px}",
      ".ds-detail-kicker{font-size:9.5px;font-weight:600;letter-spacing:.16em;color:var(--ds-text-3)}",
      ".ds-detail-toolbar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding-bottom:10px;border-bottom:1px solid var(--ds-line)}",
      ".ds-word-title h3{font-size:25px;line-height:32px}",
      ".ds-phone{font-size:12px}",
      ".ds-trans-list{gap:5px;font-size:12.5px;line-height:19px}",
      ".ds-trans-list>div{padding-left:9px;border-left:2px solid var(--ds-brand-soft)}",
      ".ds-example{padding:10px 12px}",
      ".ds-phrase:last-child{border-bottom:none}",
      ".ds-actions{margin-top:2px;padding-top:10px;border-top:1px solid var(--ds-line)}",
      ".ds-insert{padding:26px 12px;gap:7px}",
      ".ds-insert-mark{width:56px;height:56px;border-radius:15px;font-size:21px}",
      ".ds-insert-title{font-size:13.5px;font-weight:600;color:var(--ds-text)}",
      ".ds-insert-text{max-width:236px;font-size:12px;line-height:18px}",
      ".ds-insert .ds-btn{margin-top:3px;height:32px;font-size:12px}",
      ".ds-card{background:var(--ds-surface);background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,.008)),color-mix(in srgb,var(--ds-surface) 80%,transparent);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}",
      ".ds-hero{background:var(--ds-surface-2);background:radial-gradient(520px 170px at 100% 0,var(--ds-accent-soft,var(--ds-brand-soft)),transparent 72%),linear-gradient(160deg,var(--ds-surface-2),color-mix(in srgb,var(--ds-surface) 82%,transparent));-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}",
      ".ds-word.is-active{box-shadow:inset 2px 0 0 var(--ds-brand)}",
      ".ds-side-tip{margin-top:10px;padding:13px 15px;gap:5px}",
      ".ds-side-tip-wide{flex-direction:row;flex-wrap:wrap;align-items:center;gap:4px 22px;margin-top:0;padding:10px 14px}",
      ".ds-side-tip-wide .ds-card-title{margin-right:2px}",
      ".ds-tip-row{position:relative;padding-left:10px;font-size:11.5px;line-height:17px;color:var(--ds-text-3)}",
      ".ds-tip-row::before{content:'·';position:absolute;left:0;top:0;color:var(--ds-brand);font-weight:700}",
      ".ds-subject{padding:17px 19px 15px;border-radius:15px}",
      ".ds-module{border-radius:14px;padding:15px 16px}",
      ".ds-subject-foot{margin-top:auto}",
      /* ── 语法数据库 ───────────────────────────────────────────── */
      ".ds-grammar-summary{padding:10px 12px;border-radius:9px;background:var(--ds-brand-soft);font-size:12.5px;line-height:19px;color:var(--ds-text-2)}",
      ".ds-grammar-section{display:flex;flex-direction:column;gap:7px}",
      ".ds-grammar-label{font-size:9.5px;font-weight:600;letter-spacing:.16em;color:var(--ds-text-3)}",
      ".ds-grammar-rules{display:flex;flex-direction:column;gap:6px;counter-reset:grule}",
      ".ds-grammar-rule{position:relative;padding-left:23px;font-size:12.5px;line-height:19px;color:var(--ds-text-2)}",
      ".ds-grammar-rule::before{counter-increment:grule;content:counter(grule);position:absolute;left:0;top:2px;width:16px;height:16px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--ds-brand-soft);color:var(--ds-brand);font-size:9.5px;font-weight:700;line-height:1}",
      ".ds-grammar-examples{display:flex;flex-direction:column;gap:6px}",
      ".ds-grammar-pitfalls{display:flex;flex-direction:column;gap:5px}",
      ".ds-grammar-pitfall{position:relative;padding:7px 10px 7px 24px;border-radius:8px;background:rgba(217,119,6,.1);font-size:12px;line-height:18px;color:var(--ds-text-2)}",
      ".ds-grammar-pitfall::before{content:'!';position:absolute;left:8px;top:8px;width:11px;height:11px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--ds-warn);color:#fff;font-size:8px;font-weight:700;line-height:1}",
      ".ds-grammar-kws{display:flex;flex-wrap:wrap;gap:5px}",
      ".ds-kw{font-size:10.5px;line-height:16px;padding:2px 8px;border-radius:999px;background:var(--ds-surface-2);border:1px solid var(--ds-line);color:var(--ds-text-3);white-space:nowrap}",
      /* ── 听力数据库 ───────────────────────────────────────────── */
      ".ds-listen .ds-word-main{width:auto}",
      ".ds-listen-list .ds-word{padding:9px 8px}",
      ".ds-listen-list .ds-word-name{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".ds-listen-list .ds-word-phone{display:flex;gap:6px;flex-wrap:wrap}",
      ".ds-listen-list .ds-word-trans{-webkit-line-clamp:2}",
      ".ds-listen-player{display:flex;flex-direction:column;gap:8px;padding:11px 12px;border:1px solid var(--ds-line);border-radius:11px;background:var(--ds-surface-2)}",
      ".ds-listen-transport{display:flex;align-items:center;gap:6px;flex-wrap:wrap}",
      ".ds-listen-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:11px;line-height:16px;color:var(--ds-text-3)}",
      ".ds-listen-meta b{color:var(--ds-text-2);font-weight:600}",
      ".ds-listen-tune{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding-top:8px;border-top:1px dashed var(--ds-line)}",
      ".ds-listen-tune .ds-hint{font-size:10.5px}",
      ".ds-listen-sm{height:28px;padding:0 9px;font-size:11.5px}",
      ".ds-listen-select{height:28px;min-width:0;padding:0 7px;font-size:11.5px;border:1px solid var(--ds-line);border-radius:7px;background:transparent;color:var(--ds-text-2);outline:none}",
      ".ds-listen-trans{display:flex;flex-direction:column;gap:3px;max-height:min(38vh,340px);overflow:auto;padding-right:3px;scroll-behavior:smooth}",
      ".ds-listen-line{display:grid;grid-template-columns:22px minmax(0,1fr);gap:8px;align-items:start;text-align:left;width:100%;padding:7px 9px;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--ds-text);cursor:pointer;transition:background .15s ease,border-color .15s ease}",
      ".ds-listen-line:hover{background:rgba(127,127,127,.06)}",
      ".ds-listen-line.is-active{border-color:var(--ds-brand);background:var(--ds-brand-soft)}",
      ".ds-listen-spk{width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--ds-surface-2);border:1px solid var(--ds-line);font-size:9.5px;font-weight:700;color:var(--ds-text-3)}",
      ".ds-listen-line.is-active .ds-listen-spk{border-color:var(--ds-brand);color:var(--ds-brand);background:var(--ds-surface)}",
      ".ds-listen-en{font-size:12.8px;line-height:19px;color:var(--ds-text)}",
      ".ds-listen-zh{margin-top:2px;font-size:11.8px;line-height:17px;color:var(--ds-text-3)}",
      ".ds-listen-mask{display:flex;flex-direction:column;align-items:center;gap:7px;padding:26px 14px;text-align:center;border:1px dashed var(--ds-line-strong);border-radius:10px;color:var(--ds-text-3);font-size:12px;line-height:18px;background:var(--ds-surface-2)}",
      ".ds-listen-mask b{color:var(--ds-text-2);font-size:13px}",
      ".ds-listen-quiz{display:flex;flex-direction:column;gap:10px}",
      ".ds-listen-q{padding:10px 11px;border:1px solid var(--ds-line);border-radius:10px;background:var(--ds-surface-2);display:flex;flex-direction:column;gap:6px}",
      ".ds-listen-q-title{font-size:12.5px;font-weight:600;line-height:19px}",
      ".ds-listen-opt{display:flex;align-items:flex-start;gap:7px;text-align:left;padding:6px 9px;border:1px solid var(--ds-line);border-radius:7px;background:var(--ds-surface);color:var(--ds-text-2);font-size:12px;line-height:18px;cursor:pointer;transition:border-color .15s ease,background .15s ease}",
      ".ds-listen-opt:hover:not(:disabled){border-color:var(--ds-line-strong);color:var(--ds-text)}",
      ".ds-listen-opt:disabled{cursor:default}",
      ".ds-listen-opt.is-picked{border-color:var(--ds-brand);background:var(--ds-brand-soft);color:var(--ds-text)}",
      ".ds-listen-opt.is-right{border-color:var(--ds-success);background:rgba(46,161,33,.11);color:var(--ds-text)}",
      ".ds-listen-opt.is-wrong{border-color:var(--ds-error);background:rgba(220,80,80,.1);color:var(--ds-text)}",
      ".ds-listen-opt-key{flex-shrink:0;width:15px;height:15px;margin-top:1px;border-radius:4px;display:flex;align-items:center;justify-content:center;background:var(--ds-surface-2);border:1px solid var(--ds-line);font-size:9px;font-weight:700;color:var(--ds-text-3)}",
      ".ds-listen-explain{padding:7px 9px;border-left:2px solid var(--ds-brand);border-radius:0 7px 7px 0;background:var(--ds-brand-soft);font-size:11.5px;line-height:18px;color:var(--ds-text-2)}",
      ".ds-listen-score{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;border:1px solid var(--ds-line);border-radius:9px;background:var(--ds-surface-2);font-size:12px;line-height:18px;color:var(--ds-text-2)}",
      ".ds-listen-score b{font-size:20px;line-height:24px;color:var(--ds-brand);font-variant-numeric:tabular-nums}",
      ".ds-listen-score.is-pass b{color:var(--ds-success)}",
      ".ds-listen-vocab{display:flex;flex-wrap:wrap;gap:5px}",
      ".ds-listen-vocab-chip{display:inline-flex;align-items:baseline;gap:5px;padding:2px 8px;border:1px solid var(--ds-line);border-radius:999px;background:var(--ds-surface-2);font-size:11px;line-height:17px}",
      ".ds-listen-vocab-chip b{font-weight:600;color:var(--ds-text-2)}",
      ".ds-listen-vocab-chip span{color:var(--ds-text-3)}",
      ".ds-listen-tips{display:flex;flex-direction:column;gap:4px}",
      ".ds-listen-tip{position:relative;padding-left:12px;font-size:11.8px;line-height:18px;color:var(--ds-text-2)}",
      ".ds-listen-tip::before{content:'—';position:absolute;left:0;top:0;color:var(--ds-brand)}",
      ".ds-listen-srcrow{display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding-bottom:8px;border-bottom:1px dashed var(--ds-line)}",
      ".ds-listen-srctag{display:inline-flex;align-items:center;height:20px;padding:0 7px;border-radius:999px;background:var(--ds-brand-soft);border:1px solid var(--ds-brand);font-size:10.5px;font-weight:700;color:var(--ds-brand)}",
      ".ds-listen-credit{font-size:10.5px;line-height:15px;color:var(--ds-text-3)}",
      ".ds-listen-audio{display:none}",
      ".ds-listen-progress{display:flex;align-items:center;gap:9px}",
      ".ds-listen-range{flex:1;min-width:90px;height:4px;accent-color:var(--ds-brand);cursor:pointer}",
      ".ds-listen-clock{font-size:10.5px;line-height:15px;color:var(--ds-text-3);font-variant-numeric:tabular-nums;white-space:nowrap}",
      /* ── 阅读数据库 ───────────────────────────────────────────── */
      ".ds-read{display:grid;grid-template-columns:minmax(0,370px) minmax(0,1fr);gap:14px;align-items:stretch;height:clamp(520px,calc(100vh - 300px),860px);min-height:0}",
      ".ds-read > .ds-card{height:100%;min-height:0;overflow:hidden}",
      ".ds-read-list{gap:10px}",
      ".ds-read-filters{display:flex;flex-direction:column;gap:7px;padding-top:2px}",
      ".ds-read-filter{display:flex;flex-direction:column;gap:4px}",
      ".ds-read-filter-label{font-size:9.5px;font-weight:700;letter-spacing:.14em;color:var(--ds-text-3)}",
      ".ds-read-scroll{display:flex;flex:1;min-height:0;flex-direction:column;gap:7px;max-height:none;overflow:auto;padding-right:3px;scroll-behavior:smooth;overscroll-behavior:contain}",
      ".ds-read-item{position:relative;display:flex;flex:1;min-width:0;flex-direction:column;gap:5px;width:100%;text-align:left;padding:11px 12px 11px 16px;border:1px solid var(--ds-line);border-radius:12px;background:var(--ds-surface-2);color:var(--ds-text);cursor:pointer;transition:border-color .15s ease,background .15s ease,transform .15s ease,box-shadow .15s ease}",
      ".ds-read-item::before{content:'';position:absolute;left:0;top:10px;bottom:10px;width:3px;border-radius:0 3px 3px 0;background:var(--item-accent,var(--ds-brand))}",
      ".ds-read-item:hover{border-color:var(--ds-line-strong);transform:translateY(-1px)}",
      ".ds-read-item.is-active{border-color:var(--item-accent,var(--ds-brand));background:color-mix(in srgb,var(--item-accent,var(--ds-brand)) 9%,var(--ds-surface));box-shadow:0 10px 24px -20px var(--item-accent,var(--ds-brand))}",
      ".ds-read-item-top{display:flex;align-items:flex-start;gap:7px;min-width:0}",
      ".ds-read-item-title{flex:1;min-width:0;font-size:13.5px;font-weight:700;line-height:19px}",
      ".ds-read-item-sub{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:10.8px;line-height:16px;color:var(--ds-text-3)}",
      ".ds-read-date{font-variant-numeric:tabular-nums}",
      ".ds-read-lv{display:inline-flex;align-items:center;height:18px;padding:0 7px;border-radius:999px;font-size:10px;font-weight:700;line-height:1;border:1px solid transparent;white-space:nowrap}",
      ".ds-read-lv.is-cet4{color:#0f9d6d;background:rgba(16,185,129,.12);border-color:rgba(16,185,129,.28)}",
      ".ds-read-lv.is-cet6{color:#5b5bd6;background:rgba(99,102,241,.12);border-color:rgba(99,102,241,.28)}",
      ".ds-read-lv.is-kaoyan{color:#c2760a;background:rgba(245,158,11,.14);border-color:rgba(245,158,11,.3)}",
      ".ds-read-pill{display:inline-flex;align-items:center;height:18px;padding:0 7px;border-radius:999px;background:var(--ds-surface);border:1px solid var(--ds-line);font-size:10px;line-height:1;color:var(--ds-text-3);white-space:nowrap}",
      ".ds-read-pill.is-diff-简单{color:#0f9d6d;border-color:rgba(16,185,129,.28)}",
      ".ds-read-pill.is-diff-中等{color:#c2760a;border-color:rgba(245,158,11,.3)}",
      ".ds-read-pill.is-diff-困难{color:#d14343;border-color:rgba(220,80,80,.3)}",
      ".ds-read-pill.is-type{color:var(--ds-text-2);background:var(--ds-brand-soft);border-color:transparent}",
      ".ds-read-detail{gap:11px}",
      ".ds-read-detail > .ds-col{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding-right:4px}",
      ".ds-read-detail > .ds-col > *{flex:0 0 auto}",
      ".ds-read-head{display:flex;flex-direction:column;gap:8px;padding-bottom:12px;border-bottom:1px solid var(--ds-line)}",
      ".ds-read-kicker{display:flex;align-items:center;gap:7px;font-size:9.5px;font-weight:700;letter-spacing:.16em;color:var(--ds-text-3)}",
      ".ds-read-kicker::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,var(--ds-line),transparent)}",
      ".ds-read-title{margin:0;font-size:26px;line-height:34px;font-weight:700;letter-spacing:-.015em}",
      ".ds-read-meta{display:flex;align-items:center;gap:6px;flex-wrap:wrap}",
      ".ds-read-topic{font-size:12px;line-height:18px;color:var(--ds-text-3)}",
      ".ds-read-tools{display:flex;align-items:center;gap:6px;flex-wrap:wrap}",
      ".ds-read-tools .ds-hint{font-size:10.5px}",
      ".ds-read-body{position:relative;max-height:min(40vh,440px);overflow:auto;padding:16px 18px 14px;border:1px solid var(--ds-line);border-radius:14px;background:linear-gradient(180deg,var(--ds-surface),color-mix(in srgb,var(--ds-surface-2) 52%,transparent));font-family:Georgia,'Times New Roman',ui-serif,serif;font-size:15px;line-height:1.88;color:var(--ds-text);scroll-behavior:smooth;overscroll-behavior:contain}",
      ".ds-read-body.is-small{font-size:13.5px;line-height:1.78}",
      ".ds-read-body.is-large{font-size:17px;line-height:1.95}",
      ".ds-read-para{position:relative;margin:0 0 15px;padding-left:24px}",
      ".ds-read-para:last-child{margin-bottom:0}",
      ".ds-read-pnum{position:absolute;left:0;top:7px;width:17px;height:17px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--ds-surface-2);border:1px solid var(--ds-line);font-family:var(--ds-font,inherit);font-size:9px;font-weight:700;line-height:1;color:var(--ds-text-3)}",
      ".ds-read-mark{background:linear-gradient(180deg,transparent 58%,color-mix(in srgb,var(--read-accent,var(--ds-brand)) 24%,transparent) 58%);border-radius:2px}",
      ".ds-read-section{display:flex;flex-direction:column;gap:8px}",
      ".ds-read-label{display:flex;align-items:center;gap:7px;font-size:9.5px;font-weight:700;letter-spacing:.16em;color:var(--ds-text-3)}",
      ".ds-read-label b{font-size:11px;letter-spacing:0;font-weight:600;color:var(--ds-text-2)}",
      ".ds-read-quiz{display:flex;flex-direction:column;gap:9px}",
      ".ds-read-q{padding:12px 13px;border:1px solid var(--ds-line);border-radius:12px;background:var(--ds-surface-2);display:flex;flex-direction:column;gap:7px;transition:border-color .15s ease}",
      ".ds-read-q.is-right{border-color:rgba(16,185,129,.4)}",
      ".ds-read-q.is-wrong{border-color:rgba(220,80,80,.4)}",
      ".ds-read-q-head{display:flex;align-items:flex-start;gap:8px}",
      ".ds-read-q-num{flex-shrink:0;width:21px;height:21px;border-radius:7px;display:flex;align-items:center;justify-content:center;background:var(--read-accent,var(--ds-brand));color:#fff;font-size:11px;font-weight:700;line-height:1}",
      ".ds-read-q-stem{flex:1;min-width:0;font-size:13px;font-weight:600;line-height:20px}",
      ".ds-read-opt{display:flex;align-items:flex-start;gap:8px;text-align:left;padding:7px 10px;border:1px solid var(--ds-line);border-radius:8px;background:var(--ds-surface);color:var(--ds-text-2);font-size:12.2px;line-height:18px;cursor:pointer;transition:border-color .15s ease,background .15s ease,color .15s ease}",
      ".ds-read-opt:hover:not(:disabled){border-color:var(--ds-line-strong);color:var(--ds-text)}",
      ".ds-read-opt:disabled{cursor:default}",
      ".ds-read-opt.is-picked{border-color:var(--read-accent,var(--ds-brand));background:var(--ds-brand-soft);color:var(--ds-text)}",
      ".ds-read-opt.is-right{border-color:var(--ds-success);background:rgba(46,161,33,.11);color:var(--ds-text)}",
      ".ds-read-opt.is-wrong{border-color:var(--ds-error);background:rgba(220,80,80,.1);color:var(--ds-text)}",
      ".ds-read-opt-key{flex-shrink:0;width:16px;height:16px;margin-top:1px;border-radius:5px;display:flex;align-items:center;justify-content:center;background:var(--ds-surface-2);border:1px solid var(--ds-line);font-size:9px;font-weight:700;color:var(--ds-text-3)}",
      ".ds-read-opt.is-right .ds-read-opt-key{border-color:var(--ds-success);color:var(--ds-success);background:rgba(46,161,33,.1)}",
      ".ds-read-opt.is-wrong .ds-read-opt-key{border-color:var(--ds-error);color:var(--ds-error);background:rgba(220,80,80,.08)}",
      ".ds-read-explain{padding:8px 10px;border-left:2px solid var(--read-accent,var(--ds-brand));border-radius:0 8px 8px 0;background:var(--ds-brand-soft);font-size:11.8px;line-height:18px;color:var(--ds-text-2)}",
      ".ds-read-scorecard{display:flex;align-items:center;gap:14px;padding:12px 14px;border:1px solid var(--ds-line);border-radius:14px;background:var(--ds-surface-2)}",
      ".ds-read-ring{position:relative;width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0}",
      ".ds-read-ring-inner{width:50px;height:50px;border-radius:50%;background:var(--ds-surface);display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;box-shadow:inset 0 0 0 1px var(--ds-line)}",
      ".ds-read-ring-inner b{font-size:20px;line-height:20px;font-variant-numeric:tabular-nums;color:var(--ds-text)}",
      ".ds-read-ring-inner span{margin-top:2px;font-size:9px;color:var(--ds-text-3)}",
      ".ds-read-score-text{display:flex;flex-direction:column;gap:3px;min-width:0}",
      ".ds-read-score-text b{font-size:13px;line-height:19px}",
      ".ds-read-vocab{display:flex;flex-wrap:wrap;gap:5px}",
      ".ds-read-vocab-chip{display:inline-flex;align-items:baseline;gap:5px;padding:2px 8px;border:1px solid var(--ds-line);border-radius:999px;background:var(--ds-surface-2);font-size:11px;line-height:17px}",
      ".ds-read-vocab-chip b{font-weight:600;color:var(--ds-text-2)}",
      ".ds-read-vocab-chip span{color:var(--ds-text-3)}",
      ".ds-read-tips{display:flex;flex-direction:column;gap:4px}",
      ".ds-read-tip{position:relative;padding-left:13px;font-size:11.8px;line-height:18px;color:var(--ds-text-2)}",
      ".ds-read-tip::before{content:'—';position:absolute;left:0;top:0;color:var(--read-accent,var(--ds-brand))}",
      ".ds-read-progressline{height:4px;border-radius:999px;background:var(--ds-line);overflow:hidden}",
      ".ds-read-progressline i{display:block;height:100%;border-radius:999px;background:var(--read-accent,var(--ds-brand));transition:width .25s ease}",
      "@media (max-width:900px){.ds-read{grid-template-columns:minmax(0,1fr);height:auto;min-height:0}.ds-read > .ds-card{height:auto;overflow:visible}.ds-read-scroll{flex:0 0 auto;max-height:42vh}.ds-read-detail > .ds-col{overflow:visible;padding-right:0}.ds-read-body{max-height:none}}",
      /* ── 英语套题 ─────────────────────────────────────────────── */
      ".ds-paper{display:grid;grid-template-columns:minmax(0,360px) minmax(0,1fr);gap:14px;align-items:stretch;height:clamp(560px,calc(100vh - 300px),900px);min-height:0}",
      ".ds-paper > .ds-card{height:100%;min-height:0;overflow:hidden}",
      ".ds-paper-list{gap:10px}",
      ".ds-paper-scroll{display:flex;flex:1;min-height:0;flex-direction:column;gap:7px;overflow:auto;padding-right:3px;scroll-behavior:smooth;overscroll-behavior:contain}",
      ".ds-paper-detail > .ds-col{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding-right:4px}",
      ".ds-paper-detail > .ds-col > *{flex:0 0 auto}",
      ".ds-paper-timerbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 12px;border:1px solid var(--ds-line);border-radius:12px;background:var(--ds-surface-2)}",
      ".ds-paper-clock{font-size:22px;line-height:26px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:.02em;color:var(--ds-text);min-width:72px}",
      ".ds-paper-clock.is-warn{color:var(--ds-error)}",
      ".ds-paper-timer-hint{font-size:10.5px;line-height:16px;color:var(--ds-text-3)}",
      ".ds-paper-section{display:flex;flex-direction:column;gap:8px;padding:12px 14px;border:1px solid var(--ds-line);border-radius:14px;background:var(--ds-surface-2)}",
      ".ds-paper-section-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
      ".ds-paper-section-title{font-size:11.5px;font-weight:700;letter-spacing:.1em;color:var(--ds-text-2)}",
      ".ds-paper-section-meta{font-size:10.5px;line-height:16px;color:var(--ds-text-3)}",
      ".ds-paper-prompt{font-size:12.5px;line-height:20px;color:var(--ds-text-2);white-space:pre-wrap}",
      ".ds-paper-sample{padding:9px 11px;border-left:2px solid var(--read-accent,var(--ds-brand));border-radius:0 8px 8px 0;background:var(--ds-brand-soft);font-size:12px;line-height:19px;color:var(--ds-text-2)}",
      ".ds-paper-passage{display:flex;flex-direction:column;gap:8px;padding-top:12px;border-top:1px dashed var(--ds-line)}",
      ".ds-paper-section > .ds-paper-passage:first-of-type{padding-top:0;border-top:none}",
      ".ds-paper-passage-title{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;font-size:15px;font-weight:700;line-height:22px}",
      ".ds-paper-passage-title span{font-size:10.5px;font-weight:400;color:var(--ds-text-3)}",
      ".ds-paper-passage-body{max-height:min(34vh,360px);overflow:auto;padding:14px 16px 12px;border:1px solid var(--ds-line);border-radius:12px;background:var(--ds-surface);font-family:Georgia,'Times New Roman',ui-serif,serif;font-size:14.5px;line-height:1.86;color:var(--ds-text);overscroll-behavior:contain}",
      ".ds-paper-nav{display:flex;align-items:center;gap:5px;flex-wrap:wrap}",
      ".ds-paper-nav .ds-chip{height:24px;font-size:10.5px}",
      ".ds-paper-breakdown{display:flex;flex-direction:column;gap:4px;font-size:11.5px;line-height:17px;color:var(--ds-text-2)}",
      ".ds-paper-breakdown b{font-variant-numeric:tabular-nums;color:var(--ds-text)}",
      ".ds-paper-note{font-size:10.5px;line-height:16px;color:var(--ds-text-3)}",
      "@media (max-width:900px){.ds-paper{grid-template-columns:minmax(0,1fr);height:auto;min-height:0}.ds-paper > .ds-card{height:auto;overflow:visible}.ds-paper-scroll{flex:0 0 auto;max-height:44vh}.ds-paper-detail > .ds-col{overflow:visible;padding-right:0}.ds-paper-passage-body{max-height:none}}",
      /* ── C 语言数据库 ─────────────────────────────────────────── */
      ".ds-cdb{display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:12px;align-items:stretch;height:clamp(420px,calc(100vh - 320px),820px);min-height:0}",
      ".ds-cdb > .ds-card{height:100%;min-height:0}",
      ".ds-cdb-list{overflow:hidden}",
      ".ds-cdb > .ds-card > .ds-search{flex:0 0 auto}",
      ".ds-cdb-side{display:flex;flex-direction:column;gap:6px;flex:1;min-height:0;max-height:none;overflow:auto;overscroll-behavior:contain;padding-right:2px}",
      ".ds-cdb-item{text-align:left;background:var(--ds-surface-2);border:1px solid var(--ds-line);border-radius:10px;padding:9px 12px;cursor:pointer;color:var(--ds-text);display:flex;flex-direction:column;gap:3px}",
      ".ds-cdb-item:hover{border-color:var(--ds-line-strong);background:var(--ds-surface)}",
      ".ds-cdb-item.is-active{border-color:var(--ds-brand);background:var(--ds-brand-soft)}",
      ".ds-cdb-item-title{font-size:13px;font-weight:600;line-height:19px}",
      ".ds-cdb-item-meta{font-size:11px;color:var(--ds-text-3);line-height:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".ds-cdb-group{display:flex;flex-direction:column;gap:6px}",
      ".ds-cdb-group + .ds-cdb-group{margin-top:6px;padding-top:8px;border-top:1px dashed var(--ds-line)}",
      ".ds-cdb-group-head{display:flex;align-items:center;gap:8px;padding:2px 2px 0}",
      ".ds-cdb-group-name{font-family:ui-monospace,Consolas,monospace;font-size:11.5px;font-weight:700;line-height:17px;color:var(--ds-text-2)}",
      ".ds-cdb-group-line{flex:1;height:1px;background:var(--ds-line)}",
      ".ds-cdb-group-count{font-size:10.5px;line-height:16px;color:var(--ds-text-3);white-space:nowrap}",
      ".ds-cdb-body{display:flex;flex-direction:column;gap:10px;min-width:0;min-height:0;overflow:auto;overscroll-behavior:contain;padding-right:12px}",
      ".ds-cdb-body>*{flex:0 0 auto}",
      /* ── 数学：左侧任务栏 + 章节知识库 ───────────────────────── */
      ".ds-math-layout{display:grid;grid-template-columns:212px minmax(0,1fr);gap:10px;align-items:stretch;min-height:0}",
      ".ds-math-main{min-width:0;min-height:0}",
      ".ds-math-layout .ds-cdb{grid-template-columns:minmax(0,250px) minmax(0,1fr)}",
      ".ds-math-tasks{padding:12px 11px;gap:7px;min-height:0;max-height:clamp(420px,calc(100vh - 320px),820px);overflow:hidden}",
      ".ds-math-tasks-head{display:flex;align-items:center;gap:6px;min-width:0}",
      ".ds-math-tasks-head .ds-card-title{font-size:12.5px;line-height:18px}",
      ".ds-math-task-count{margin-left:auto;font-size:10.5px;line-height:16px;color:var(--ds-text-3);font-variant-numeric:tabular-nums;white-space:nowrap}",
      ".ds-math-task-progress{flex:0 0 auto;height:3px;border-radius:999px;background:var(--ds-line);overflow:hidden}",
      ".ds-math-task-progress i{display:block;height:100%;border-radius:999px;background:var(--ds-brand);transition:width .25s ease}",
      ".ds-math-task-progress i.is-done{background:var(--ds-success)}",
      ".ds-math-task-list{display:flex;flex-direction:column;gap:1px;flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding-right:2px}",
      ".ds-math-task{display:flex;align-items:flex-start;gap:7px;padding:5px 6px;border-radius:7px;cursor:pointer;font-size:11.5px;line-height:17px;color:var(--ds-text-2);transition:background .15s ease}",
      ".ds-math-task:hover{background:var(--ds-surface-2)}",
      ".ds-math-task input{flex:0 0 auto;width:13px;height:13px;margin:2px 0 0;accent-color:var(--ds-brand);cursor:pointer}",
      ".ds-math-task span{min-width:0;overflow-wrap:anywhere}",
      ".ds-math-task.is-done span{color:var(--ds-text-3);text-decoration:line-through}",
      ".ds-math-task-note{flex:0 0 auto;font-size:10.5px;line-height:15px;text-align:right}",
      /* ── 数学：系统学习 / 习题页签 ─────────────────────────────── */
      ".ds-math-tabs{display:inline-flex;gap:2px;padding:2px;border-radius:9px;background:var(--ds-surface-2);border:1px solid var(--ds-line);flex:0 0 auto}",
      ".ds-math-tab{border:none;background:transparent;border-radius:7px;padding:4px 12px;font-size:12px;line-height:18px;color:var(--ds-text-3);cursor:pointer;transition:background .15s ease,color .15s ease;white-space:nowrap}",
      ".ds-math-tab:hover{color:var(--ds-text)}",
      ".ds-math-tab.is-active{background:var(--ds-surface);color:var(--ds-text);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.06)}",
      ".ds-math-prob-head{display:flex;flex-direction:column;gap:7px}",
      ".ds-math-prob-progress{height:4px}",
      ".ds-math-filters{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
      ".ds-math-filters .ds-select{height:32px;font-size:12px;min-width:140px;max-width:240px}",
      ".ds-math-chip-sep{width:1px;height:16px;background:var(--ds-line);margin:0 3px;flex:0 0 auto}",
      ".ds-math-prob-item{gap:5px}",
      ".ds-math-prob-item-top{display:flex;align-items:center;gap:5px;min-width:0;flex-wrap:wrap}",
      ".ds-math-level{font-size:10.5px;font-weight:700;line-height:16px;padding:1px 7px;border-radius:999px;background:var(--ds-brand-soft);color:var(--ds-brand);white-space:nowrap}",
      ".ds-math-star{color:var(--ds-warn);font-size:11px;line-height:16px}",
      ".ds-math-prob-item-q{display:block;min-width:0;font-size:12px;line-height:18px;color:var(--ds-text-2);white-space:normal;overflow-wrap:anywhere}",
      ".ds-math-prob-detail{gap:12px}",
      ".ds-math-prob-source{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}",
      ".ds-math-prob-question{margin:0;min-width:0;font-size:14px;line-height:23px;color:var(--ds-text);font-weight:600;padding:12px 14px;border-radius:10px;background:var(--ds-surface-2);border:1px solid var(--ds-line);white-space:normal;overflow-wrap:anywhere}",
      ".ds-math-answer{display:flex;flex-direction:column;gap:5px;padding:11px 13px;border-radius:10px;background:var(--ds-brand-soft);border:1px solid var(--ds-brand);overflow-wrap:anywhere}",
      ".ds-math-analysis{display:flex;flex-direction:column;gap:7px;padding:11px 13px;border-radius:10px;background:var(--ds-surface-2);border:1px solid var(--ds-line)}",
      ".ds-math-step{display:flex;align-items:flex-start;gap:8px;font-size:12.5px;line-height:20px;color:var(--ds-text-2);min-width:0}",
      ".ds-math-step-no{flex:0 0 auto;width:18px;height:18px;margin-top:1px;border-radius:50%;background:var(--ds-brand-soft);color:var(--ds-brand);font-size:10.5px;font-weight:700;line-height:18px;text-align:center}",
      ".ds-math-step-text{flex:1;min-width:0}",
      /* ── 数学排版：行列式 / 矩阵 ───────────────────────────────── */
      ".ds-math-text{white-space:pre-wrap;overflow-wrap:anywhere}",
      ".ds-matrix{display:inline-flex;align-items:stretch;gap:1px;vertical-align:middle;margin:1px 3px;font-family:ui-monospace,Consolas,monospace;font-size:.94em;line-height:1.45}",
      ".ds-matrix-grid{display:inline-grid;column-gap:11px;row-gap:1px;padding:2px 4px;align-items:center;justify-items:center}",
      ".ds-matrix-cell{white-space:nowrap;padding:0 1px}",
      ".ds-matrix-delim{width:5px;flex:0 0 auto;align-self:stretch;border-top:1px solid currentColor;border-bottom:1px solid currentColor}",
      ".ds-matrix-delim.is-left{border-left:1px solid currentColor}",
      ".ds-matrix-delim.is-right{border-right:1px solid currentColor}",
      ".ds-matrix.is-vmatrix .ds-matrix-delim{border-top:none;border-bottom:none}",
      ".ds-matrix.is-vmatrix .ds-matrix-grid{padding:2px 6px}",
      ".ds-matrix.is-pmatrix .ds-matrix-delim.is-left{border-radius:5px 0 0 5px}",
      ".ds-matrix.is-pmatrix .ds-matrix-delim.is-right{border-radius:0 5px 5px 0}",
      ".ds-math-lines{display:flex;flex-direction:column;gap:4px;padding:9px 11px;border-radius:9px;background:var(--ds-surface-2);border:1px solid var(--ds-line);font-size:12px;line-height:20px}",
      ".ds-math-line{min-width:0;overflow-wrap:anywhere;font-family:ui-monospace,Consolas,monospace}",
      "@media (max-width:1024px){.ds-math-layout{grid-template-columns:minmax(0,1fr)}.ds-math-tasks{max-height:none}.ds-math-task-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));max-height:26vh}.ds-math-layout .ds-cdb{grid-template-columns:minmax(0,280px) minmax(0,1fr)}}",
      "@media (max-width:900px){.ds-math-layout .ds-cdb{grid-template-columns:minmax(0,1fr)}}",
      ".ds-cdb-body .ds-pre{max-height:none;overflow:visible}",
      ".ds-cdb-section{display:flex;flex-direction:column;gap:6px;padding-top:10px;border-top:1px dashed var(--ds-line)}",
      ".ds-cdb-section:first-child{padding-top:0;border-top:none}",
      ".ds-cdb-h4{margin:0;font-size:13.5px;font-weight:700;line-height:20px}",
      ".ds-cdb-p{margin:0;font-size:12.5px;line-height:20px;color:var(--ds-text-2)}",
      ".ds-cdb-proto{font-family:ui-monospace,Consolas,monospace;font-size:12px;line-height:18px;padding:8px 10px;border-radius:8px;background:var(--ds-surface-2);border:1px solid var(--ds-line);word-break:break-word}",
      ".ds-cdb-tags{display:flex;gap:5px;flex-wrap:wrap}",
      ".ds-cdb-tag{font-size:10.5px;padding:1px 7px;border-radius:999px;background:var(--ds-surface-2);border:1px solid var(--ds-line);color:var(--ds-text-3)}",
      ".ds-cdb-diff{font-size:10.5px;font-weight:600;padding:1px 8px;border-radius:999px;background:var(--ds-brand-soft);color:var(--ds-brand);white-space:nowrap}",
      ".ds-cdb-pager{display:flex;align-items:center;gap:8px;justify-content:flex-end;flex-wrap:wrap}",
      ".ds-cdb-tabs{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}",
      ".ds-cdb-tab{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;background:var(--ds-surface-2);border:1px solid var(--ds-line);border-radius:12px;padding:10px 13px;cursor:pointer;color:var(--ds-text);transition:border-color .15s ease,background .15s ease}",
      ".ds-cdb-tab:hover{border-color:var(--ds-line-strong)}",
      ".ds-cdb-tab.is-active{border-color:var(--ds-brand);background:var(--ds-brand-soft)}",
      ".ds-cdb-tab-title{font-size:13px;font-weight:700;line-height:19px}",
      ".ds-cdb-tab-hint{font-size:11px;color:var(--ds-text-3);line-height:16px}",
      "@media (max-width:900px){.ds-cdb{grid-template-columns:minmax(0,1fr);height:auto}.ds-cdb > .ds-card{height:auto}.ds-cdb-side{max-height:52vh}.ds-cdb-body{overflow:visible;padding-right:0}.ds-vocab{grid-template-columns:minmax(0,1fr)}.ds-vocab-side{position:static}.ds-vocab-side .ds-card{box-shadow:var(--ds-shadow)}}",
      "@media (max-width:760px){.ds-two-col{grid-template-columns:minmax(0,1fr)}.ds-panel-inner{padding:16px 14px 26px}.ds-input,.ds-select{min-width:0}.ds-word-main{width:122px}.ds-hero{padding:18px 16px;border-radius:16px}.ds-title{font-size:19px}.ds-filter{flex-direction:column;gap:4px}.ds-filter-label{width:auto;padding-top:0}.ds-subjects{grid-template-columns:minmax(0,1fr)}.ds-stat b{font-size:15px}.ds-search{min-width:0}}",
      "@media (prefers-reduced-motion:reduce){.ds *,.ds-panel *{transition:none!important;animation:none!important}}",
      /* ── V4：极光玻璃视觉升级 ───────────────────────────────────── */
      ".ds-panel,.ds-panel *{box-sizing:border-box}",
      ".ds,.ds-panel{--ds-elev:0 1px 2px rgba(15,23,42,.04),0 12px 32px -26px rgba(15,23,42,.45);--ds-elev-hover:0 28px 60px -36px rgba(15,23,42,.55);--ds-accent-ink:color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 58%,var(--ds-text));--ds-accent-grad:linear-gradient(135deg,color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 74%,#000),color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 60%,#000) 62%,color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 48%,#000))}",
      ".ds-panel{background:radial-gradient(920px 430px at 10% -14%,color-mix(in srgb,var(--ds-brand) 7%,transparent),transparent 62%),radial-gradient(760px 400px at 102% -2%,color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 8%,transparent),transparent 66%)}",
      ".ds-panel-inner{width:100%;max-width:none;padding:26px 28px 40px;gap:16px}",
      ".ds-panel-inner.is-wide{max-width:none}",
      ".ds{letter-spacing:.005em}",
      ".ds-title{font-size:24px;line-height:32px;font-weight:800;letter-spacing:-.015em}",
      ".ds-intro{color:var(--ds-text-2);font-size:13px;line-height:21px;opacity:.92}",
      ".ds-hero{position:relative;isolation:isolate;padding:22px 24px 20px;border-radius:22px;border:1px solid color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 20%,var(--ds-line));background:radial-gradient(680px 240px at 100% -40%,color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 22%,transparent),transparent 68%),radial-gradient(460px 220px at -8% 130%,color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 10%,transparent),transparent 70%),linear-gradient(160deg,var(--ds-surface-2),var(--ds-surface));box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 26px 54px -42px color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 60%,transparent),var(--ds-elev)}",
      ".ds-hero::before{content:'';position:absolute;inset:0;z-index:0;pointer-events:none;background-image:radial-gradient(color-mix(in srgb,var(--ds-text) 12%,transparent) 1px,transparent 1px);background-size:20px 20px;opacity:.26;-webkit-mask-image:linear-gradient(118deg,#000 0%,transparent 58%);mask-image:linear-gradient(118deg,#000 0%,transparent 58%)}",
      ".ds-hero::after{display:block;content:'';position:absolute;right:-70px;top:-96px;width:264px;height:264px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 26%,transparent),transparent 68%);filter:blur(6px);pointer-events:none;z-index:0}",
      ".ds-hero-kicker{align-self:flex-start;padding:4px 11px;border-radius:999px;border:1px solid color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 24%,var(--ds-line));background:color-mix(in srgb,var(--ds-surface) 70%,transparent);backdrop-filter:blur(8px);font-size:9.5px;letter-spacing:.18em;color:color-mix(in srgb,var(--ds-text-2) 84%,var(--ds-accent,var(--ds-brand)))}",
      ".ds-hero-mark{right:18px;bottom:-30px;font-size:132px;font-weight:800;opacity:.09;background:linear-gradient(140deg,var(--ds-accent,var(--ds-brand)),transparent 78%);-webkit-background-clip:text;background-clip:text;color:transparent}",
      ".ds-kpis{gap:10px;margin-top:6px}",
      ".ds-kpi{position:relative;overflow:hidden;padding:10px 14px;border-radius:12px;border:1px solid color-mix(in srgb,var(--ds-line) 84%,transparent);background:color-mix(in srgb,var(--ds-surface) 72%,transparent);backdrop-filter:blur(10px);box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}",
      ".ds-kpi::before{content:'';position:absolute;left:0;top:8px;bottom:8px;width:2px;border-radius:2px;background:linear-gradient(180deg,var(--ds-accent,var(--ds-brand)),transparent)}",
      ".ds-kpi b{font-size:17px;line-height:23px;letter-spacing:-.01em;font-variant-numeric:tabular-nums}",
      ".ds-card{border-radius:18px;padding:20px 22px;border:1px solid color-mix(in srgb,var(--ds-line) 82%,transparent);background:linear-gradient(180deg,rgba(255,255,255,.055),rgba(255,255,255,.01)),color-mix(in srgb,var(--ds-surface) 92%,transparent);box-shadow:inset 0 1px 0 rgba(255,255,255,.06),var(--ds-elev)}",
      ".ds-group{margin-top:20px;display:flex;align-items:center;gap:10px;padding-left:0;border-left:none;font-size:14px;letter-spacing:.01em}",
      ".ds-group::before{content:'';width:4px;height:18px;border-radius:3px;background:var(--ds-accent-grad);box-shadow:0 0 12px -2px var(--ds-accent,var(--ds-brand));flex-shrink:0}",
      ".ds-card-title{display:flex;align-items:center;gap:7px;font-size:13.5px;letter-spacing:.01em}",
      ".ds-card-title::before{content:'';width:3px;height:12px;border-radius:2px;background:var(--ds-accent,var(--ds-brand));opacity:.85;flex-shrink:0}",
      ".ds-badge{background:color-mix(in srgb,var(--ds-surface-2) 82%,transparent);border:1px solid color-mix(in srgb,var(--ds-line) 90%,transparent);font-weight:600}",
      ".ds-badge-big{border-radius:13px;background:linear-gradient(135deg,var(--ds-accent-soft,var(--ds-brand-soft)),var(--ds-surface-2));color:var(--ds-accent-ink,var(--ds-accent,var(--ds-brand)));border:1px solid color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 28%,var(--ds-line));box-shadow:0 8px 18px -12px var(--ds-accent,var(--ds-brand)),inset 0 1px 0 rgba(255,255,255,.08)}",
      ".ds-mini{background:color-mix(in srgb,var(--ds-surface-2) 76%,transparent);border:1px solid color-mix(in srgb,var(--ds-line) 80%,transparent);transition:border-color .18s ease,color .18s ease}",
      ".ds-subject:hover .ds-mini,.ds-module:hover .ds-mini{border-color:color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 34%,var(--ds-line));color:var(--ds-text-2)}",
      ".ds-input,.ds-select{border-radius:11px;height:37px;background:color-mix(in srgb,var(--ds-surface-2) 84%,transparent);box-shadow:inset 0 1px 2px rgba(15,23,42,.05)}",
      ".ds-input:hover,.ds-select:hover{border-color:var(--ds-line-strong)}",
      ".ds-input:focus,.ds-select:focus{background:var(--ds-surface);border-color:var(--ds-accent,var(--ds-brand));box-shadow:0 0 0 3px var(--ds-accent-soft,var(--ds-brand-soft)),inset 0 1px 2px rgba(15,23,42,.04)}",
      ".ds-search-icon{color:color-mix(in srgb,var(--ds-text-3) 78%,var(--ds-accent,var(--ds-brand)))}",
      ".ds-btn{background:var(--ds-accent-grad);border:1px solid color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 55%,transparent);border-radius:11px;height:37px;padding:0 18px;color:var(--dsw-alias-label-primary-foreground,#fff);box-shadow:0 12px 26px -16px color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 80%,transparent),inset 0 1px 0 rgba(255,255,255,.24)}",
      ".ds-btn:hover:not(:disabled){filter:brightness(1.06) saturate(1.04);transform:translateY(-1px);box-shadow:0 18px 34px -18px color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 82%,transparent),inset 0 1px 0 rgba(255,255,255,.28)}",
      ".ds-btn:active:not(:disabled){transform:translateY(0)}",
      ".ds-btn2{background:color-mix(in srgb,var(--ds-surface-2) 88%,transparent);border-color:var(--ds-line);color:var(--ds-text);box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}",
      ".ds-btn2:hover:not(:disabled){background:var(--ds-surface);border-color:color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 38%,var(--ds-line-strong));color:var(--ds-text);transform:translateY(-1px);filter:none}",
      ".ds-btn3{border-radius:8px}",
      ".ds-subjects{gap:16px}",
      ".ds-subject{border-radius:20px;padding:20px 22px 18px;background:radial-gradient(420px 180px at 108% -18%,var(--ds-accent-soft,var(--ds-brand-soft)),transparent 62%),linear-gradient(160deg,color-mix(in srgb,var(--ds-surface-2) 92%,transparent),var(--ds-surface));box-shadow:inset 0 1px 0 rgba(255,255,255,.06),var(--ds-elev);transition:transform .22s cubic-bezier(.2,.7,.3,1),box-shadow .22s ease,border-color .22s ease}",
      ".ds-subject::before{width:3px;opacity:.9;box-shadow:0 0 16px -4px var(--ds-accent,var(--ds-brand))}",
      ".ds-subject::after{content:'';position:absolute;right:-38px;top:-46px;width:150px;height:150px;border-radius:50%;background:radial-gradient(circle,var(--ds-accent-soft,var(--ds-brand-soft)),transparent 70%);pointer-events:none;opacity:.9}",
      ".ds-subject:hover{transform:translateY(-4px);border-color:color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 55%,var(--ds-line));box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 30px 58px -32px color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 62%,transparent),var(--ds-elev)}",
      ".ds-subject-name{font-size:18px;letter-spacing:-.012em}",
      ".ds-subject-arrow{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 10%,transparent);border:1px solid color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 24%,transparent);font-size:11px}",
      ".ds-grid{gap:14px}",
      ".ds-module{position:relative;overflow:hidden;border-radius:18px;padding:17px 18px;background:radial-gradient(320px 150px at 112% -20%,var(--ds-accent-soft,var(--ds-brand-soft)),transparent 64%),linear-gradient(160deg,color-mix(in srgb,var(--ds-surface-2) 88%,transparent),var(--ds-surface));box-shadow:inset 0 1px 0 rgba(255,255,255,.05),var(--ds-elev);transition:transform .22s cubic-bezier(.2,.7,.3,1),box-shadow .22s ease,border-color .22s ease}",
      ".ds-module:hover{transform:translateY(-3px);border-color:color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 46%,var(--ds-line));box-shadow:0 26px 52px -34px color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 58%,transparent),var(--ds-elev)}",
      ".ds-module.is-active{border-color:var(--ds-accent,var(--ds-brand));box-shadow:0 0 0 3px var(--ds-accent-soft,var(--ds-brand-soft)),var(--ds-elev)}",
      ".ds-module-name{font-size:15px;letter-spacing:-.006em}",
      ".ds-count{font-size:11px;padding:2px 8px;border-radius:999px;background:color-mix(in srgb,var(--ds-surface-2) 80%,transparent);border:1px solid var(--ds-line)}",
      ".ds-module-intro{min-height:38px}",
      ".ds-progress{height:6px;background:color-mix(in srgb,var(--ds-text) 10%,transparent);box-shadow:inset 0 1px 2px rgba(15,23,42,.08)}",
      ".ds-progress-fill{background:linear-gradient(90deg,color-mix(in srgb,#fff 12%,var(--ds-accent,var(--ds-brand))),var(--ds-accent,var(--ds-brand)));box-shadow:0 0 10px -2px color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 65%,transparent)}",
      ".ds-progress-fill.is-done{background:linear-gradient(90deg,color-mix(in srgb,#fff 18%,var(--ds-success)),var(--ds-success));box-shadow:0 0 10px -2px color-mix(in srgb,var(--ds-success) 60%,transparent)}",
      ".ds-stats{border-radius:14px;background:linear-gradient(180deg,color-mix(in srgb,var(--ds-surface-2) 88%,transparent),var(--ds-surface));box-shadow:inset 0 1px 0 rgba(255,255,255,.05),var(--ds-elev)}",
      ".ds-stat{position:relative;padding:10px 15px;transition:background .18s ease}",
      ".ds-stat:hover{background:color-mix(in srgb,var(--ds-surface-2) 55%,transparent)}",
      ".ds-stat b{font-size:15px;letter-spacing:-.01em}",
      ".ds-chip.is-on{background:var(--ds-accent-grad);border-color:transparent;color:var(--dsw-alias-label-primary-foreground,#fff);font-weight:600;box-shadow:0 8px 18px -12px color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 85%,transparent)}",
      ".ds-chip.is-on:hover{background:var(--ds-accent-grad);border-color:transparent;color:var(--dsw-alias-label-primary-foreground,#fff)}",
      ".ds-book.is-active{background:var(--ds-accent-grad);border-color:transparent;color:var(--dsw-alias-label-primary-foreground,#fff);box-shadow:0 8px 18px -12px color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 85%,transparent)}",
      ".ds-book.is-active .ds-book-count{color:inherit;opacity:.72}",
      ".ds-action.is-on{background:color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 14%,transparent);border-color:color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 48%,transparent);color:var(--ds-accent-ink,var(--ds-accent,var(--ds-brand)));font-weight:600}",
      ".ds-vocab{grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);gap:16px}",
      ".ds-vocab-list-card{padding:16px 18px 14px;gap:10px}",
      ".ds-word-row{position:relative;border-bottom:1px solid color-mix(in srgb,var(--ds-line) 70%,transparent)}",
      ".ds-word-row::before{content:'';position:absolute;left:0;top:7px;bottom:7px;width:2px;border-radius:2px;background:transparent;transition:background .2s ease;pointer-events:none}",
      ".ds-word-row:hover::before{background:color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 45%,transparent)}",
      ".ds-word{padding:9px 8px;border-radius:8px}",
      ".ds-word.is-active{background:linear-gradient(90deg,var(--ds-brand-soft),transparent);border-color:transparent;box-shadow:inset 3px 0 0 var(--ds-brand)}",
      ".ds-status{border-radius:7px}",
      ".ds-detail-card{position:relative;overflow:hidden}",
      ".ds-detail-card::before{content:'';position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,var(--ds-accent,var(--ds-brand)),color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 35%,transparent) 55%,transparent);opacity:.8;pointer-events:none}",
      ".ds-detail-toolbar{padding-bottom:12px}",
      ".ds-word-title h3{letter-spacing:-.02em}",
      ".ds-trans-list>div{padding-left:11px}",
      ".ds-example{background:linear-gradient(135deg,var(--ds-brand-soft),transparent 72%);border-left-width:3px}",
      ".ds-insert-mark{background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.18),transparent 55%),var(--ds-accent-soft,var(--ds-brand-soft));border:1px solid color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 30%,var(--ds-line));box-shadow:0 22px 46px -28px color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 75%,transparent)}",
      ".ds-empty{padding:30px 16px}",
      ".ds-note{border-radius:10px}",
      ".ds-grammar-summary{background:linear-gradient(135deg,var(--ds-brand-soft),transparent 72%);border:1px solid color-mix(in srgb,var(--ds-brand) 18%,var(--ds-line))}",
      ".ds-listen-line{border-radius:9px}",
      ".ds-listen-line.is-active{box-shadow:inset 2px 0 0 var(--ds-brand)}",
      ".ds-listen-player{background:linear-gradient(160deg,var(--ds-surface-2),var(--ds-surface));box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}",
      ".ds-read-body{box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}",
      ".ds-read-item{box-shadow:0 1px 2px rgba(15,23,42,.03)}",
      ".ds-cdb-item{border-radius:11px;transition:border-color .18s ease,background .18s ease,transform .18s ease}",
      ".ds-cdb-item:hover{transform:translateX(1px)}",
      ".ds-cdb-item.is-active{background:linear-gradient(90deg,var(--ds-brand-soft),transparent);box-shadow:inset 2px 0 0 var(--ds-brand)}",
      ".ds-cdb-tab{border-radius:13px;background:linear-gradient(160deg,var(--ds-surface-2),var(--ds-surface))}",
      ".ds-cdb-tab.is-active{box-shadow:0 0 0 3px var(--ds-brand-soft)}",
      ".ds-math-tabs{border-radius:11px}",
      ".ds-math-tab.is-active{box-shadow:0 6px 14px -10px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.08)}",
      ".ds-side-tip-wide{background:linear-gradient(135deg,var(--ds-brand-soft),transparent 72%)}",
      ".ds-panel ::-webkit-scrollbar-thumb,.ds ::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--ds-text-3) 32%,transparent);border:2px solid transparent;background-clip:padding-box}",
      ".ds-panel ::-webkit-scrollbar-thumb:hover,.ds ::-webkit-scrollbar-thumb:hover{background:color-mix(in srgb,var(--ds-text-3) 52%,transparent);background-clip:padding-box}",
      "@keyframes ds-v4-in{from{opacity:0;transform:translateY(8px) scale(.995)}to{opacity:1;transform:none}}",
      ".ds-subjects>.ds-subject,.ds-grid>.ds-module{animation:ds-v4-in .36s cubic-bezier(.2,.7,.3,1) backwards}",
      ".ds-subjects>.ds-subject:nth-child(2),.ds-grid>.ds-module:nth-child(2){animation-delay:.04s}",
      ".ds-subjects>.ds-subject:nth-child(3),.ds-grid>.ds-module:nth-child(3){animation-delay:.08s}",
      ".ds-subjects>.ds-subject:nth-child(4),.ds-grid>.ds-module:nth-child(4){animation-delay:.12s}",
      ".ds-subjects>.ds-subject:nth-child(5),.ds-grid>.ds-module:nth-child(5){animation-delay:.16s}",
      ".ds-subjects>.ds-subject:nth-child(6),.ds-grid>.ds-module:nth-child(6){animation-delay:.2s}",
      "@media (max-width:900px){.ds-vocab{grid-template-columns:minmax(0,1fr);gap:12px}.ds-detail-card::before{display:none}}",
      "@media (max-width:760px){.ds-panel-inner{padding:16px 14px 28px;gap:12px}.ds-hero{padding:18px 16px 16px;border-radius:18px}.ds-title{font-size:21px;line-height:28px}.ds-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.ds-card{padding:16px 15px;border-radius:16px}.ds-subject{padding:17px 17px 15px;border-radius:18px}.ds-subject-name{font-size:17px}.ds-module{padding:15px;border-radius:16px}.ds-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.ds-stat:nth-child(2n){border-right:none}.ds-word-main{width:118px}.ds-hero-mark{font-size:104px;right:10px}.ds-word-list{max-height:56vh}}",
    ].join('')

    function useStyleOnce() {
      useEffect(() => {
        if (typeof document === 'undefined') return
        let el = document.getElementById(CSS_TAG)
        if (!el) {
          el = document.createElement('style')
          el.id = CSS_TAG
          document.head.appendChild(el)
        }
        // 热更新时旧样式标签可能已经存在，必须覆盖为最新 CSS，
        // 否则新增的排版规则（如行列式 / 矩阵）不会生效。
        if (el.textContent !== CSS) el.textContent = CSS
      }, [])
    }

    const CLIENT_TIMEOUT_MS = 20_000

    function timeoutSignal(ms = CLIENT_TIMEOUT_MS) {
      return typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
        ? AbortSignal.timeout(ms)
        : undefined
    }

    function apiFetch(url, options) {
      const opts = options || {}
      return fetch(url, { ...opts, signal: opts.signal || timeoutSignal() })
    }

    async function jsonFetch(url, options) {
      const { headers, ...rest } = options || {}
      const res = await apiFetch(url, {
        ...rest,
        headers: { accept: 'application/json', 'x-dsh-study-client': '1', ...(headers || {}) },
      })
      let data = {}
      try { data = await res.json() } catch {}
      if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`)
      return data
    }

    async function copyText(text) {
      const value = String(text ?? '')
      if (!value) return false
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(value)
          return true
        }
      } catch {}
      try {
        if (typeof document === 'undefined') return false
        const ta = document.createElement('textarea')
        ta.value = value
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        const ok = document.execCommand('copy')
        document.body.removeChild(ta)
        return !!ok
      } catch {
        return false
      }
    }

    function CopyButton({ text, label = '复制' }) {
      const [done, setDone] = useState(false)
      useEffect(() => {
        if (!done) return undefined
        const timer = setTimeout(() => setDone(false), 1500)
        return () => clearTimeout(timer)
      }, [done])
      return h('button', {
        type: 'button',
        className: 'ds-btn3',
        onClick: async () => { if (await copyText(text)) setDone(true) },
      }, done ? '已复制' : label)
    }

    const fmtTime = (value) => {
      const s = String(value || '')
      return s ? s.slice(0, 16).replace('T', ' ') : ''
    }

    const statusLabel = (status) => (
      status === 'learning' ? '学习中'
        : status === 'mastered' ? '已掌握'
        : '未学'
    )

    /* ── 发音播放：优先用词库音频，失败时回退浏览器语音合成 ───────────── */

    let activeAudio = null

    function stopPlayback() {
      if (activeAudio) {
        try { activeAudio.pause(); activeAudio.currentTime = 0 } catch {}
        activeAudio = null
      }
      try {
        if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel()
      } catch {}
    }

    function speakFallback(word, accent, done) {
      try {
        if (typeof window === 'undefined'
          || !window.speechSynthesis
          || typeof window.SpeechSynthesisUtterance !== 'function') return false
        window.speechSynthesis.cancel()
        const utter = new window.SpeechSynthesisUtterance(String(word))
        utter.lang = accent === 'uk' ? 'en-GB' : 'en-US'
        utter.rate = 0.85
        utter.onend = done
        utter.onerror = done
        window.speechSynthesis.speak(utter)
        return true
      } catch {
        return false
      }
    }

    /* ── 竞赛模块（由 dsh-question 合并）：刷题 / 学习笔记 / 自刷笔记 ──────── */
const QAPI = "/dsh-question/api";
    const JOB_KEY = "dsh-question:panel:job";
    const LANGUAGE_OPTIONS = ["C++17", "C++20", "C++23", "Python 3", "Java"];
    const ACTIVE_STATUSES = ["queued", "running", "pending"];
    const QCSS_TAG = "dsh-question/section.css";
    const QCSS = [
      ".dq{width:100%;max-width:880px;margin:0 auto;color:var(--dsw-alias-label-primary);display:flex;flex-direction:column;gap:8px;padding-bottom:8px}",
      ".dq *{box-sizing:border-box}",
      ".dq-hero{display:flex;flex-direction:column;gap:6px;padding:4px 2px 2px}",
      ".dq-hero-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}",
      ".dq-title{margin:0;font-size:20px;font-weight:700;line-height:28px;letter-spacing:.2px}",
      ".dq-intro{color:var(--dsw-alias-label-tertiary);margin:0;font-size:13px;line-height:21px;max-width:780px}",
      ".dq-group{margin-top:20px;display:flex;align-items:center;gap:8px;padding-left:10px;font-size:15px;font-weight:700;line-height:22px;border-left:3px solid var(--dsw-alias-brand-primary)}",
      ".dq-card{background:rgba(127,127,127,.06);border:1px solid var(--dsw-alias-border-l2);border-radius:12px;padding:16px 18px;display:flex;flex-direction:column;gap:10px;box-shadow:0 1px 2px rgba(0,0,0,.03)}",
      ".dq-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}",
      ".dq-spacer{flex:1}",
      ".dq-label{font-size:13px;font-weight:600}",
      ".dq-hint{color:var(--dsw-alias-label-tertiary);font-size:11.5px;line-height:17px}",
      ".dq-input{background:transparent;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;color:var(--dsw-alias-label-primary);font-size:13px;height:34px;padding:0 11px;min-width:220px;outline:none;box-sizing:border-box;transition:border-color .15s ease,box-shadow .15s ease}",
      ".dq-input:hover{border-color:rgba(127,127,127,.42)}",
      ".dq-input:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 3px rgba(90,140,255,.15);box-shadow:0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent)}",
      ".dq-input.dq-wide{flex:1;min-width:320px}",
      ".dq-textarea{width:100%;min-height:150px;resize:vertical;background:rgba(127,127,127,.08);border:1px solid var(--dsw-alias-border-l2);border-radius:10px;color:var(--dsw-alias-label-primary);padding:10px 12px;font-size:13px;line-height:1.65;font-family:inherit;box-sizing:border-box;outline:none;transition:border-color .15s ease,box-shadow .15s ease}",
      ".dq-textarea:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 3px rgba(90,140,255,.15);box-shadow:0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent)}",
      ".dq-btn{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-foreground,#fff);border:none;border-radius:8px;font-size:13px;font-weight:500;height:34px;padding:0 16px;cursor:pointer;white-space:nowrap;transition:filter .15s ease,transform .06s ease,opacity .15s ease}",
      ".dq-btn:hover:not(:disabled){filter:brightness(1.07)}",
      ".dq-btn:active:not(:disabled){transform:translateY(1px)}",
      ".dq-btn:disabled{opacity:.5;cursor:default}",
      ".dq-btn2{background:transparent;border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary)}",
      ".dq-btn2:hover:not(:disabled){background:rgba(127,127,127,.08);filter:none}",
      ".dq-btn3{background:transparent;border:none;border-radius:6px;color:var(--dsw-alias-label-secondary);font-size:12px;height:26px;padding:0 8px;cursor:pointer;transition:background .15s ease,color .15s ease}",
      ".dq-btn3:hover:not(:disabled){background:rgba(127,127,127,.1);color:var(--dsw-alias-label-primary)}",
      ".dq-btn3:disabled{opacity:.5;cursor:default}",
      ".dq-btn:focus-visible,.dq-btn2:focus-visible,.dq-btn3:focus-visible,.dq-chip:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}",
      ".dq-chips{display:flex;flex-wrap:wrap;gap:8px}",
      ".dq-chip{background:rgba(127,127,127,.1);border:1px solid transparent;border-radius:999px;color:var(--dsw-alias-label-primary);font-size:12.5px;line-height:18px;padding:5px 14px;cursor:pointer;transition:background .15s,border-color .15s,transform .06s}",
      ".dq-chip:hover{border-color:var(--dsw-alias-border-l2);background:rgba(127,127,127,.14)}",
      ".dq-chip:active{transform:translateY(1px)}",
      ".dq-chip.dq-on{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-foreground,#fff);font-weight:600;box-shadow:0 2px 6px rgba(0,0,0,.12)}",
      ".dq-chip.dq-on:hover{background:var(--dsw-alias-brand-primary);border-color:transparent}",
      ".dq-badge{display:inline-block;font-size:11px;line-height:16px;padding:1px 8px;border-radius:999px;background:rgba(127,127,127,.14);color:var(--dsw-alias-label-secondary);white-space:nowrap}",
      ".dq-status{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;line-height:18px;padding:2px 9px;border-radius:999px;background:rgba(127,127,127,.12);color:var(--dsw-alias-label-secondary);white-space:nowrap}",
      ".dq-status::before{content:'';width:6px;height:6px;border-radius:50%;background:currentColor;opacity:.85;flex-shrink:0}",
      ".dq-status.is-running{color:var(--dsw-alias-brand-primary)}",
      ".dq-status.is-running::before{animation:dqPulse 1.4s ease-in-out infinite}",
      ".dq-status.is-done{color:var(--dsw-alias-state-success-primary)}",
      ".dq-status.is-failed{color:var(--dsw-alias-state-error-primary)}",
      ".dq-status.is-cancelled{color:var(--dsw-alias-label-tertiary)}",
      ".dq-status.is-queued{color:var(--dsw-alias-state-warn-primary)}",
      "@keyframes dqPulse{0%,100%{opacity:1}50%{opacity:.25}}",
      ".dq-err{color:var(--dsw-alias-state-error-primary);font-size:12.5px;line-height:19px;white-space:pre-line;padding:9px 12px;border-radius:8px;background:rgba(220,80,80,.08);border-left:3px solid var(--dsw-alias-state-error-primary)}",
      ".dq-msg{color:var(--dsw-alias-label-secondary);font-size:12.5px;line-height:19px;white-space:pre-line;padding:9px 12px;border-radius:8px;background:rgba(127,127,127,.07);border-left:3px solid var(--dsw-alias-border-l2)}",
      ".dq-sub{margin-top:14px;font-size:14px;font-weight:600;line-height:20px}",
      ".dq-entries{display:flex;flex-direction:column;gap:6px;margin-top:8px}",
      ".dq-rows{display:flex;flex-direction:column;gap:4px}",
      ".dq-entry{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:transparent;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;padding:8px 12px;cursor:pointer;color:var(--dsw-alias-label-primary)}",
      ".dq-entry:hover{background:rgba(127,127,127,.08)}",
      ".dq-entry-title{flex:1;font-size:13px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".dq-entry-meta{color:var(--dsw-alias-label-tertiary);font-size:11.5px;white-space:nowrap}",
      ".dq-entry-row{display:flex;align-items:center;gap:10px;padding:5px 8px;border-radius:8px}",
      ".dq-entry-row:hover{background:rgba(127,127,127,.07)}",
      ".dq-num{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;background:rgba(127,127,127,.14);color:var(--dsw-alias-label-secondary);font-size:11px;line-height:1;flex-shrink:0}",
      ".dq-job-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}",
      ".dq-job-name{font-size:14px;font-weight:600;line-height:20px;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".dq-progress{height:6px;border-radius:999px;background:rgba(127,127,127,.16);overflow:hidden;flex-shrink:0}",
      ".dq-progress-fill{height:100%;border-radius:999px;background:var(--dsw-alias-brand-primary);transition:width .35s ease}",
      ".dq-progress-fill.is-done{background:var(--dsw-alias-state-success-primary)}",
      ".dq-progress-fill.is-failed{background:var(--dsw-alias-state-error-primary)}",
      ".dq-progress-fill.is-cancelled{background:var(--dsw-alias-label-tertiary)}",
      ".dq-progress-fill.is-running{background-color:var(--dsw-alias-brand-primary);background-image:linear-gradient(90deg,transparent,rgba(255,255,255,.38),transparent);background-size:200% 100%;animation:dqShimmer 1.5s linear infinite}",
      "@keyframes dqShimmer{from{background-position:200% 0}to{background-position:-200% 0}}",
      ".dq-progress-meta{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:11.5px;color:var(--dsw-alias-label-tertiary);line-height:17px}",
      ".dq-recent{margin-top:10px}",
      ".dq-recent>summary{list-style:none;display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary);padding:2px 0;user-select:none}",
      ".dq-recent>summary::-webkit-details-marker{display:none}",
      ".dq-recent>summary:hover{color:var(--dsw-alias-brand-primary)}",
      ".dq-recent>summary::after{content:'▾';margin-left:auto;color:var(--dsw-alias-label-tertiary);font-size:11px;transition:transform .15s ease}",
      ".dq-recent[open]>summary::after{transform:rotate(180deg)}",
      ".dq-recent-row{display:flex;align-items:center;gap:9px;padding:7px 9px;border-radius:8px;border:1px solid transparent}",
      ".dq-recent-row:hover{background:rgba(127,127,127,.07);border-color:var(--dsw-alias-border-l2)}",
      ".dq-recent-title{font-size:13px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".dq-recent-meta{font-size:11.5px;color:var(--dsw-alias-label-tertiary);white-space:nowrap}",
      ".dq-code{white-space:pre;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12.5px;line-height:1.55;background:rgba(127,127,127,.08);border:1px solid var(--dsw-alias-border-l2);border-radius:10px;padding:12px 14px;overflow:auto;max-height:520px;margin:10px 0 0;color:var(--dsw-alias-label-primary)}",
      ".dq-view-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}",
      ".dq-view-head .dq-entry-title{font-weight:600;font-size:14px}",
      ".dq-empty{color:var(--dsw-alias-label-tertiary);font-size:12.5px;line-height:19px}",
      ".dq-empty-state{padding:28px 24px;border:1px dashed var(--dsw-alias-border-l2);border-radius:12px;color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:20px;max-width:560px;text-align:center}",
      ".dq-advanced{margin-top:18px}",
      ".dq-advanced>summary{cursor:pointer;font-size:12.5px;color:var(--dsw-alias-label-tertiary);padding:4px 2px;user-select:none}",
      ".dq-advanced>summary:hover{color:var(--dsw-alias-label-primary)}",
      ".dshq-tab{transition:background .15s ease,color .15s ease,border-color .15s ease}",
      ".dshq-tab:hover{background:rgba(127,127,127,.09)}",
      ".dshq-nb-head{padding-bottom:2px}",
      ".dshq-nb-search{transition:border-color .15s ease,box-shadow .15s ease}",
      ".dshq-nb-search:focus{border-color:var(--dsw-alias-brand-primary)!important;box-shadow:0 0 0 3px rgba(90,140,255,.15)}",
      "@media (max-width:720px){.dshq-nb-meta{width:100%;order:5}.dshq-nb-title{font-size:16px!important}.dshq-nb-search{flex:1;min-width:120px;width:auto!important}.dshq-nb-select{max-width:165px!important}}",
      "@media (max-width:640px){.dq-card{padding:13px 14px}.dq-title{font-size:18px}.dq-input{min-width:0}.dq-input.dq-wide{min-width:0;flex-basis:100%}.dq-recent-meta{display:none}.dq-entry-row{gap:8px}.dq-progress-meta{font-size:11px}}",
      "@media (prefers-reduced-motion:reduce){.dq *,.dshq-nb *{transition:none!important;animation:none!important}}",
      /* ── V4：竞赛面板视觉升级 ───────────────────────────────────── */
      ".dq{max-width:none;--dq-accent:var(--dsw-alias-brand-primary,#5b8cff);--dq-accent-soft:var(--dsw-alias-brand-primary-soft,rgba(91,140,255,.12));--dq-surface:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.06));--dq-surface-2:var(--dsw-alias-bg-layer-3,rgba(127,127,127,.1));--dq-line:var(--dsw-alias-border-l2,rgba(127,127,127,.2));--dq-line-strong:var(--dsw-alias-border-l3,rgba(127,127,127,.34));--dq-text:var(--dsw-alias-label-primary,#1f2329);--dq-text-2:var(--dsw-alias-label-secondary,#4e5969);--dq-text-3:var(--dsw-alias-label-tertiary,#86909c);--dq-elev:0 1px 2px rgba(15,23,42,.04),0 12px 32px -26px rgba(15,23,42,.45);--dq-accent-grad:linear-gradient(135deg,color-mix(in srgb,var(--dq-accent) 74%,#000),color-mix(in srgb,var(--dq-accent) 60%,#000) 62%,color-mix(in srgb,var(--dq-accent) 48%,#000))}",
      ".dq-hero{position:relative;overflow:hidden;padding:20px 22px 18px;border:1px solid color-mix(in srgb,var(--dq-accent) 20%,var(--dq-line));border-radius:20px;background:radial-gradient(560px 210px at 100% -40%,color-mix(in srgb,var(--dq-accent) 20%,transparent),transparent 68%),radial-gradient(420px 200px at -8% 130%,color-mix(in srgb,var(--dq-accent) 9%,transparent),transparent 70%),linear-gradient(160deg,var(--dq-surface-2),var(--dq-surface));box-shadow:inset 0 1px 0 rgba(255,255,255,.06),var(--dq-elev)}",
      ".dq-hero::after{content:'';position:absolute;right:-70px;top:-96px;width:250px;height:250px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--dq-accent) 24%,transparent),transparent 68%);pointer-events:none}",
      ".dq-hero-head,.dq-title,.dq-intro{position:relative;z-index:1}",
      ".dq-title{font-size:23px;line-height:31px;font-weight:800;letter-spacing:-.015em}",
      ".dq-intro{color:var(--dq-text-2);font-size:12.5px;line-height:20px;opacity:.92}",
      ".dq-card{border-radius:17px;padding:18px 20px;border:1px solid color-mix(in srgb,var(--dq-line) 82%,transparent);background:linear-gradient(180deg,rgba(255,255,255,.055),rgba(255,255,255,.01)),color-mix(in srgb,var(--dq-surface) 92%,transparent);box-shadow:inset 0 1px 0 rgba(255,255,255,.06),var(--dq-elev)}",
      ".dq-group{margin-top:22px;padding-left:0;border-left:none;display:flex;align-items:center;gap:10px;font-size:14px;letter-spacing:.01em}",
      ".dq-group::before{content:'';width:4px;height:18px;border-radius:3px;background:var(--dq-accent-grad);box-shadow:0 0 12px -2px var(--dq-accent);flex-shrink:0}",
      ".dq-label{color:var(--dq-text);font-weight:600;letter-spacing:.01em}",
      ".dq-hint{color:var(--dq-text-3)}",
      ".dq-input{border-radius:11px;height:36px;background:color-mix(in srgb,var(--dq-surface-2) 84%,transparent);border-color:var(--dq-line);box-shadow:inset 0 1px 2px rgba(15,23,42,.05)}",
      ".dq-input:hover{border-color:var(--dq-line-strong)}",
      ".dq-input:focus{border-color:var(--dq-accent);background:var(--dq-surface);box-shadow:0 0 0 3px var(--dq-accent-soft),inset 0 1px 2px rgba(15,23,42,.04)}",
      ".dq-textarea{border-radius:12px;background:color-mix(in srgb,var(--dq-surface-2) 84%,transparent);box-shadow:inset 0 1px 2px rgba(15,23,42,.05)}",
      ".dq-textarea:focus{border-color:var(--dq-accent);background:var(--dq-surface);box-shadow:0 0 0 3px var(--dq-accent-soft)}",
      ".dq-btn{background:var(--dq-accent-grad);border:1px solid color-mix(in srgb,var(--dq-accent) 55%,transparent);border-radius:11px;height:36px;font-weight:600;color:var(--dsw-alias-label-primary-foreground,#fff);box-shadow:0 12px 26px -16px color-mix(in srgb,var(--dq-accent) 80%,transparent),inset 0 1px 0 rgba(255,255,255,.24)}",
      ".dq-btn:hover:not(:disabled){filter:brightness(1.06) saturate(1.04);transform:translateY(-1px);box-shadow:0 18px 32px -18px color-mix(in srgb,var(--dq-accent) 82%,transparent),inset 0 1px 0 rgba(255,255,255,.28)}",
      ".dq-btn2{background:color-mix(in srgb,var(--dq-surface-2) 88%,transparent);border-color:var(--dq-line);color:var(--dq-text);box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}",
      ".dq-btn2:hover:not(:disabled){background:var(--dq-surface);border-color:color-mix(in srgb,var(--dq-accent) 38%,var(--dq-line-strong));transform:translateY(-1px);filter:none}",
      ".dq-btn3{border-radius:8px}",
      ".dq-chip{border-radius:999px;background:color-mix(in srgb,var(--dq-surface-2) 82%,transparent);border:1px solid var(--dq-line);color:var(--dq-text-2);font-weight:500}",
      ".dq-chip:hover{background:var(--dq-surface);border-color:var(--dq-line-strong);color:var(--dq-text)}",
      ".dq-chip.dq-on{background:var(--dq-accent-grad);border-color:transparent;color:var(--dsw-alias-label-primary-foreground,#fff);box-shadow:0 8px 18px -12px color-mix(in srgb,var(--dq-accent) 85%,transparent)}",
      ".dq-chip.dq-on:hover{background:var(--dq-accent-grad);border-color:transparent;color:var(--dsw-alias-label-primary-foreground,#fff)}",
      ".dq-badge{background:color-mix(in srgb,var(--dq-surface-2) 82%,transparent);border:1px solid var(--dq-line);font-weight:600}",
      ".dq-entry{border-radius:11px;border-color:var(--dq-line);transition:background .18s ease,border-color .18s ease,transform .18s ease}",
      ".dq-entry:hover{background:color-mix(in srgb,var(--dq-surface-2) 72%,transparent);border-color:color-mix(in srgb,var(--dq-accent) 30%,var(--dq-line));transform:translateX(1px)}",
      ".dq-entry-row{border-radius:9px}",
      ".dq-num{background:color-mix(in srgb,var(--dq-accent) 12%,transparent);border:1px solid color-mix(in srgb,var(--dq-accent) 22%,transparent);color:var(--dq-accent);font-weight:700}",
      ".dq-job-name{font-weight:700;letter-spacing:-.006em}",
      ".dq-progress{height:7px;background:color-mix(in srgb,var(--dq-text) 10%,transparent);box-shadow:inset 0 1px 2px rgba(15,23,42,.08)}",
      ".dq-progress-fill{background:linear-gradient(90deg,color-mix(in srgb,#fff 14%,var(--dq-accent)),var(--dq-accent));box-shadow:0 0 10px -2px color-mix(in srgb,var(--dq-accent) 65%,transparent)}",
      ".dq-progress-fill.is-done{background:linear-gradient(90deg,color-mix(in srgb,#fff 18%,var(--dsw-alias-state-success-primary,#2ea121)),var(--dsw-alias-state-success-primary,#2ea121));box-shadow:0 0 10px -2px rgba(46,161,33,.5)}",
      ".dq-progress-fill.is-failed{background:linear-gradient(90deg,color-mix(in srgb,#fff 18%,var(--dsw-alias-state-error-primary,#dc5050)),var(--dsw-alias-state-error-primary,#dc5050))}",
      ".dq-status{border:1px solid color-mix(in srgb,var(--dq-line) 85%,transparent);background:color-mix(in srgb,var(--dq-surface-2) 82%,transparent)}",
      ".dq-code{border-radius:12px;background:color-mix(in srgb,var(--dq-surface-2) 82%,transparent);box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}",
      ".dq-empty-state{border-radius:15px;background:linear-gradient(135deg,var(--dq-accent-soft),transparent 72%);border-color:color-mix(in srgb,var(--dq-accent) 26%,var(--dq-line))}",
      ".dq-recent-row{border-radius:9px}",
      ".dshq-tab{border-radius:9px!important}",
      "@media (max-width:640px){.dq-hero{padding:17px 16px 15px;border-radius:17px}.dq-title{font-size:20px;line-height:27px}.dq-card{padding:15px 15px;border-radius:15px}}",
    ].join("");

    function useQuestionStyleOnce() {
      useEffect(() => {
        if (typeof document === "undefined") return;
        if (!document.getElementById(QCSS_TAG)) {
          const el = document.createElement("style");
          el.id = QCSS_TAG;
          el.textContent = QCSS;
          document.head.appendChild(el);
        }
      }, []);
    }

    async function copyQuestionText(text) {
      const value = String(text ?? "");
      if (!value) return false;
      try {
        if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(value);
          return true;
        }
      } catch {}
      // 非 https / 无剪贴板权限时退回到临时 textarea
      try {
        if (typeof document === "undefined") return false;
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        return !!ok;
      } catch {
        return false;
      }
    }

    function QuestionCopyButton({ text, label = "复制代码" }) {
      const [done, setDone] = useState(false);
      useEffect(() => {
        if (!done) return undefined;
        const timer = setTimeout(() => setDone(false), 1500);
        return () => clearTimeout(timer);
      }, [done]);
      return h("button", {
        type: "button",
        className: "dq-btn3",
        onClick: async () => { if (await copyQuestionText(text)) setDone(true); },
      }, done ? "已复制" : label);
    }

    const splitTiers = (text) => String(text || "")
      .split(/[,，、;；]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const jobStatusLabel = (status) => (
      status === "done" ? "已完成"
        : status === "failed" ? "失败"
        : status === "cancelled" ? "已取消"
        : status === "running" ? "刷题中" : "排队中"
    );
    const jobStatusClass = (status) => (
      status === "done" ? "is-done"
        : status === "failed" ? "is-failed"
        : status === "cancelled" ? "is-cancelled"
        : status === "running" ? "is-running" : "is-queued"
    );
    const jobDoneOf = (job) => Math.max(
      Number(job?.done) || 0,
      Array.isArray(job?.entries) ? job.entries.length : 0
    );
    const jobTotalOf = (job, fallback = 1) => Math.max(1, Number(job?.count) || fallback);
    const fmtJobTime = (value) => {
      const s = String(value || "");
      return s ? s.slice(5, 16).replace("T", " ") : "";
    };

    function QuestionSection() {
      useQuestionStyleOnce();

      const [cfg, setCfg] = useState(null);
      const [url, setUrl] = useState("");
      const [custom, setCustom] = useState("");
      const [site, setSite] = useState(null);
      const [diff, setDiff] = useState("");
      const [count, setCount] = useState(3);
      const [req, setReq] = useState("");
      const [job, setJob] = useState(null);
      const [recent, setRecent] = useState([]);
      const [view, setView] = useState(null);
      const [busy, setBusy] = useState("");
      const [err, setErr] = useState("");
      const [msg, setMsg] = useState("");

      // 首次加载：读配置，恢复上次的网站与难度
      useEffect(() => {
        let alive = true;
        (async () => {
          try {
            const r = await apiFetch(`${QAPI}/settings`, { headers: { accept: "application/json" } });
            const j = await r.json();
            if (!alive) return;
            if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
            setCfg(j.config);
            const last = j.config?.lastSite;
            if (last?.url) {
              setUrl(last.url);
              const tiers = (last.tiers || []).map((t) => ({ label: String(t), hint: "上次识别结果" }));
              if (tiers.length) {
                setSite({ url: last.url, name: last.name || last.url, tiers, source: "saved" });
                setDiff("");   // 默认不限难度，想按难度刷再点按钮
              }
            }
          } catch (e) {
            if (alive) setErr(`读取配置失败：${e.message}`);
          }
        })();
        return () => { alive = false; };
      }, []);

      // 页面刷新后恢复上一次任务（任务在宿主里继续跑，前端只是重新接上状态）
      useEffect(() => {
        let alive = true;
        (async () => {
          let id = "";
          try { id = localStorage.getItem(JOB_KEY) || ""; } catch {}
          if (!id) return;
          try {
            const r = await apiFetch(`${QAPI}/job?id=${encodeURIComponent(id)}`, { headers: { accept: "application/json" } });
            const j = await r.json();
            if (!alive) return;
            if (r.ok && j.ok && j.job) {
              setJob(j.job);
              if (typeof j.job.requirement === "string") setReq(j.job.requirement);
              if (typeof j.job.difficulty === "string") setDiff(j.job.difficulty);
            } else if (r.status === 404) {
              try { localStorage.removeItem(JOB_KEY); } catch {}
            }
          } catch {}
        })();
        return () => { alive = false; };
      }, []);

      // 记住当前任务 id，刷新后能接回来（不清空，避免挂载时和恢复逻辑抢执行顺序）
      useEffect(() => {
        if (!job?.id) return;
        try { localStorage.setItem(JOB_KEY, job.id); } catch {}
      }, [job?.id]);

      // 最近任务：挂载时读一次，任务结束后再刷新
      const loadRecent = useCallback(async () => {
        try {
          const r = await apiFetch(`${QAPI}/jobs?limit=8`, { headers: { accept: "application/json" } });
          const j = await r.json();
          if (r.ok && j.ok && Array.isArray(j.jobs)) setRecent(j.jobs);
        } catch {}
      }, []);

      useEffect(() => { loadRecent(); }, [loadRecent]);
      useEffect(() => {
        if (job?.status && !ACTIVE_STATUSES.includes(job.status)) loadRecent();
      }, [job?.status, loadRecent]);

      const active = Boolean(job && ACTIVE_STATUSES.includes(job.status));
      const jobTotal = jobTotalOf(job, Number(count) || 1);
      const jobDone = jobDoneOf(job);
      const jobPercent = Math.max(0, Math.min(100, Math.round((jobDone / jobTotal) * 100)));
      const canResume = Boolean(job && !ACTIVE_STATUSES.includes(job.status) && jobDone < jobTotal);

      const runDetect = async () => {
        const target = url.trim();
        if (!target) { setErr("请先输入刷题网站地址"); return; }
        setBusy("detect");
        setErr("");
        setMsg("");
        setView(null);
        try {
          const customTiers = splitTiers(custom);
          const r = await apiFetch(`${QAPI}/detect`, {
            method: "POST",
            headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
            body: JSON.stringify({ url: target, customTiers: customTiers.length ? customTiers : undefined }),
          });
          const j = await r.json();
          if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
          setSite(j.site);
          // 之前选的难度在新站里还有效就保留，否则回到「不限难度」
          const nextDiff = (j.site.tiers || []).some((t) => t.label === diff) ? diff : "";
          setDiff(nextDiff);
          setMsg(j.warning || `已识别 ${j.site.name} 的难度划分：${(j.site.tiers || []).map((t) => t.label).join(" / ")}`);
        } catch (e) {
          setErr(`识别失败：${e.message}`);
        } finally {
          setBusy("");
        }
      };

      const startSolve = async () => {
        if (active) { setErr("已有刷题任务在进行中，请等待完成或先取消"); return; }
        const requirement = req.trim();
        if (!site?.url && !requirement) { setErr("请先识别刷题网站，或在需求框里写下你的要求"); return; }
        if (!diff && !requirement) { setErr("请选择一个难度，或在需求框里写清楚要求"); return; }
        const n = Math.trunc(Number(count) || 0);
        if (n < 1 || n > 20) { setErr("刷题数量请填 1–20"); return; }
        if (n > 10) {
          let ok = true;
          try {
            if (typeof window !== "undefined" && typeof window.confirm === "function") {
              ok = window.confirm(`将连续刷 ${n} 道题，耗时和 token 消耗都比较大，确定继续？`);
            }
          } catch { ok = true; }
          if (!ok) return;
        }
        setBusy("solve");
        setErr("");
        setMsg("");
        setView(null);
        try {
          const r = await apiFetch(`${QAPI}/solve`, {
            method: "POST",
            headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
            body: JSON.stringify({
              url: site?.url || "",
              siteName: site?.name || undefined,
              tiers: site ? (site.tiers || []).map((t) => t.label) : undefined,
              difficulty: diff,
              requirement: requirement || undefined,
              count: n,
            }),
          });
          const j = await r.json();
          if (!r.ok || !j.ok) {
            if (r.status === 409 && j.job) setJob(j.job);
            throw new Error(j.error || `HTTP ${r.status}`);
          }
          setJob(j.job || { id: j.jobId, status: "queued", count: n, done: 0, requirement, difficulty: diff });
          setMsg(j.message || "已开始，AI 正在逐题解题…");
        } catch (e) {
          setErr(`开始刷题失败：${e.message}`);
        } finally {
          setBusy("");
        }
      };

      const cancelJob = async () => {
        if (!job?.id || !active || busy) return;
        setBusy("cancel");
        setErr("");
        try {
          const r = await apiFetch(`${QAPI}/job/cancel`, {
            method: "POST",
            headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
            body: JSON.stringify({ id: job.id }),
          });
          const j = await r.json();
          if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
          if (j.job) setJob(j.job);
          setMsg("任务已取消");
        } catch (e) {
          setErr(`取消失败：${e.message}`);
        } finally {
          setBusy("");
        }
      };

      // 失败 / 取消后，保留已记录的题从断点继续
      const resumeJobById = async (id) => {
        if (!id || active || busy) return;
        setBusy("resume");
        setErr("");
        setMsg("");
        try {
          const r = await apiFetch(`${QAPI}/job/resume`, {
            method: "POST",
            headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
            body: JSON.stringify({ id }),
          });
          const j = await r.json();
          if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
          if (j.job) setJob(j.job);
          setMsg(j.message || "已继续刷题");
        } catch (e) {
          setErr(`续跑失败：${e.message}`);
        } finally {
          setBusy("");
        }
      };
      const resumeJob = () => resumeJobById(job?.id);

      // 从最近任务列表切到某一条历史记录（只切换展示，不会重跑）
      const openJobById = (item) => {
        if (!item?.id) return;
        setView(null);
        setErr("");
        setMsg("");
        setJob(item);
      };

      // 轮询任务状态；每完成一题就刷新笔记本
      useEffect(() => {
        if (!job?.id || !ACTIVE_STATUSES.includes(job.status)) return;
        let alive = true;
        const started = Date.now();
        const timer = setInterval(async () => {
          // 任务可能很久，给到 6 小时；超时只是停止轮询，任务仍在后台跑
          if (Date.now() - started > 6 * 60 * 60 * 1000) { clearInterval(timer); return; }
          try {
            const r = await apiFetch(`${QAPI}/job?id=${encodeURIComponent(job.id)}`, { headers: { accept: "application/json" } });
            const j = await r.json();
            if (!alive) return;
            if (r.status === 404) {
              clearInterval(timer);
              setErr("任务状态已失效（可能已被清理），请重新开始");
              return;
            }
            if (j.ok && j.job) {
              const next = j.job;
              const done = Number(next.done) || 0;
              const total = Math.max(1, Number(next.count) || 1);
              setJob(next);
              if (next.status === "done") {
                clearInterval(timer);
                setMsg(`✓ 已完成 ${total} 道题，全部写进笔记本`);
              } else if (next.status === "failed") {
                clearInterval(timer);
                setErr("AI 解题失败：" + (next.error || "未知原因"));
              } else if (next.status === "cancelled") {
                clearInterval(timer);
                setMsg("任务已取消");
              } else if (done > 0) {
                setMsg(`正在刷题：已完成 ${done} / ${total}`);
              } else if (next.error) {
                setMsg(next.error);
              }
            }
          } catch {}
        }, 2500);
        return () => { alive = false; clearInterval(timer); };
      }, [job?.id, job?.status]);

      const openEntry = async (rel) => {
        try {
          const r = await apiFetch(`${QAPI}/entry?path=${encodeURIComponent(rel)}`, { headers: { accept: "application/json" } });
          const j = await r.json();
          if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
          setView(j);
        } catch (e) {
          setErr(`打开文件失败：${e.message}`);
        }
      };

      const saveAdvanced = async () => {
        if (!cfg) return;
        setBusy("save");
        setErr("");
        setMsg("");
        try {
          const r = await apiFetch(`${QAPI}/settings`, {
            method: "POST",
            headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
            body: JSON.stringify({ config: cfg }),
          });
          const j = await r.json();
          if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
          setCfg(j.config);
          setMsg("✓ 设置已保存");
        } catch (e) {
          setErr(`保存失败：${e.message}`);
        } finally {
          setBusy("");
        }
      };

      const resetConfig = async () => {
        if (!cfg || busy) return;
        let ok = true;
        try {
          if (typeof window !== "undefined" && typeof window.confirm === "function") {
            ok = window.confirm("恢复默认设置？笔记本目录、语言、模型和超时都会重置。");
          }
        } catch { ok = true; }
        if (!ok) return;
        setBusy("reset");
        setErr("");
        setMsg("");
        try {
          const r = await apiFetch(`${QAPI}/settings`, {
            method: "POST",
            headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
            body: JSON.stringify({ reset: true }),
          });
          const j = await r.json();
          if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
          setCfg(j.config);
          setMsg("✓ 已恢复默认设置");
        } catch (e) {
          setErr(`恢复默认失败：${e.message}`);
        } finally {
          setBusy("");
        }
      };

      const tiers = site?.tiers || [];

      return h("div", { className: "dq" },
        h("div", { className: "dq-hero" },
          h("div", { className: "dq-hero-head" },
            h("h2", { className: "dq-title" }, "刷题"),
            active ? h("span", { className: "dq-status is-running" }, "任务进行中") : null),
          h("p", { className: "dq-intro" },
            "输入刷题网站 → 识别该站自己的难度划分 → 点难度按钮、或直接写下你的刷题需求（知识点 / 题型 / 难度范围都行）→ 她自己到网站题库里按难度或需求挑题来刷，代码里写满中文思考注释 → 按「网站 · 难度」自动存进学习笔记本。")),

        h("div", { className: "dq-group" }, "① 刷题网站"),
        h("div", { className: "dq-card" },
          h("div", { className: "dq-row" },
            h("input", {
              className: "dq-input dq-wide",
              placeholder: "例如 https://leetcode.cn/problems/two-sum/ 或 https://www.luogu.com.cn/",
              value: url,
              onChange: (e) => setUrl(e.target.value),
              onKeyDown: (e) => { if (e.key === "Enter") runDetect(); },
            }),
            h("button", { className: "dq-btn", onClick: runDetect, disabled: !!busy },
              busy === "detect" ? "识别中…" : "识别难度")),
          h("div", { className: "dq-row" },
            h("input", {
              className: "dq-input dq-wide",
              placeholder: "识别不到？自定义难度（逗号分隔，例如 简单,中等,困难）",
              value: custom,
              onChange: (e) => setCustom(e.target.value),
            }),
            h("button", { className: "dq-btn dq-btn2", onClick: runDetect, disabled: !!busy }, "用自定义")),
          site
            ? h("div", { className: "dq-row" },
                h("span", { className: "dq-badge" }, `${site.name}`),
                h("span", { className: "dq-hint" },
                  site.source === "adapter" ? "已内置该站难度划分"
                    : site.source === "page" ? "从网页里识别到难度词"
                    : site.source === "custom" ? "使用自定义难度"
                    : site.source === "saved" ? "上次识别的结果（可点「识别难度」刷新）"
                    : "未识别到，先用通用三档；可自定义"),
                site.pageTitle ? h("span", { className: "dq-hint" }, "页面：" + site.pageTitle) : null)
            : null),

        h("div", { className: "dq-group" }, "② 难度 / 自定义需求"),
        h("div", { className: "dq-card" },
          tiers.length
            ? [
                h("div", { className: "dq-hint", key: "dh" }, `按「${site.name}」的难度划分选一个（可以选「不限难度」，只用需求来刷）：`),
                h("div", { className: "dq-chips", key: "dc" },
                  h("button", {
                    className: "dq-chip" + (!diff ? " dq-on" : ""),
                    title: "不按难度筛选，完全按下面的需求挑题",
                    onClick: () => setDiff(""),
                  }, "不限难度"),
                  tiers.map((t) =>
                    h("button", {
                      key: t.label,
                      className: "dq-chip" + (diff === t.label ? " dq-on" : ""),
                      title: t.hint || "",
                      onClick: () => setDiff(diff === t.label ? "" : t.label),
                    }, t.label))),
              ]
            : h("div", { className: "dq-hint" },
                "还没识别网站的难度划分 —— 不影响，直接在下面的需求框里写要求就行。会用上次的网站；一次都没用过则默认 LeetCode 中国站。"),
          h("div", null,
            h("div", { className: "dq-label", style: { marginBottom: "6px" } }, "我的刷题需求（可选，写了就以需求为准）"),
            h("textarea", {
              className: "dq-textarea",
              style: { minHeight: "90px" },
              placeholder: "例如：\n· 专刷二分查找相关的知识点，简单到中等\n· 只刷动态规划 DP 题，每道都要带状态转移方程讲解\n· 刷链表和栈的题，不要出现_hard_结尾的\n· 按 LeetCode Hot 100 顺序刷前 5 题",
              value: req,
              onChange: (e) => setReq(e.target.value),
            }),
            h("div", { className: "dq-hint", style: { marginTop: "4px" } },
              "知识点、难度范围、题型、出题方式……都可以写；AI 会按需求挑题，需求里写了数量的话以需求为准。")),
          h("div", { className: "dq-row" },
            h("div", { className: "dq-label" }, "刷多少题"),
            h("input", {
              className: "dq-input",
              type: "number",
              min: 1,
              max: 20,
              step: 1,
              style: { width: "110px" },
              value: count,
              onChange: (e) => setCount(e.target.value),
            }),
            h("span", { className: "dq-hint" }, "难度和需求至少给一个：只选难度 = 按难度随机刷；写了需求 = 按需求挑题；超过 10 题会二次确认。")),
          h("div", { className: "dq-row" },
            h("button", { className: "dq-btn", onClick: startSolve, disabled: !!busy || active },
              busy === "solve" ? "交给 AI…" : active ? "任务进行中…" : "开始刷题"),
            active
              ? h("button", { className: "dq-btn dq-btn2", onClick: cancelJob, disabled: !!busy },
                  busy === "cancel" ? "取消中…" : "取消任务")
              : null,
            h("span", { className: "dq-hint" }, "每解完一道就自动按「网站 → 难度」写进笔记本，进度实时显示在下面；同一时间只跑一个任务。"))),

        msg ? h("div", { className: "dq-msg", role: "status", "aria-live": "polite" }, msg) : null,
        err ? h("div", { className: "dq-err", role: "alert" }, err) : null,

        job
          ? h("div", { className: "dq-card", style: { marginTop: "10px" } },
              h("div", { className: "dq-job-head" },
                h("span", { className: "dq-status " + jobStatusClass(job.status) }, jobStatusLabel(job.status)),
                h("span", { className: "dq-job-name" },
                  (job.siteName || job.site || "未指定网站")
                    + " · "
                    + (job.difficulty || (job.requirement ? "按需求" : "不限难度"))),
                h("span", { className: "dq-spacer" }),
                ACTIVE_STATUSES.includes(job.status)
                  ? h("button", { className: "dq-btn3", onClick: cancelJob, disabled: !!busy },
                      busy === "cancel" ? "取消中…" : "取消任务")
                  : null),
              h("div", {
                className: "dq-progress",
                role: "progressbar",
                "aria-label": "刷题进度",
                "aria-valuemin": 0,
                "aria-valuemax": Math.max(jobTotal, jobDone),
                "aria-valuenow": jobDone,
              }, h("div", {
                className: "dq-progress-fill " + jobStatusClass(job.status),
                style: { width: jobPercent + "%" },
              })),
              h("div", { className: "dq-progress-meta" },
                h("span", null, `已完成 ${jobDone} / ${jobTotal} 题`),
                job.status === "running" && Number(job.slot) >= 1 && Number(job.slot) <= jobTotal
                  ? h("span", null,
                      `正在解第 ${Number(job.slot)} 题${Number(job.attempt) > 1 ? ` · 第 ${Number(job.attempt)} 次尝试` : ""}`)
                  : h("span", null,
                      ACTIVE_STATUSES.includes(job.status)
                        ? "每完成一题，笔记本自动更新"
                        : "任务已结束")),
              job.requirement
                ? h("div", { className: "dq-hint", style: { whiteSpace: "pre-line" } }, `需求：${job.requirement}`)
                : null,
              job.error && (job.status === "failed" || ACTIVE_STATUSES.includes(job.status))
                ? h("div", { className: "dq-err" }, job.error)
                : null,
              canResume
                ? h("div", { className: "dq-row" },
                    h("button", { className: "dq-btn", onClick: resumeJob, disabled: !!busy },
                      busy === "resume" ? "继续中…" : `继续剩余 ${jobTotal - jobDone} 题`),
                    h("span", { className: "dq-hint" }, "已记录的题会保留，从下一题接着刷。"))
                : null,
              job.entries?.length
                ? h("div", { className: "dq-rows", style: { marginTop: "2px" } },
                    job.entries.map((e, i) =>
                      h("div", { key: (e.relDir || i), className: "dq-entry-row" },
                        h("span", { className: "dq-num" }, `${i + 1}`),
                        h("span", { className: "dq-entry-title" }, e.title || "（未命名）"),
                        h("button", { className: "dq-btn3", onClick: () => openEntry(e.codeRel || `${e.relDir}/solution.cpp`) }, "看代码"),
                        h("button", { className: "dq-btn3", onClick: () => openEntry(e.noteRel || `${e.relDir}/note.md`) }, "看笔记"))))
                  : null,
              job.entryRel
                ? h("div", { className: "dq-row" },
                    h("button", { className: "dq-btn dq-btn2", onClick: () => openEntry(job.codeRel || `${job.entryRel}/solution.cpp`) }, "打开最后一题的代码"),
                    h("button", { className: "dq-btn dq-btn2", onClick: () => openEntry(job.noteRel || `${job.entryRel}/note.md`) }, "打开最后一题的笔记"))
                : null)
          : null,

        recent.length
          ? h("details", { className: "dq-card dq-recent" },
              h("summary", null, `最近任务（${recent.length}）`),
              h("div", { className: "dq-rows", style: { marginTop: "4px" } },
                recent.map((item) =>
                  h("div", { key: item.id, className: "dq-recent-row" },
                    h("span", { className: "dq-status " + jobStatusClass(item.status) }, jobStatusLabel(item.status)),
                    h("span", { className: "dq-recent-title" },
                      (item.siteName || item.site || "未指定网站")
                        + " · "
                        + (item.difficulty || (item.requirement ? "按需求" : "不限难度"))),
                    job?.id === item.id
                      ? h("span", { className: "dq-badge" }, "当前")
                      : null,
                    h("span", { className: "dq-spacer" }),
                    h("span", { className: "dq-recent-meta" },
                      `${fmtJobTime(item.updatedAt || item.at)} · ${jobDoneOf(item)} / ${jobTotalOf(item)}`),
                    h("button", { className: "dq-btn3", onClick: () => openJobById(item) }, "查看"),
                    !ACTIVE_STATUSES.includes(item.status) && jobDoneOf(item) < jobTotalOf(item)
                      ? h("button", {
                          className: "dq-btn3",
                          onClick: () => resumeJobById(item.id),
                          disabled: !!busy,
                        }, "继续")
                      : null))))
          : null,

        view
          ? h("div", { className: "dq-card" },
              h("div", { className: "dq-view-head" },
                h("span", { className: "dq-entry-title" }, view.rel || "文件"),
                h("span", { className: "dq-badge" }, `${view.size ?? 0} 字节`),
                h("span", { className: "dq-spacer" }),
                h(QuestionCopyButton, { text: view.content || "", label: "复制内容" }),
                h("button", { className: "dq-btn3", onClick: () => setView(null) }, "关闭")),
              h("pre", { className: "dq-code" }, view.content || ""))
          : null,

        h("details", { className: "dq-advanced" },
          h("summary", null, "高级设置（笔记本目录 / 语言 / 模型）"),
          cfg
            ? h("div", { className: "dq-card", style: { marginTop: "10px" } },
                h("div", { className: "dq-row" },
                  h("div", { className: "dq-label" }, "笔记本根目录"),
                  h("input", {
                    className: "dq-input dq-wide",
                    placeholder: "留空 = ~/.dsh/question-notebooks",
                    value: cfg.notebookDir || "",
                    onChange: (e) => setCfg({ ...cfg, notebookDir: e.target.value }),
                  })),
                h("div", { className: "dq-row" },
                  h("div", { className: "dq-label" }, "自刷笔记目录"),
                  h("input", {
                    className: "dq-input dq-wide",
                    placeholder: "留空 = 未配置（本地 C++ 刷题文件夹）",
                    value: cfg.selfNotesDir || "",
                    onChange: (e) => setCfg({ ...cfg, selfNotesDir: e.target.value }),
                  })),
                h("div", { className: "dq-row" },
                  h("div", { className: "dq-label" }, "解题语言"),
                  h("select", {
                    className: "dq-input",
                    value: cfg.language || "C++17",
                    onChange: (e) => setCfg({ ...cfg, language: e.target.value }),
                  }, [...new Set([...(LANGUAGE_OPTIONS), cfg.language || "C++17"])].map((name) =>
                    h("option", { key: name, value: name }, name))),
                  h("div", { className: "dq-label" }, "单题超时（分钟）"),
                  h("input", {
                    className: "dq-input",
                    type: "number",
                    min: 1,
                    max: 120,
                    step: 1,
                    style: { width: "110px" },
                    value: cfg.problemTimeoutMin ?? 15,
                    onChange: (e) => setCfg({ ...cfg, problemTimeoutMin: e.target.value }),
                  })),
                h("div", { className: "dq-row" },
                  h("div", { className: "dq-label" }, "模型 provider"),
                  h("input", {
                    className: "dq-input dq-wide",
                    value: cfg.model?.provider || "",
                    onChange: (e) => setCfg({ ...cfg, model: { ...(cfg.model || {}), provider: e.target.value } }),
                  }),
                  h("div", { className: "dq-label" }, "模型"),
                  h("input", {
                    className: "dq-input",
                    value: cfg.model?.model || "",
                    onChange: (e) => setCfg({ ...cfg, model: { ...(cfg.model || {}), model: e.target.value } }),
                  })),
                h("div", { className: "dq-row" },
                  h("label", { className: "dq-row", style: { cursor: "pointer" } },
                    h("input", {
                      type: "checkbox",
                      checked: cfg.compileCheck !== false,
                      onChange: (e) => setCfg({ ...cfg, compileCheck: e.target.checked }),
                    }),
                    h("span", { className: "dq-label" }, "尽量用本地编译器验证（记录时也会做一次编译检查）")),
                  h("span", { style: { flex: 1 } }),
                  h("button", { className: "dq-btn dq-btn2", onClick: resetConfig, disabled: !!busy },
                    busy === "reset" ? "恢复中…" : "恢复默认"),
                  h("button", { className: "dq-btn", onClick: saveAdvanced, disabled: !!busy }, busy === "save" ? "保存中…" : "保存设置")))
            : h("div", { className: "dq-empty" }, "读取中…")),

        h("div", { className: "dq-hint", style: { marginTop: "12px" } },
          "笔记本位置：", h("code", null, "~/.dsh/question-notebooks/<网站>/<难度>/"),
          "；每个题目一个文件夹（solution.<语言扩展名> / note.md / problem.md），每个网站有一份 00-索引.md。",
          "所有网站的笔记都汇总在侧边栏「学习笔记」页里，可按网站切换并导出 Markdown。"),
      );
    }

    /* ────────────────────────────────────────────────────────────────────
     * 学习笔记：独立页面（默认打开洛谷，可在顶部切换到任意已记录网站）。
     *   上面难度筛选胶囊（带题数）→ 横向可拖动题目胶囊条 → 下面带行号的高亮代码
     * ──────────────────────────────────────────────────────────────────── */
    const NB_SITE = "luogu";
    const NB_SITE_KEY = "dsh-question:notebook:site";
    const NB_SELECTED_KEY = "dsh-question:notebook:selected";
    const NB_DIFFICULTY_KEY = "dsh-question:notebook:difficulty";
    const NB_GROUP_KEY = "dsh-question:notebook:group";

    /* 知识点大类：AI 写的自由标签按这张表归入大类（子串匹配、不区分大小写，按顺序取第一个命中的）。
       划分依据洛谷官方题单体系与 OI Wiki：二分/双指针/递推/递归/分治/贪心等属于算法基础（并入「算法数学」）；
       排序大类只放排序题型（排序算法、逆序对、TopK）。想调整大类名或归类规则，改这张表即可。 */
    const NB_TAG_CATEGORIES = [
      { name: "图", keys: ["图", "最短路", "生成树", "拓扑", "网络流", "二分图", "欧拉", "割点", "lca", "最近公共祖先", "强连通"] },
      { name: "搜索", keys: ["搜索", "dfs", "bfs", "回溯", "剪枝", "记忆化", "连通块", "floodfill", "八皇后", "n皇后"] },
      { name: "动态规划", keys: ["动态规划", "dp", "背包", "路径计数", "状态压缩", "树形dp", "区间dp", "数位dp", "斜率优化", "最长", "子序列", "lis", "lcs"] },
      { name: "排序", keys: ["排序", "逆序对", "topk", "第k大", "第k小"] },
      { name: "算法数学", keys: ["模拟", "枚举", "递推", "递归", "分治", "贪心", "二分", "查找", "双指针", "尺取", "滑动窗口", "前缀和", "差分", "区间", "数学", "数论", "组合", "概率", "构造", "位运算", "逆元", "素数", "约数", "高精度", "进制", "快速幂", "规律", "日期"] },
      { name: "数据结构", keys: ["栈", "队列", "堆", "链表", "哈希", "字符串", "字典树", "trie", "并查集", "线段树", "树状数组", "单调栈", "单调队列", "二叉树", "映射"] },
    ];

    /* 一个标签属于哪个大类；都不命中归入「其他」。 */
    function nbCatOfTag(tag) {
      const t = String(tag || "").toLowerCase();
      for (const c of NB_TAG_CATEGORIES) {
        if (c.keys.some((k) => t.includes(k))) return c.name;
      }
      return "其他";
    }

    /* 每题只认一个主知识点（tags 的第一个），保证一道题只出现在一个知识点/大类下 */
    function nbPrimaryTag(p) {
      return Array.isArray(p.tags) && p.tags.length ? p.tags[0] : "未标注";
    }

    /* 分组筛选 + 关键词搜索的组合逻辑（纯函数，便于单测）。 */
    function nbFilterProblems(problems, { filter, groupMode, cat, query }) {
      let list;
      if (filter === "全部") {
        if (groupMode === "difficulty") list = problems;
        else if (cat) list = problems.filter((p) => nbCatOfTag(nbPrimaryTag(p)) === cat);
        else list = problems;
      } else if (groupMode === "difficulty") {
        list = problems.filter((item) => item.difficulty === filter);
      } else {
        list = problems.filter((item) => nbPrimaryTag(item) === filter);
      }
      const q = String(query || "").trim().toLowerCase();
      if (!q) return list;
      return list.filter((item) =>
        String(item.title || "").toLowerCase().includes(q)
        || (Array.isArray(item.tags) ? item.tags : []).some((tag) => String(tag).toLowerCase().includes(q))
        || String(item.difficulty || "").toLowerCase().includes(q));
    }

    const NB_C = {
      text: "var(--dsw-alias-label-primary)",
      muted: "var(--dsw-alias-label-secondary)",
      border: "var(--dsw-alias-border-l1)",
      card: "var(--dsw-alias-bg-layer-1)",
      inner: "var(--dsw-alias-bg-layer-2)",
      accent: "var(--dsw-alias-brand-primary)",
      err: "var(--dsw-alias-state-error-primary)",
    };

    /* 语法高亮配色：挑了在深浅两种主题下都读得清的中间调。 */
    const NB_TOKEN_COLOR = {
      comment: "#6a9955",
      string: "#c47a53",
      preprocessor: "#a862c4",
      keyword: "#4d84d2",
      builtin: "#3f9c8f",
      number: "#a3861d",
      text: NB_C.text,
    };

    const NB_KEYWORDS = new Set(
      (
        "alignas alignof and and_eq asm auto bitand bitor bool break case catch char char8_t char16_t char32_t " +
        "class compl concept const consteval constexpr constinit const_cast continue co_await co_return co_yield " +
        "decltype default delete do double dynamic_cast else enum explicit export extern false float for friend " +
        "goto if inline int long mutable namespace new noexcept not not_eq nullptr operator or or_eq private " +
        "protected public register reinterpret_cast requires return short signed sizeof static static_assert " +
        "static_cast struct switch template this thread_local throw true try typedef typeid typename union " +
        "unsigned using virtual void volatile wchar_t while xor xor_eq " +
        "std cin cout cerr endl string vector pair map set unordered_map unordered_set queue stack deque " +
        "priority_queue sort min max swap abs scanf printf memset"
      ).split(/\s+/)
    );

    /* 逐行做轻量 C++ 分词。blockComment 状态跨行传递，注释优先级最高。 */
    function nbTokenizeLine(line, blockComment, keywords = NB_KEYWORDS) {
      const tokens = [];
      let i = 0;
      let plain = "";

      const push = (type, text) => { if (text) tokens.push({ type, text }); };
      const flush = () => { push("text", plain); plain = ""; };

      while (i < line.length) {
        if (blockComment) {
          const end = line.indexOf("*/", i);
          if (end === -1) {
            flush();
            push("comment", line.slice(i));
            return { tokens, blockComment: true };
          }
          flush();
          push("comment", line.slice(i, end + 2));
          i = end + 2;
          blockComment = false;
          continue;
        }
        const rest = line.slice(i);
        if (rest.startsWith("//")) {
          flush();
          push("comment", rest);
          return { tokens, blockComment: false };
        }
        if (rest.startsWith("/*")) {
          flush();
          // 必须把 "/*" 本身也输出，否则高亮渲染时这两个字符会消失
          push("comment", "/*");
          blockComment = true;
          i += 2;
          continue;
        }
        const ch = line[i];
        if (ch === '"' || ch === "'") {
          flush();
          let j = i + 1;
          while (j < line.length) {
            if (line[j] === "\\") { j += 2; continue; }
            if (line[j] === ch) { j += 1; break; }
            j += 1;
          }
          push("string", line.slice(i, j));
          i = j;
          continue;
        }
        if (ch === "#" && plain.trim() === "") {
          flush();
          push("preprocessor", rest);
          return { tokens, blockComment: false };
        }
        if (/[0-9]/.test(ch) && !/[A-Za-z0-9_]/.test(plain.slice(-1))) {
          flush();
          let j = i;
          while (j < line.length && /[0-9a-fA-FxXuUlL.]/.test(line[j])) j += 1;
          push("number", line.slice(i, j));
          i = j;
          continue;
        }
        if (/[A-Za-z_]/.test(ch)) {
          flush();
          let j = i;
          while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j += 1;
          const word = line.slice(i, j);
          push(keywords.has(word) ? "keyword" : "text", word);
          i = j;
          continue;
        }
        plain += ch;
        i += 1;
      }
      flush();
      return { tokens, blockComment };
    }

    function nbHighlight(code) {
      const lines = code.split(/\r\n|\r|\n/);
      let blockComment = false;
      return lines.map((line) => {
        const { tokens, blockComment: next } = nbTokenizeLine(line, blockComment);
        blockComment = next;
        return tokens;
      });
    }

    /* Java 复用 C 系分词器，只是关键字表不同 */
    const NB_JAVA_KEYWORDS = new Set(
      (
        "abstract assert boolean break byte case catch char class const continue default do double else enum extends " +
        "final finally float for goto if implements import instanceof int interface long native new package private " +
        "protected public return short static strictfp super switch synchronized this throw throws transient try " +
        "void volatile while var record sealed permits yield true false null"
      ).split(/\s+/)
    );

    function nbHighlightJava(code) {
      const lines = String(code || "").split(/\r\n|\r|\n/);
      let blockComment = false;
      return lines.map((line) => {
        const { tokens, blockComment: next } = nbTokenizeLine(line, blockComment, NB_JAVA_KEYWORDS);
        blockComment = next;
        return tokens;
      });
    }

    const NB_PY_KEYWORDS = new Set(
      (
        "and as assert async await break class continue def del elif else except False finally for from global " +
        "if import in is lambda None nonlocal not or pass raise return True try while with yield match case self"
      ).split(/\s+/)
    );

    const NB_PY_BUILTINS = new Set(
      (
        "print len range int str float bool list dict set tuple sum min max sorted enumerate zip map filter input " +
        "open type isinstance abs pow round divmod reversed any all chr ord hex oct bin"
      ).split(/\s+/)
    );

    /* Python 逐行分词：支持跨行三重引号、# 注释、字符串、数字、关键字/内建函数。 */
    function nbTokenizePythonLine(line, state) {
      const tokens = [];
      let i = 0;
      let plain = "";
      let triple = (state && state.triple) || "";

      const push = (type, text) => { if (text) tokens.push({ type, text }); };
      const flush = () => { push("text", plain); plain = ""; };

      while (i < line.length) {
        if (triple) {
          const end = line.indexOf(triple, i);
          if (end === -1) {
            flush();
            push("string", line.slice(i));
            return { tokens, triple };
          }
          flush();
          push("string", line.slice(i, end + 3));
          i = end + 3;
          triple = "";
          continue;
        }
        const ch = line[i];
        if (ch === "#") {
          flush();
          push("comment", line.slice(i));
          return { tokens, triple };
        }
        if (line.startsWith('"""', i) || line.startsWith("'''", i)) {
          const quote = line.slice(i, i + 3);
          flush();
          const end = line.indexOf(quote, i + 3);
          if (end === -1) {
            push("string", line.slice(i));
            return { tokens, triple: quote };
          }
          push("string", line.slice(i, end + 3));
          i = end + 3;
          continue;
        }
        if (ch === '"' || ch === "'") {
          flush();
          let j = i + 1;
          while (j < line.length) {
            if (line[j] === "\\") { j += 2; continue; }
            if (line[j] === ch) { j += 1; break; }
            j += 1;
          }
          push("string", line.slice(i, j));
          i = j;
          continue;
        }
        if (/[0-9]/.test(ch) && !/[A-Za-z0-9_]/.test(plain.slice(-1))) {
          flush();
          const m = line.slice(i).match(/^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.[\d_]*)?(?:[eE][+-]?\d+)?[jJ]?)/);
          const text = m ? m[0] : ch;
          push("number", text);
          i += text.length;
          continue;
        }
        if (/[A-Za-z_]/.test(ch)) {
          flush();
          let j = i;
          while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j += 1;
          const word = line.slice(i, j);
          push(
            NB_PY_KEYWORDS.has(word) ? "keyword" : NB_PY_BUILTINS.has(word) ? "builtin" : "text",
            word
          );
          i = j;
          continue;
        }
        plain += ch;
        i += 1;
      }
      flush();
      return { tokens, triple };
    }

    function nbHighlightPython(code) {
      let state = { triple: "" };
      return String(code || "").split(/\r\n|\r|\n/).map((line) => {
        const result = nbTokenizePythonLine(line, state);
        state = { triple: result.triple };
        return result.tokens;
      });
    }

    const NBS = {
      page: {
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        height: "100%",
        minHeight: 0,
        padding: "20px 24px 24px",
        boxSizing: "border-box",
        color: NB_C.text,
        font: "inherit",
      },
      header: { display: "flex", alignItems: "center", gap: "12px", rowGap: "8px", flexShrink: 0, flexWrap: "wrap" },
      title: { fontSize: "17px", fontWeight: 600, margin: 0 },
      meta: { fontSize: "12px", color: NB_C.muted },
      spacer: { flex: 1 },
      search: {
        width: "180px",
        padding: "6px 12px",
        borderRadius: "8px",
        border: `1px solid ${NB_C.border}`,
        background: NB_C.card,
        color: NB_C.text,
        fontSize: "13px",
        outline: "none",
        boxSizing: "border-box",
      },
      siteSelect: {
        padding: "6px 10px",
        borderRadius: "8px",
        border: `1px solid ${NB_C.border}`,
        background: NB_C.card,
        color: NB_C.text,
        fontSize: "13px",
        outline: "none",
        maxWidth: "220px",
        cursor: "pointer",
      },
      refresh: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "6px 14px",
        borderRadius: "8px",
        border: `1px solid ${NB_C.border}`,
        background: NB_C.card,
        color: NB_C.text,
        fontSize: "13px",
        cursor: "pointer",
        whiteSpace: "nowrap",
      },
      seg: {
        display: "inline-flex",
        alignItems: "center",
        padding: "2px",
        gap: "2px",
        borderRadius: "999px",
        border: `1px solid ${NB_C.border}`,
        background: NB_C.card,
        flexShrink: 0,
      },
      segBtn: {
        border: "none",
        background: "transparent",
        color: NB_C.muted,
        fontSize: "12px",
        lineHeight: "18px",
        padding: "4px 12px",
        borderRadius: "999px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        transition: "background 0.15s ease, color 0.15s ease",
      },
      segBtnOn: {
        background: "var(--dsw-alias-brand-primary-soft, rgba(90, 140, 255, 0.15))",
        color: NB_C.accent,
        fontWeight: 600,
      },
      chipBar: {
        display: "flex",
        flexWrap: "nowrap",
        gap: "8px",
        overflowX: "auto",
        overflowY: "hidden",
        padding: "2px 2px 8px",
        flexShrink: 0,
        scrollbarWidth: "thin",
        cursor: "grab",
        userSelect: "none",
      },
      chip: {
        flexShrink: 0,
        padding: "6px 14px",
        borderRadius: "999px",
        border: `1px solid ${NB_C.border}`,
        background: NB_C.card,
        color: NB_C.text,
        fontSize: "13px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        transition: "background 0.15s ease, border-color 0.15s ease",
      },
      chipActive: {
        background: "var(--dsw-alias-brand-primary-soft, rgba(90, 140, 255, 0.15))",
        borderColor: NB_C.accent,
        color: NB_C.accent,
        fontWeight: 600,
      },
      diffChip: {
        flexShrink: 0,
        padding: "4px 12px",
        borderRadius: "999px",
        border: `1px solid ${NB_C.border}`,
        background: NB_C.card,
        color: NB_C.muted,
        fontSize: "12px",
        cursor: "pointer",
        whiteSpace: "nowrap",
      },
      diffChipActive: {
        color: NB_C.accent,
        borderColor: NB_C.accent,
        background: "var(--dsw-alias-brand-primary-soft, rgba(90, 140, 255, 0.15))",
        fontWeight: 600,
      },
      diffChipCount: { opacity: 0.65, fontWeight: 400, marginLeft: "4px" },
      backChip: {
        flexShrink: 0,
        padding: "4px 12px",
        borderRadius: "999px",
        border: `1px solid ${NB_C.accent}`,
        background: "transparent",
        color: NB_C.accent,
        fontSize: "12px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontWeight: 600,
      },
      catArrow: { marginLeft: "4px", opacity: 0.5, fontSize: "10px" },
      viewerWrap: { flex: 1, minHeight: 0, display: "flex", flexDirection: "column", gap: "6px" },
      codebar: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        flexShrink: 0,
        padding: "0 2px",
      },
      codeLang: {
        fontSize: "11px",
        lineHeight: "18px",
        padding: "1px 8px",
        borderRadius: "999px",
        background: NB_C.card,
        border: `1px solid ${NB_C.border}`,
        color: NB_C.muted,
        whiteSpace: "nowrap",
      },
      codeSize: { fontSize: "11.5px", color: NB_C.muted },
      viewer: {
        flex: 1,
        minHeight: 0,
        display: "flex",
        borderRadius: "12px",
        border: `1px solid ${NB_C.border}`,
        background: NB_C.inner,
        overflow: "auto",
      },
      gutter: {
        flexShrink: 0,
        position: "sticky",
        left: 0,
        padding: "14px 10px",
        textAlign: "right",
        background: NB_C.inner,
        borderRight: `1px solid ${NB_C.border}`,
        color: NB_C.muted,
        fontSize: "12px",
        lineHeight: "20px",
        fontFamily: 'Consolas, "Cascadia Mono", monospace',
        userSelect: "none",
        opacity: 0.7,
      },
      code: {
        flex: 1,
        minWidth: 0,
        margin: 0,
        padding: "14px 16px",
        fontFamily: 'Consolas, "Cascadia Mono", monospace',
        fontSize: "13px",
        lineHeight: "20px",
        whiteSpace: "pre",
        tabSize: 4,
      },
      notice: { padding: "40px 20px", textAlign: "center", color: NB_C.muted, fontSize: "14px", alignSelf: "center", margin: "0 auto" },
      noticeError: { color: NB_C.err },
    };

    const CPP_EXTS = new Set([".cpp", ".cc", ".cxx", ".c", ".h", ".hpp"]);

    function NbCodeViewer({ code, ext }) {
      const highlighted = useMemo(() => {
        const e = String(ext || "").toLowerCase();
        if (CPP_EXTS.has(e)) return nbHighlight(code);
        if (e === ".java") return nbHighlightJava(code);
        if (e === ".py") return nbHighlightPython(code);
        // 其它文件按纯文本逐行展示（保留行号与换行）
        return String(code || "").split(/\r\n|\r|\n/).map((line) => (line ? [{ type: "text", text: line }] : []));
      }, [code, ext]);
      const extKey = String(ext || "").toLowerCase();
      const langLabel = CPP_EXTS.has(extKey) ? "C++"
        : extKey === ".java" ? "Java"
        : extKey === ".py" ? "Python"
        : (extKey.replace(/^\./, "").toUpperCase() || "文本");
      return h("div", { style: NBS.viewerWrap },
        h("div", { style: NBS.codebar },
          h("span", { style: NBS.codeLang }, langLabel),
          h("span", { style: NBS.codeSize }, `${highlighted.length} 行`),
          h("span", { style: NBS.spacer }),
          h(QuestionCopyButton, { text: code, label: "复制代码" })),
        h("div", { style: NBS.viewer },
          h("div", { style: NBS.gutter },
            highlighted.map((_, index) => h("div", { key: index }, String(index + 1)))),
          h("pre", { style: NBS.code },
            highlighted.map((tokens, index) =>
              h("div", { key: index },
                tokens.length === 0
                  ? " "
                  : tokens.map((token, tokenIndex) =>
                      h("span", {
                        key: tokenIndex,
                        style: { color: NB_TOKEN_COLOR[token.type] || NB_C.text, fontStyle: token.type === "comment" ? "italic" : "normal" },
                      }, token.text)))))));
    }

    function NotebookPage() {
      const [data, setData] = useState(null);
      const [siteSlug, setSiteSlug] = useState(() => {
        try { return localStorage.getItem(NB_SITE_KEY) || NB_SITE; } catch { return NB_SITE; }
      });
      const [sites, setSites] = useState([]);
      const [exporting, setExporting] = useState(false);
      const [selected, setSelected] = useState(() => {
        try { return localStorage.getItem(NB_SELECTED_KEY) || ""; } catch { return ""; }
      });
      const [filter, setFilter] = useState(() => {
        try { return localStorage.getItem(NB_DIFFICULTY_KEY) || "全部"; } catch { return "全部"; }
      });
      const [query, setQuery] = useState("");
      /* 分组方式：difficulty = 按难度；tags = 按知识点（大类 → 小类两级） */
      const [groupMode, setGroupMode] = useState(() => {
        try { return localStorage.getItem(NB_GROUP_KEY) === "tags" ? "tags" : "difficulty"; } catch { return "difficulty"; }
      });
      /* tags 模式下当前展开的大类：null = 大类选择层；字符串 = 已展开该大类、显示其小类 */
      const [cat, setCat] = useState(null);
      const [code, setCode] = useState("");
      const [fileExt, setFileExt] = useState(".cpp");
      const [loadingList, setLoadingList] = useState(true);
      const [loadingFile, setLoadingFile] = useState(false);
      const [error, setError] = useState("");
      const [contentVersion, setContentVersion] = useState(0);
      const selectedRef = useRef("");
      selectedRef.current = selected;
      /* 自动同步用：记住上次扫描时各题目的 size/at，用来发现磁盘改动。 */
      const metaRef = useRef(new Map());
      const chipBarRef = useRef(null);
      const dragState = useRef(null);
      const draggedRef = useRef(false);

      // 把「按难度分组」拍平成一条题目列表，分组筛选和横向胶囊都用它
      const problems = useMemo(() => {
        const list = [];
        for (const group of data?.groups || []) {
          for (const entry of group.entries || []) {
            list.push({
              ...entry,
              difficulty: group.difficulty,
              tags: Array.isArray(entry.tags) ? entry.tags : [],
              path: `${entry.dirRel}/${entry.codeFile || "solution.cpp"}`,
            });
          }
        }
        return list;
      }, [data]);

      const difficulties = useMemo(
        () => (data?.groups || []).map((g) => ({ name: g.difficulty, count: (g.entries || []).length })),
        [data]
      );

      /* 筛选胶囊的数据源：
         按难度 → 直接用难度组；
         按知识点 → 两级：顶层是大类胶囊；点开某大类后是该大类下的小类（主知识点）胶囊。
         每题只归入其主知识点所在的大类/小类，一道题不会重复出现在多个知识点下。 */
      const groupInfo = useMemo(() => {
        if (groupMode === "difficulty") return difficulties;
        if (!cat) {
          // 顶层：统计每个大类下有多少道题（按大类顺序排列，空大类不显示）
          const counts = new Map();
          for (const p of problems) {
            const c = nbCatOfTag(nbPrimaryTag(p));
            counts.set(c, (counts.get(c) || 0) + 1);
          }
          return [...NB_TAG_CATEGORIES.map((c) => c.name), "其他"]
            .filter((name) => counts.has(name))
            .map((name) => ({ name, count: counts.get(name) }));
        }
        // 展开层：该大类下的小类（具体主知识点）按题数排序
        const counts = new Map();
        for (const p of problems) {
          const pr = nbPrimaryTag(p);
          if (nbCatOfTag(pr) !== cat) continue;
          counts.set(pr, (counts.get(pr) || 0) + 1);
        }
        return [...counts.entries()]
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "zh-Hans-CN"));
      }, [groupMode, cat, difficulties, problems]);

      /* 展开某大类时，「全部」胶囊显示的题数 = 该大类下的题数 */
      const catTotal = useMemo(() => {
        if (groupMode !== "tags" || !cat) return problems.length;
        return problems.filter((p) => nbCatOfTag(nbPrimaryTag(p)) === cat).length;
      }, [groupMode, cat, problems]);

      const visible = useMemo(
        () => nbFilterProblems(problems, { filter, groupMode, cat, query }),
        [problems, filter, groupMode, cat, query]
      );

      useEffect(() => {
        try { localStorage.setItem(NB_DIFFICULTY_KEY, filter); } catch {}
      }, [filter]);

      useEffect(() => {
        try { localStorage.setItem(NB_GROUP_KEY, groupMode); } catch {}
      }, [groupMode]);

      // 切换分组方式后回到顶层（大类选择），旧的筛选名不再适用。
      // 首次挂载时不要重置，否则 localStorage 里记住的筛选会被立刻清掉。
      const firstGroupRun = useRef(true);
      useEffect(() => {
        if (firstGroupRun.current) { firstGroupRun.current = false; return; }
        setFilter("全部");
        setCat(null);
      }, [groupMode]);
      const firstCatRun = useRef(true);
      useEffect(() => {
        if (firstCatRun.current) { firstCatRun.current = false; return; }
        setFilter("全部");
      }, [cat]);

      useEffect(() => {
        if (selected) { try { localStorage.setItem(NB_SELECTED_KEY, selected); } catch {} }
      }, [selected]);

      // 枚举所有已有记录的网站：笔记页可以按网站切换
      const loadSites = useCallback(async () => {
        try {
          const res = await apiFetch(`${QAPI}/sites`, { cache: "no-store" });
          const json = await res.json();
          if (!res.ok || !json.ok) return;
          const list = Array.isArray(json.sites) ? json.sites : [];
          setSites(list);
          if (list.length) {
            setSiteSlug((current) => (list.some((s) => s.slug === current) ? current : list[0].slug));
          }
        } catch {}
      }, []);

      useEffect(() => { loadSites(); }, [loadSites]);

      // 切换网站：记住选择，并清掉上一个站的筛选/选中，避免路径对不上
      const firstSiteRun = useRef(true);
      useEffect(() => {
        try { localStorage.setItem(NB_SITE_KEY, siteSlug); } catch {}
        if (firstSiteRun.current) { firstSiteRun.current = false; return; }
        setSelected("");
        setFilter("全部");
        setCat(null);
        setQuery("");
        metaRef.current = new Map();
      }, [siteSlug]);

      const loadList = useCallback(async (keepSelection, silent) => {
        if (!silent) { setLoadingList(true); setError(""); }
        try {
          const res = await apiFetch(`${QAPI}/notebook?site=${encodeURIComponent(siteSlug)}`, { cache: "no-store" });
          const json = await res.json();
          if (!res.ok || !json.ok) throw new Error(json.error || `笔记加载失败（${res.status}）。`);
          setData(json);
          // 对比上次扫描的 size:at，代码变了就自动重载当前题
          const meta = new Map();
          for (const group of json.groups || []) {
            for (const entry of group.entries || []) meta.set(entry.dirRel, `${entry.at}:${entry.title}`);
          }
          const previous = metaRef.current.get(selectedRef.current);
          if (previous !== undefined && meta.get(selectedRef.current) !== previous) {
            setContentVersion((version) => version + 1);
          }
          metaRef.current = meta;
          if (!keepSelection) {
            const names = new Set();
            for (const group of json.groups || []) {
              for (const entry of group.entries || []) names.add(`${entry.dirRel}/${entry.codeFile || "solution.cpp"}`);
            }
            const remembered = selectedRef.current;
            if (!names.has(remembered)) setSelected([...names][0] || "");
          }
        } catch (err) {
          // 自动同步失败不打扰当前阅读，只标记错误
          if (!silent) setError(err instanceof Error ? err.message : String(err));
        } finally {
          if (!silent) setLoadingList(false);
        }
      }, [siteSlug]);

      useEffect(() => { loadList(false); }, [loadList]);

      // 筛选后当前题不在列表里就跳到筛选结果的第一题
      useEffect(() => {
        if (!visible.some((item) => item.path === selectedRef.current)) {
          setSelected(visible[0]?.path || "");
        }
      }, [filter, visible]);

      // 自动同步：窗口可见时每 10 秒重扫一次笔记（AI 解完一题就自动出现）
      useEffect(() => {
        if (typeof document === "undefined") return undefined;
        const tick = () => {
          if (document.visibilityState !== "visible") return;
          loadList(true, true);
        };
        const timer = setInterval(tick, 10000);
        const onWake = () => tick();
        document.addEventListener("visibilitychange", onWake);
        return () => {
          clearInterval(timer);
          document.removeEventListener("visibilitychange", onWake);
        };
      }, [loadList]);

      useEffect(() => {
        if (!selected) { setCode(""); return undefined; }
        let cancelled = false;
        setLoadingFile(true);
        setError("");
        apiFetch(`${QAPI}/entry?path=${encodeURIComponent(selected)}`, { cache: "no-store" })
          .then(async (res) => {
            const json = await res.json();
            if (cancelled) return;
            if (!res.ok || !json.ok) throw new Error(json.error || `代码加载失败（${res.status}）。`);
            setCode(json.content || "");
            setFileExt(json.ext || ".cpp");
          })
          .catch((err) => {
            if (!cancelled) {
              setCode("");
              setError(err instanceof Error ? err.message : String(err));
            }
          })
          .finally(() => { if (!cancelled) setLoadingFile(false); });
        return () => { cancelled = true; };
      }, [selected, contentVersion]);

      // 题库条横向滚动：滚轮直接横滚 + 按住拖动
      useEffect(() => {
        const el = chipBarRef.current;
        if (!el) return undefined;
        const onWheel = (event) => {
          if (event.deltaY === 0) return;
          el.scrollLeft += event.deltaY;
          event.preventDefault();
        };
        el.addEventListener("wheel", onWheel, { passive: false });
        return () => el.removeEventListener("wheel", onWheel);
      }, []);

      const onChipPointerDown = (event) => {
        if (event.button !== 0 || !chipBarRef.current) return;
        draggedRef.current = false;
        dragState.current = { startX: event.clientX, startScroll: chipBarRef.current.scrollLeft, moved: false, pointerId: event.pointerId };
      };
      const onChipPointerMove = (event) => {
        const state = dragState.current;
        if (!state || !chipBarRef.current) return;
        const dx = event.clientX - state.startX;
        if (!state.moved && Math.abs(dx) > 4) {
          state.moved = true;
          draggedRef.current = true;
          try { chipBarRef.current.setPointerCapture(state.pointerId); } catch {}
          chipBarRef.current.style.cursor = "grabbing";
        }
        if (state.moved) chipBarRef.current.scrollLeft = state.startScroll - dx;
      };
      const onChipPointerUp = (event) => {
        const state = dragState.current;
        dragState.current = null;
        if (state?.moved && chipBarRef.current) {
          try { chipBarRef.current.releasePointerCapture(state.pointerId); } catch {}
          chipBarRef.current.style.cursor = "grab";
        }
      };
      const onChipClick = (item) => {
        if (draggedRef.current) { draggedRef.current = false; return; }
        setSelected(item.path);
      };

      useEffect(() => {
        if (!selected || !chipBarRef.current) return;
        const active = chipBarRef.current.querySelector('[data-active="true"]');
        if (active) active.scrollIntoView({ inline: "nearest", block: "nearest" });
      }, [selected, problems]);

      // 导出当前网站整本笔记：后端拼 Markdown，前端触发浏览器下载
      const exportNotebook = async () => {
        if (exporting) return;
        setExporting(true);
        setError("");
        try {
          const res = await apiFetch(`${QAPI}/export?site=${encodeURIComponent(siteSlug)}`, { cache: "no-store" });
          const json = await res.json();
          if (!res.ok || !json.ok) throw new Error(json.error || `导出失败（${res.status}）。`);
          if (typeof document === "undefined" || typeof Blob === "undefined" || typeof URL === "undefined") return;
          const blob = new Blob([json.content || ""], { type: "text/markdown;charset=utf-8" });
          const href = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = href;
          a.download = json.filename || "笔记.md";
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => { try { URL.revokeObjectURL(href); } catch {} }, 1000);
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err));
        } finally {
          setExporting(false);
        }
      };

      const total = problems.length;

      return h("div", { style: NBS.page },
        h("div", { style: NBS.header, className: "dshq-nb-head" },
          h("h1", { style: NBS.title, className: "dshq-nb-title" }, "学习笔记"),
          sites.length
            ? h("select", {
                style: NBS.siteSelect,
                className: "dshq-nb-select",
                value: siteSlug,
                onChange: (e) => setSiteSlug(e.target.value),
                title: "切换网站笔记本",
                "aria-label": "选择网站笔记本",
              }, sites.map((s) =>
                h("option", { key: s.slug, value: s.slug }, `${s.name}（${s.totals}）`)))
            : null,
          h("div", { style: NBS.meta, className: "dshq-nb-meta" },
            data
              ? `${visible.length}/${total} 题 · ${data.site?.name ? data.site.name + " · " : ""}${data.rootLabel || "~/.dsh/question-notebooks"}`
              : "正在读取笔记…"),
          h("div", { style: NBS.spacer }),
          h("input", {
            style: NBS.search,
            className: "dshq-nb-search",
            type: "search",
            placeholder: "搜索题目 / 知识点",
            value: query,
            onChange: (e) => setQuery(e.target.value),
            "aria-label": "搜索题目或知识点",
          }),
          h("div", { style: NBS.seg, role: "tablist", "aria-label": "分组方式" },
            h("button", {
              style: { ...NBS.segBtn, ...(groupMode === "difficulty" ? NBS.segBtnOn : null) },
              className: "dshq-tab",
              onClick: () => setGroupMode("difficulty"),
              title: "按难度分组浏览",
            }, "按难度"),
            h("button", {
              style: { ...NBS.segBtn, ...(groupMode === "tags" ? NBS.segBtnOn : null) },
              className: "dshq-tab",
              onClick: () => setGroupMode("tags"),
              title: "按知识点分组浏览（每题按主知识点归入一个大类/小类，不会重复出现）",
            }, "按知识点")),
          h("button", {
            style: NBS.refresh,
            onClick: exportNotebook,
            disabled: exporting || !total,
            title: "把当前网站的全部笔记导出为一个 Markdown 文件",
          }, exporting ? "导出中…" : "导出 Markdown"),
          h("button", {
            style: NBS.refresh,
            onClick: () => { loadSites(); loadList(true); },
            disabled: loadingList,
            title: "重新扫描笔记本",
          }, loadingList ? "刷新中…" : "↻ 刷新")),

        h("div", { style: NBS.chipBar },
          groupMode === "tags" && cat
            ? h("button", {
                style: NBS.backChip,
                onClick: () => setCat(null),
                title: "返回大类选择",
              }, "← 返回大类")
            : null,
          h("button", {
            style: { ...NBS.diffChip, ...(filter === "全部" ? NBS.diffChipActive : null) },
            onClick: () => setFilter("全部"),
            title: groupMode === "tags" && cat ? `「${cat}」下的全部题目` : "全部题目",
          }, "全部", h("span", { style: NBS.diffChipCount }, groupMode === "tags" && cat ? catTotal : total)),
          groupInfo.map(({ name, count }) =>
            h("button", {
              key: name,
              style: { ...NBS.diffChip, ...(filter === name ? NBS.diffChipActive : null) },
              onClick: () => (groupMode === "tags" && !cat ? setCat(name) : setFilter(name)),
              title: groupMode === "tags" ? (cat ? "知识点" : `展开「${name}」大类的小类`) : "难度",
            }, name, h("span", { style: NBS.diffChipCount }, count),
              groupMode === "tags" && !cat ? h("span", { style: NBS.catArrow }, "▸") : null))),

        h("div", {
          ref: chipBarRef,
          style: NBS.chipBar,
          onPointerDown: onChipPointerDown,
          onPointerMove: onChipPointerMove,
          onPointerUp: onChipPointerUp,
        },
          visible.map((item) =>
            h("button", {
              key: item.path,
              "data-active": selected === item.path ? "true" : undefined,
              style: { ...NBS.chip, ...(selected === item.path ? NBS.chipActive : null) },
              onClick: () => onChipClick(item),
              title: `${item.difficulty}${item.tags.length ? " · " + item.tags.join("、") : ""} · ${item.date || ""}${item.passed ? " · " + item.passed : ""}${item.verify && !item.verify.skipped ? " · 编译检查" + (item.verify.ok ? "通过" : "未通过") : ""}`,
            }, item.title)),
          !loadingList && visible.length === 0 && !error
            ? h("div", { style: NBS.meta },
                total === 0
                  ? "还没有记录"
                  : query.trim()
                    ? "没有匹配的题目"
                    : (groupMode === "tags" ? "这个知识点下还没有题目" : "这个难度下还没有题目"))
            : null),

        error
          ? h("div", { style: { ...NBS.notice, ...NBS.noticeError } }, error)
          : loadingFile
            ? h("div", { style: NBS.notice }, "正在读取代码…")
            : selected && code
              ? h(NbCodeViewer, { code, ext: fileExt })
              : h("div", { className: "dq-empty-state", style: { margin: "auto" } },
                  total === 0
                    ? "笔记本还是空的：在「刷题」里选好网站和难度、点开始刷题，她解完会自动记到这里。"
                    : "选一道题查看代码。"));
    }

    /* ────────────────────────────────────────────────────────────────────
     * 自刷笔记（原 dsh-cpp-competition 合并进来）：本地刷题文件夹的只读浏览。
     * 排版与学习笔记一致：难度筛选胶囊 → 横向题目胶囊条 → 行号高亮代码。
     * 数据来自宿主的 /dsh-question/api/self/list 与 /self/file。
     * ──────────────────────────────────────────────────────────────────── */
    const SELF_LIST_URL = `${QAPI}/self/list`;
    const SELF_FILE_URL = `${QAPI}/self/file`;
    const SELF_SELECTED_KEY = "cpp-competition:selected";   // 沿用旧插件的记忆键，选中题不丢
    const SELF_DIFFICULTY_KEY = "cpp-competition:difficulty";

    function SelfNotePage() {
      const [problems, setProblems] = useState([]);
      const [rootDir, setRootDir] = useState("");
      const [configured, setConfigured] = useState(true);
      const [rootExists, setRootExists] = useState(true);
      const [difficulties, setDifficulties] = useState([]);
      const [selected, setSelected] = useState(() => {
        try { return localStorage.getItem(SELF_SELECTED_KEY) || ""; } catch { return ""; }
      });
      const [difficulty, setDifficulty] = useState(() => {
        try { return localStorage.getItem(SELF_DIFFICULTY_KEY) || "全部"; } catch { return "全部"; }
      });
      const [code, setCode] = useState("");
      const [loadingList, setLoadingList] = useState(true);
      const [loadingFile, setLoadingFile] = useState(false);
      const [error, setError] = useState("");
      const [contentVersion, setContentVersion] = useState(0);
      const selectedRef = useRef("");
      selectedRef.current = selected;
      /* 自动同步用：记住上次扫描时各题目的 size/modified，用来发现磁盘改动。 */
      const metaRef = useRef(new Map());
      const chipBarRef = useRef(null);
      const dragState = useRef(null);
      const draggedRef = useRef(false);

      useEffect(() => {
        try { localStorage.setItem(SELF_DIFFICULTY_KEY, difficulty); } catch {}
      }, [difficulty]);

      useEffect(() => {
        if (selected) { try { localStorage.setItem(SELF_SELECTED_KEY, selected); } catch {} }
      }, [selected]);

      const visible = useMemo(
        () => (difficulty === "全部" ? problems : problems.filter((item) => (item.difficulty || "未分类") === difficulty)),
        [problems, difficulty]
      );

      // 筛选后当前题不在列表里就跳到筛选结果的第一题
      useEffect(() => {
        if (!visible.some((item) => item.path === selectedRef.current)) {
          setSelected(visible[0]?.path || "");
        }
      }, [difficulty, visible]);

      const loadList = useCallback(async (keepSelection, silent) => {
        if (!silent) { setLoadingList(true); setError(""); }
        try {
          const res = await apiFetch(SELF_LIST_URL, { cache: "no-store" });
          const data = await res.json();
          if (!res.ok || !data.ok) throw new Error(data.error || `题库加载失败（${res.status}）。`);
          const list = data.problems || [];
          setProblems(list);
          setConfigured(data.configured !== false);
          setRootExists(data.exists !== false);
          setRootDir(data.rootLabel || "");
          setDifficulties((Array.isArray(data.difficulties) ? data.difficulties : [])
            .map((entry) => (typeof entry === "string" ? { name: entry, count: 0 } : entry))
            .filter((entry) => entry && typeof entry.name === "string"));
          const names = list.map((item) => item.path);
          let next = keepSelection ? selectedRef.current : selectedRef.current;
          if (!names.includes(next)) next = names[0] || "";
          setSelected(next);
          if (names.length === 0) setCode("");
          // 对比当前题目的 size/modified：磁盘上的代码变了就自动重载内容
          const meta = new Map(list.map((item) => [item.path, `${item.size}:${item.modified}`]));
          const previous = metaRef.current.get(selectedRef.current);
          if (previous !== undefined && meta.get(selectedRef.current) !== previous) {
            setContentVersion((version) => version + 1);
          }
          metaRef.current = meta;
        } catch (err) {
          if (!silent) setError(err instanceof Error ? err.message : String(err));
        } finally {
          if (!silent) setLoadingList(false);
        }
      }, []);

      useEffect(() => { loadList(false); }, [loadList]);

      // 自动同步：窗口可见时每 10 秒重扫一次刷题文件夹
      useEffect(() => {
        if (typeof document === "undefined") return undefined;
        const tick = () => {
          if (document.visibilityState !== "visible") return;
          loadList(true, true);
        };
        const timer = setInterval(tick, 10000);
        const onWake = () => tick();
        document.addEventListener("visibilitychange", onWake);
        return () => {
          clearInterval(timer);
          document.removeEventListener("visibilitychange", onWake);
        };
      }, [loadList]);

      useEffect(() => {
        if (!selected) { setCode(""); return undefined; }
        let cancelled = false;
        setLoadingFile(true);
        setError("");
        apiFetch(`${SELF_FILE_URL}?path=${encodeURIComponent(selected)}`, { cache: "no-store" })
          .then(async (res) => {
            const data = await res.json();
            if (cancelled) return;
            if (!res.ok || !data.ok) throw new Error(data.error || `代码加载失败（${res.status}）。`);
            setCode(data.content || "");
          })
          .catch((err) => {
            if (!cancelled) {
              setCode("");
              setError(err instanceof Error ? err.message : String(err));
            }
          })
          .finally(() => { if (!cancelled) setLoadingFile(false); });
        return () => { cancelled = true; };
      }, [selected, contentVersion]);

      // 题库条横向滚动：滚轮直接横滚 + 按住拖动
      useEffect(() => {
        const el = chipBarRef.current;
        if (!el) return undefined;
        const onWheel = (event) => {
          if (event.deltaY === 0) return;
          el.scrollLeft += event.deltaY;
          event.preventDefault();
        };
        el.addEventListener("wheel", onWheel, { passive: false });
        return () => el.removeEventListener("wheel", onWheel);
      }, []);

      const onChipPointerDown = (event) => {
        if (event.button !== 0 || !chipBarRef.current) return;
        draggedRef.current = false;
        dragState.current = { startX: event.clientX, startScroll: chipBarRef.current.scrollLeft, moved: false, pointerId: event.pointerId };
      };
      const onChipPointerMove = (event) => {
        const state = dragState.current;
        if (!state || !chipBarRef.current) return;
        const dx = event.clientX - state.startX;
        if (!state.moved && Math.abs(dx) > 4) {
          state.moved = true;
          draggedRef.current = true;
          try { chipBarRef.current.setPointerCapture(state.pointerId); } catch {}
          chipBarRef.current.style.cursor = "grabbing";
        }
        if (state.moved) chipBarRef.current.scrollLeft = state.startScroll - dx;
      };
      const onChipPointerUp = (event) => {
        const state = dragState.current;
        dragState.current = null;
        if (state?.moved && chipBarRef.current) {
          try { chipBarRef.current.releasePointerCapture(state.pointerId); } catch {}
          chipBarRef.current.style.cursor = "grab";
        }
      };
      const onChipClick = (item) => {
        if (draggedRef.current) { draggedRef.current = false; return; }
        setSelected(item.path);
      };

      // 选中题换人时把胶囊滚进可视区
      useEffect(() => {
        if (!selected || !chipBarRef.current) return;
        const active = chipBarRef.current.querySelector('[data-active="true"]');
        if (active) active.scrollIntoView({ inline: "nearest", block: "nearest" });
      }, [selected, problems]);

      if (!configured) {
        return h("div", { style: NBS.page },
          h("div", { style: NBS.header, className: "dshq-nb-head" },
            h("h1", { style: NBS.title, className: "dshq-nb-title" }, "自刷笔记"),
            h("div", { style: NBS.meta, className: "dshq-nb-meta" }, "未配置刷题目录"),
            h("div", { style: NBS.spacer }),
            h("button", {
              style: NBS.refresh,
              onClick: () => loadList(true),
              disabled: loadingList,
            }, loadingList ? "检查中…" : "重新检查")),
          h("div", { className: "dq-empty-state", style: { margin: "auto" } },
            "未配置自刷笔记目录。请到 设置 → 刷题 → 高级设置 填写本地刷题文件夹，或设置环境变量 DSH_CPP_DIR。"),
          error ? h("div", { style: { ...NBS.notice, ...NBS.noticeError } }, error) : null);
      }

      return h("div", { style: NBS.page },
        h("div", { style: NBS.header, className: "dshq-nb-head" },
          h("h1", { style: NBS.title, className: "dshq-nb-title" }, "自刷笔记"),
          h("div", { style: NBS.meta, className: "dshq-nb-meta" },
            !rootExists
              ? `${rootDir || "刷题目录"}不存在，请检查设置`
              : rootDir ? `${visible.length}/${problems.length} 题 · ${rootDir}` : "正在读取题库…"),
          h("div", { style: NBS.spacer }),
          h("button", {
            style: NBS.refresh,
            onClick: () => loadList(true),
            disabled: loadingList,
            title: "重新扫描刷题文件夹",
          }, loadingList ? "刷新中…" : "↻ 刷新")),

        h("div", { style: NBS.chipBar },
          h("button", {
            style: { ...NBS.diffChip, ...(difficulty === "全部" ? NBS.diffChipActive : null) },
            onClick: () => setDifficulty("全部"),
          }, "全部", h("span", { style: NBS.diffChipCount }, problems.length)),
          difficulties.map(({ name, count }) =>
            h("button", {
              key: name,
              style: { ...NBS.diffChip, ...(difficulty === name ? NBS.diffChipActive : null) },
              onClick: () => setDifficulty(name),
            }, name, h("span", { style: NBS.diffChipCount }, count)))),

        h("div", {
          ref: chipBarRef,
          style: NBS.chipBar,
          onPointerDown: onChipPointerDown,
          onPointerMove: onChipPointerMove,
          onPointerUp: onChipPointerUp,
        },
          visible.map((item) =>
            h("button", {
              key: item.path,
              "data-active": selected === item.path ? "true" : undefined,
              style: { ...NBS.chip, ...(selected === item.path ? NBS.chipActive : null) },
              onClick: () => onChipClick(item),
              title: item.path,
            }, item.name)),
          !loadingList && visible.length === 0 && !error
            ? h("div", { style: NBS.meta }, problems.length === 0 ? "没扫到 C++ 文件" : "这个难度下还没有题目")
            : null),

        error
          ? h("div", { style: { ...NBS.notice, ...NBS.noticeError } }, error)
          : loadingFile
            ? h("div", { style: NBS.notice }, "正在读取代码…")
            : selected && code
              ? h(NbCodeViewer, { code, ext: ".cpp" })
              : h("div", { className: "dq-empty-state", style: { margin: "auto" } },
                  !rootExists
                    ? `目录不存在：${rootDir || "（未设置）"}，请到 设置 → 刷题 → 高级设置 检查。`
                    : problems.length === 0
                      ? "题库是空的：往刷题文件夹里放 .cpp 文件后点刷新。"
                      : "选一道题查看代码。"));
    }

    function QuestionIcon() {
      return h("svg", {
        width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", focusable: "false",
      },
        h("path", {
          d: "M9 7.5 4.5 12 9 16.5M15 7.5 19.5 12 15 16.5",
          stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round",
        }),
        h("circle", { cx: 12, cy: 9.6, r: 1, fill: "currentColor" }),
      );
    }

    /* 一个侧边栏入口，页面内部用按钮切换「刷题 / 学习笔记 / 自刷笔记」三个界面。 */
    const TAB_KEY = "dsh-question:panel:tab";
    const tabBtn = (active) => ({
      padding: "6px 16px",
      borderRadius: "999px",
      border: `1px solid ${active ? NB_C.accent : NB_C.border}`,
      background: active ? "var(--dsw-alias-brand-primary-soft, rgba(90, 140, 255, 0.15))" : NB_C.card,
      color: active ? NB_C.accent : NB_C.muted,
      fontSize: "13px",
      fontWeight: active ? 600 : 400,
      cursor: "pointer",
      whiteSpace: "nowrap",
    });

    function QuestionPanel() {
      useQuestionStyleOnce();
      const [tab, setTab] = useState(() => {
        try {
          const saved = localStorage.getItem(TAB_KEY);
          if (saved === "notebook") return "luogu";   // 旧版 tab 名兼容
          return saved || "solve";
        } catch { return "solve"; }
      });
      useEffect(() => {
        try { localStorage.setItem(TAB_KEY, tab); } catch {}
      }, [tab]);
      return h("div", { style: { display: "flex", flexDirection: "column", height: "100%", minHeight: 0, boxSizing: "border-box" } },
        h("div", {
          role: "tablist",
          "aria-label": "刷题面板",
          style: { display: "flex", gap: "8px", padding: "14px 24px 0", flexShrink: 0 },
        },
          h("button", {
            className: "dshq-tab", role: "tab", "aria-selected": tab === "solve",
            style: tabBtn(tab === "solve"), onClick: () => setTab("solve"),
          }, "刷题"),
          h("button", {
            className: "dshq-tab", role: "tab", "aria-selected": tab === "luogu",
            style: tabBtn(tab === "luogu"), onClick: () => setTab("luogu"),
          }, "学习笔记"),
          h("button", {
            className: "dshq-tab", role: "tab", "aria-selected": tab === "self",
            style: tabBtn(tab === "self"), onClick: () => setTab("self"),
          }, "自刷笔记")),
        tab === "luogu"
          ? h("div", { style: { flex: 1, minHeight: 0 } }, h(NotebookPage))
          : tab === "self"
            ? h("div", { style: { flex: 1, minHeight: 0 } }, h(SelfNotePage))
            : h("div", { style: { flex: 1, minHeight: 0, overflow: "auto" } },
                h("div", { style: { padding: "8px 24px 20px" } }, h(QuestionSection))));
    }

    /* ── 设置页 ─────────────────────────────────────────────────────────── */

    function StudySettings() {
      useStyleOnce()
      const [cfg, setCfg] = useState(null)
      const [subjects, setSubjects] = useState([])
      const [busy, setBusy] = useState('')
      const [err, setErr] = useState('')
      const [msg, setMsg] = useState('')

      useEffect(() => {
        let alive = true
        ;(async () => {
          try {
            const data = await jsonFetch(`${API}/settings`)
            if (!alive) return
            setCfg(data.config)
            setSubjects(data.subjects || [])
          } catch (e) {
            if (alive) setErr(`读取配置失败：${e.message}`)
          }
        })()
        return () => { alive = false }
      }, [])

      const patch = (value) => setCfg((prev) => ({ ...prev, ...value }))

      const save = async () => {
        if (!cfg) return
        setBusy('save')
        setErr('')
        setMsg('')
        try {
          const data = await jsonFetch(`${API}/settings`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ config: cfg }),
          })
          setCfg(data.config)
          setSubjects(data.subjects || [])
          setMsg('设置已保存')
        } catch (e) {
          setErr(`保存失败：${e.message}`)
        } finally {
          setBusy('')
        }
      }

      const reset = async () => {
        if (busy) return
        let ok = true
        try {
          if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
            ok = window.confirm('恢复默认设置？默认科目、每日目标、笔记目录和模型都会重置。')
          }
        } catch { ok = true }
        if (!ok) return
        setBusy('reset')
        setErr('')
        setMsg('')
        try {
          const data = await jsonFetch(`${API}/settings`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ reset: true }),
          })
          setCfg(data.config)
          setSubjects(data.subjects || [])
          setMsg('已恢复默认设置')
        } catch (e) {
          setErr(`恢复默认失败：${e.message}`)
        } finally {
          setBusy('')
        }
      }

      return h('div', { className: 'ds' },
        h('div', { className: 'ds-hero' },
          h('div', { className: 'ds-hero-head' }, h('h2', { className: 'ds-title' }, '学习')),
          h('p', { className: 'ds-intro' },
            '智能学习系统的基础设置。学习内容在侧边栏「智能学习」里按「科目 → 模块 → 学习内容」浏览。')),
        !cfg
          ? h('div', { className: 'ds-card' }, err ? h('div', { className: 'ds-err' }, err) : h('div', { className: 'ds-empty' }, '读取中…'))
          : h('div', null,
              h('div', { className: 'ds-group' }, '默认科目与节奏'),
              h('div', { className: 'ds-card' },
                h('div', { className: 'ds-row' },
                  h('span', { className: 'ds-label' }, '默认科目'),
                  h('select', {
                    className: 'ds-select',
                    value: cfg.defaultSubject || '',
                    onChange: (e) => patch({ defaultSubject: e.target.value }),
                  }, subjects.map((s) => h('option', { key: s.id, value: s.id }, s.name))),
                  h('span', { className: 'ds-label' }, '每日目标（分钟）'),
                  h('input', {
                    className: 'ds-input',
                    type: 'number',
                    min: 5,
                    max: 480,
                    step: 5,
                    style: { width: '120px', minWidth: '90px' },
                    value: cfg.dailyGoalMin ?? 30,
                    onChange: (e) => patch({ dailyGoalMin: e.target.value }),
                  })),
                h('div', { className: 'ds-hint' },
                  '每日目标只作为面板提示，不限制使用；科目列表来自 lib/subjects.js 的注册表。')),

              h('div', { className: 'ds-group' }, '数据与模型'),
              h('div', { className: 'ds-card' },
                h('div', { className: 'ds-row' },
                  h('span', { className: 'ds-label' }, '笔记根目录'),
                  h('input', {
                    className: 'ds-input ds-wide',
                    placeholder: '留空 = ~/.dsh/study/notebooks',
                    value: cfg.notebookDir || '',
                    onChange: (e) => patch({ notebookDir: e.target.value }),
                  })),
                h('div', { className: 'ds-hint' },
                  '目录下按「科目 / 模块 / 日期-标题.md」存放笔记；改动后新笔记写入新目录。'),
                h('div', { className: 'ds-row' },
                  h('span', { className: 'ds-label' }, '模型 provider'),
                  h('input', {
                    className: 'ds-input',
                    value: cfg.model?.provider || '',
                    onChange: (e) => patch({ model: { ...(cfg.model || {}), provider: e.target.value } }),
                  }),
                  h('span', { className: 'ds-label' }, '模型'),
                  h('input', {
                    className: 'ds-input',
                    value: cfg.model?.model || '',
                    onChange: (e) => patch({ model: { ...(cfg.model || {}), model: e.target.value } }),
                  })),
                h('div', { className: 'ds-hint' },
                  '模型路由预留给后续「AI 生成学习计划 / 批改」功能，当前框架不主动调用。')),

              h('div', { className: 'ds-row', style: { marginTop: '12px' } },
                h('button', { className: 'ds-btn', onClick: save, disabled: !!busy },
                  busy === 'save' ? '保存中…' : '保存设置'),
                h('button', { className: 'ds-btn ds-btn2', onClick: reset, disabled: !!busy },
                  busy === 'reset' ? '恢复中…' : '恢复默认'),
                h('span', { className: 'ds-spacer' }),
                h('span', { className: 'ds-hint' },
                  '数据目录：', h('code', null, '~/.dsh/study/')))),
        msg ? h('div', { className: 'ds-msg' }, msg) : null,
        err ? h('div', { className: 'ds-err' }, err) : null,
      )
    }

    /* ── 词汇学习页：四级 / 六级词库 ─────────────────────────────────────── */

    // ── C 语言数据库：系统学习 / 题目 / 库函数汇总 ─────────────────────
    // 数量以各库的 stats 接口为准，这里只写定性说明，避免数据更新后文案失真。
    const C_TABS = [
      { id: 'basics', label: '系统学习', hint: '章节 · 要点 · 示例代码' },
      { id: 'problems', label: '题目', hint: '含参考代码与解析' },
      { id: 'library', label: '库函数汇总', hint: '按头文件分组' },
    ]
    const C_MODULE_TAB = { 'c-lang': 'basics' }
    const CPP_TABS = [
      { id: 'basics', label: '系统学习', hint: '章节 · 要点 · 示例代码' },
      { id: 'problems', label: '题目', hint: '含参考代码与解析' },
      { id: 'library', label: '标准库速查', hint: '按头文件分组' },
    ]
    const CPP_MODULE_TAB = { 'cpp-lang': 'basics' }
    const PY_TABS = [
      { id: 'basics', label: '系统学习', hint: '章节 · 要点 · 示例代码' },
      { id: 'problems', label: '题目', hint: '含参考代码与解析' },
      { id: 'library', label: '标准库速查', hint: '按模块分组' },
    ]
    const PY_MODULE_TAB = { 'py-lang': 'basics' }
    const JAVA_TABS = [
      { id: 'basics', label: '系统学习', hint: '章节 · 要点 · 示例代码' },
      { id: 'problems', label: '题目', hint: '含参考代码与解析' },
      { id: 'library', label: '标准库速查', hint: '按分类分组' },
    ]
    const JAVA_MODULE_TAB = { 'java-lang': 'basics' }
    const GO_TABS = [
      { id: 'basics', label: '系统学习', hint: '章节 · 要点 · 示例代码' },
      { id: 'problems', label: '题目', hint: '含参考代码与解析' },
      { id: 'library', label: '标准库速查', hint: '按分类分组' },
    ]
    const GO_MODULE_TAB = { 'go-lang': 'basics' }
    const MATH_MODULE_TAB = { 'higher-math': 'basics' }
    const C_DIFFICULTIES = ['', '入门', '简单', '中等']

    function CDBPager({ page, pages, onPage }) {
      if (!pages || pages <= 1) return null
      return h('div', { className: 'ds-cdb-pager' },
        h('button', {
          type: 'button',
          className: 'ds-btn3',
          disabled: page <= 1,
          onClick: () => onPage(page - 1),
        }, '上一页'),
        h('span', { className: 'ds-hint' }, `第 ${page} / ${pages} 页`),
        h('button', {
          type: 'button',
          className: 'ds-btn3',
          disabled: page >= pages,
          onClick: () => onPage(page + 1),
        }, '下一页'))
    }

    /* ── 数学排版：把行列式与矩阵渲染成竖线 / 方括号 ───────────────── */
    function cleanMathCells(cells) {
      return cells.map((cell) => String(cell ?? '').trim()).filter((cell) => cell !== '')
    }

    function parseLatexMatrix(body) {
      return body.split(/\\\\/).map((row) => cleanMathCells(row.split('&')))
    }

    function parseMatrixShorthand(raw) {
      const body = raw.slice(2, -2)
      return body.split(/\]\s*,\s*\[/).map((row) => cleanMathCells(row.trim().split(/\s*[,，]\s*|\s+/)))
    }

    function parsePipeMatrix(body) {
      return body.split(';').map((row) => cleanMathCells(row.trim().split(/\s*[,，]\s*|\s+/)))
    }

    function parseMathSegments(text) {
      const source = String(text ?? '')
      const found = []
      const collect = (regex, kind, toRows) => {
        regex.lastIndex = 0
        let match
        while ((match = regex.exec(source)) !== null) {
          const rows = toRows(match).filter((row) => row.length)
          if (!rows.length) continue
          found.push({ start: match.index, end: regex.lastIndex, kind, rows })
        }
      }
      collect(/\\begin\{vmatrix\}([\s\S]*?)\\end\{vmatrix\}/g, 'vmatrix', (m) => parseLatexMatrix(m[1]))
      collect(/\\begin\{bmatrix\}([\s\S]*?)\\end\{bmatrix\}/g, 'bmatrix', (m) => parseLatexMatrix(m[1]))
      collect(/\\begin\{pmatrix\}([\s\S]*?)\\end\{pmatrix\}/g, 'pmatrix', (m) => parseLatexMatrix(m[1]))
      collect(/\[\[[^\[\]]+\](?:,\s*\[[^\[\]]+\])*\]/g, 'bmatrix', (m) => parseMatrixShorthand(m[0]))
      collect(/\|([^|\n]*;[^|\n]*)\|/g, 'vmatrix', (m) => parsePipeMatrix(m[1]))

      if (!found.length) return [source]
      found.sort((a, b) => a.start - b.start)
      const segments = []
      let cursor = 0
      for (const item of found) {
        if (item.start < cursor) continue
        if (item.start > cursor) segments.push(source.slice(cursor, item.start))
        segments.push(item)
        cursor = item.end
      }
      if (cursor < source.length) segments.push(source.slice(cursor))
      return segments
    }

    function MathMatrix({ kind = 'vmatrix', rows = [] } = {}) {
      const cols = rows.reduce((max, row) => Math.max(max, row.length), 1)
      const label = rows.map((row) => row.join(' ')).join('; ')
      const isV = kind === 'vmatrix'
      const isP = kind === 'pmatrix'
      const sideStyle = (side) => {
        const style = { width: '5px', flex: '0 0 auto', alignSelf: 'stretch', boxSizing: 'border-box' }
        const border = '1px solid currentColor'
        if (isV) {
          style[side === 'left' ? 'borderLeft' : 'borderRight'] = border
        } else {
          style.borderTop = border
          style.borderBottom = border
          style[side === 'left' ? 'borderLeft' : 'borderRight'] = border
          if (isP) style.borderRadius = side === 'left' ? '5px 0 0 5px' : '0 5px 5px 0'
        }
        return style
      }
      return h('span', {
        className: `ds-matrix is-${kind}`,
        role: 'img',
        'aria-label': label,
        // 内联关键布局：即使样式标签尚未热更新，矩阵也必须按行显示。
        style: {
          display: 'inline-flex',
          alignItems: 'stretch',
          gap: '1px',
          verticalAlign: 'middle',
          margin: '1px 3px',
          fontFamily: 'ui-monospace,Consolas,monospace',
          lineHeight: 1.45,
        },
      },
        h('span', { className: 'ds-matrix-delim is-left', 'aria-hidden': 'true', style: sideStyle('left') }),
        h('span', {
          className: 'ds-matrix-grid',
          style: {
            display: 'inline-grid',
            gridTemplateColumns: `repeat(${cols}, auto)`,
            columnGap: '11px',
            rowGap: '1px',
            padding: isV ? '2px 6px' : '2px 4px',
            alignItems: 'center',
            justifyItems: 'center',
          },
        },
          rows.flatMap((row, rowIndex) => row.map((cell, cellIndex) => h('span', {
            key: `${rowIndex}-${cellIndex}`,
            className: 'ds-matrix-cell',
            style: { whiteSpace: 'nowrap', padding: '0 1px' },
          }, cell)))),
        h('span', { className: 'ds-matrix-delim is-right', 'aria-hidden': 'true', style: sideStyle('right') }))
    }

    function MathText({ text = '', className = '' } = {}) {
      const segments = parseMathSegments(text)
      return h('span', {
        className: ('ds-math-text ' + className).trim(),
        style: { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' },
      },
        segments.map((segment, index) => (
          typeof segment === 'string'
            ? segment
            : h(MathMatrix, { key: `matrix-${index}`, kind: segment.kind, rows: segment.rows })
        )))
    }

    function CBasicsView({ apiBase = `${API}/cdb`, labels = {} } = {}) {
      const L = {
        outline: labels.outline || '本章知识框架',
        examPoints: labels.examPoints || '常见考点',
        keypoints: labels.keypoints || '核心公式',
        examples: labels.examples || '典型例题',
        exercises: labels.exercises || '配套练习',
        pitfalls: labels.pitfalls || '易错点',
      }
      const [chapters, setChapters] = useState([])
      const [query, setQuery] = useState('')
      const [activeId, setActiveId] = useState('')
      const [chapter, setChapter] = useState(null)
      const [loading, setLoading] = useState(true)
      const [err, setErr] = useState('')
      const [revealed, setRevealed] = useState({})
      const toggleAnswer = (key) => setRevealed((prev) => ({ ...prev, [key]: !prev[key] }))

      useEffect(() => {
        let alive = true
        const timer = setTimeout(() => {
          setLoading(true)
          jsonFetch(`${apiBase}/chapters?q=${encodeURIComponent(query)}`)
            .then((data) => {
              if (!alive) return
              const list = data.chapters || []
              setChapters(list)
              setActiveId((prev) => (list.some((item) => item.id === prev) ? prev : (list[0]?.id || '')))
              setErr('')
            })
            .catch((e) => { if (alive) setErr(`读取章节失败：${e.message}`) })
            .finally(() => { if (alive) setLoading(false) })
        }, 180)
        return () => { alive = false; clearTimeout(timer) }
      }, [query])

      useEffect(() => {
        if (!activeId) { setChapter(null); return undefined }
        let alive = true
        jsonFetch(`${apiBase}/chapter?id=${encodeURIComponent(activeId)}`)
          .then((data) => { if (alive) { setChapter(data.chapter); setErr('') } })
          .catch((e) => { if (alive) setErr(`读取章节失败：${e.message}`) })
        return () => { alive = false }
      }, [activeId])

      return h('div', { className: 'ds-col' },
        err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,
        h('div', { className: 'ds-cdb' },
          h('div', { className: 'ds-card ds-cdb-list' },
            h('div', { className: 'ds-search' },
              h('input', {
                className: 'ds-input',
                value: query,
                placeholder: '搜索章节、知识点',
                onChange: (event) => setQuery(event.target.value),
              })),
            h('div', { className: 'ds-cdb-side' },
              loading && !chapters.length
                ? h('div', { className: 'ds-empty' }, '正在读取章节…')
                : chapters.length
                  ? chapters.map((item) => h('button', {
                      key: item.id,
                      type: 'button',
                      className: 'ds-cdb-item' + (item.id === activeId ? ' is-active' : ''),
                      onClick: () => setActiveId(item.id),
                    },
                      h('span', { className: 'ds-cdb-item-title' }, item.title),
                      h('span', { className: 'ds-cdb-item-meta' }, `${item.level} · ${item.sectionCount} 节`)))
                  : h('div', { className: 'ds-empty' }, '没有匹配的章节'))),
          h('div', { key: `chapter-${activeId || 'empty'}`, className: 'ds-card ds-cdb-body' },
            chapter
              ? [
                  h('div', { key: 'head', className: 'ds-row' },
                    h('h3', { className: 'ds-detail-title' }, chapter.title),
                    h('span', { className: 'ds-badge' }, chapter.level)),
                  h('p', { key: 'summary', className: 'ds-cdb-p' }, chapter.summary),
                  chapter.outline?.length
                    ? h('div', { key: 'outline', className: 'ds-grammar-section' },
                        h('div', { className: 'ds-grammar-label' }, L.outline),
                        ...chapter.outline.map((item, outlineIndex) => h('p', {
                          key: `outline-${outlineIndex}`,
                          className: 'ds-cdb-p',
                        }, `${outlineIndex + 1}. ${item}`)))
                    : null,
                  chapter.examPoints?.length
                    ? h('div', { key: 'exam-points', className: 'ds-grammar-section' },
                        h('div', { className: 'ds-grammar-label' }, L.examPoints),
                        h('div', { className: 'ds-grammar-pitfalls' },
                          ...chapter.examPoints.map((item, pointIndex) => h('div', {
                            key: `exam-point-${pointIndex}`,
                            className: 'ds-grammar-pitfall',
                          }, item))))
                    : null,
                  ...chapter.sections.map((section, index) => h('div', {
                    key: `section-${index}`,
                    className: 'ds-cdb-section',
                  },
                    h('h4', { className: 'ds-cdb-h4' }, section.title),
                    ...section.body.map((line, lineIndex) => h('p', {
                      key: `line-${lineIndex}`,
                      className: 'ds-cdb-p',
                    }, h(MathText, { text: line }))),
                    (section.keypoints || section.formulas)?.length
                      ? h('div', { key: 'keypoints', className: 'ds-grammar-section' },
                          h('div', { className: 'ds-grammar-label' }, L.keypoints),
                          h('div', { className: 'ds-math-lines' },
                            (section.keypoints || section.formulas).map((line, lineIndex) => h('div', {
                              key: `formula-${lineIndex}`,
                              className: 'ds-math-line',
                            }, h(MathText, { text: line })))))
                      : null,
                    section.examples?.length
                      ? h('div', { key: 'examples', className: 'ds-grammar-section' },
                          h('div', { className: 'ds-grammar-label' }, L.examples),
                          ...section.examples.map((example, exampleIndex) => h('div', {
                            key: `example-${exampleIndex}`,
                            style: {
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '5px',
                              padding: '9px 11px',
                              borderRadius: '9px',
                              background: 'var(--ds-surface-2)',
                            },
                          },
                            h('p', { className: 'ds-cdb-p' },
                              `例 ${exampleIndex + 1}：`,
                              h(MathText, { text: example.question })),
                            ...(example.steps || []).map((step, stepIndex) => h('p', {
                              key: `step-${stepIndex}`,
                              className: 'ds-cdb-p',
                            }, `第 ${stepIndex + 1} 步：`, h(MathText, { text: step }))),
                            example.answer
                              ? h('p', { className: 'ds-cdb-p' }, '答案：', h(MathText, { text: example.answer }))
                              : null)))
                      : null,
                    section.exercises?.length
                      ? h('div', { key: 'exercises', className: 'ds-grammar-section' },
                          h('div', { className: 'ds-grammar-label' }, `${L.exercises}（${section.exercises.length} 题）`),
                          ...section.exercises.map((exercise, exerciseIndex) => {
                            const answerKey = `${activeId}-${index}-${exerciseIndex}`
                            return h('div', {
                              key: `exercise-${exerciseIndex}`,
                              style: {
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '5px',
                                padding: '9px 11px',
                                borderRadius: '9px',
                                background: 'var(--ds-surface-2)',
                              },
                            },
                              h('div', { style: { display: 'flex', alignItems: 'flex-start', gap: '10px' } },
                                h('p', { className: 'ds-cdb-p', style: { flex: '1' } },
                                  `${exerciseIndex + 1}. [${exercise.level}] `,
                                  h(MathText, { text: exercise.question })),
                                h('button', {
                                  type: 'button',
                                  className: 'ds-btn3',
                                  onClick: () => toggleAnswer(answerKey),
                                }, revealed[answerKey] ? '收起答案' : '查看答案')),
                              exercise.hint
                                ? h('p', { className: 'ds-hint' }, '提示：', h(MathText, { text: exercise.hint }))
                                : null,
                              revealed[answerKey]
                                ? h('p', { className: 'ds-cdb-p' }, '答案：', h(MathText, { text: exercise.answer }))
                                : null,
                              revealed[answerKey] && exercise.analysis?.length
                                ? h('div', { className: 'ds-math-analysis' },
                                    h('div', { className: 'ds-label' }, '详细解析'),
                                    ...exercise.analysis.map((step, stepIndex) => h('div', {
                                      key: `analysis-${stepIndex}`,
                                      className: 'ds-math-step',
                                    },
                                      h('span', { className: 'ds-math-step-no' }, String(stepIndex + 1)),
                                      h('span', { className: 'ds-math-step-text' }, h(MathText, { text: step })))))
                                : null)
                          }))
                      : null,
                    section.pitfalls?.length
                      ? h('div', { key: 'pitfalls', className: 'ds-grammar-section' },
                          h('div', { className: 'ds-grammar-label' }, L.pitfalls),
                          h('div', { className: 'ds-grammar-pitfalls' },
                            ...section.pitfalls.map((item, pitIndex) => h('div', {
                              key: `pitfall-${pitIndex}`,
                              className: 'ds-grammar-pitfall',
                            }, item))))
                      : null,
                    section.code ? h('pre', { className: 'ds-pre' }, section.code) : null)),
                ]
              : h('div', { className: 'ds-empty' }, '从左侧选择一个章节开始学习。'))))
    }

    function CProblemsView({ apiBase = `${API}/cdb` } = {}) {
      const [rows, setRows] = useState([])
      const [tags, setTags] = useState([])
      const [knowledgePoints, setKnowledgePoints] = useState([])
      const [total, setTotal] = useState(0)
      const [page, setPage] = useState(1)
      const [pages, setPages] = useState(1)
      const [queryInput, setQueryInput] = useState('')
      const [query, setQuery] = useState('')
      const [difficulty, setDifficulty] = useState('')
      const [knowledge, setKnowledge] = useState('')
      const [tag, setTag] = useState('')
      const [filterMode, setFilterMode] = useState('')
      const [selectedId, setSelectedId] = useState('')
      const [problem, setProblem] = useState(null)
      const [loading, setLoading] = useState(true)
      const [busy, setBusy] = useState('')
      const [err, setErr] = useState('')

      // 切换语言时清空筛选，避免把 C 的知识点 id 带到其他语言。
      useEffect(() => {
        setKnowledge('')
        setTag('')
        setDifficulty('')
        setFilterMode('')
        setKnowledgePoints([])
        setTags([])
        setPage(1)
      }, [apiBase])

      useEffect(() => {
        let alive = true
        setLoading(true)
        const params = new URLSearchParams({ page: String(page), pageSize: '200' })
        if (query) params.set('q', query)
        if (difficulty) params.set('difficulty', difficulty)
        if (knowledge) params.set('knowledge', knowledge)
        else if (tag) params.set('tag', tag)
        jsonFetch(`${apiBase}/problems?${params.toString()}`)
          .then((data) => {
            if (!alive) return
            const list = data.problems || []
            setRows(list)
            setTags(data.tags || [])
            setKnowledgePoints(data.knowledgePoints || [])
            setTotal(data.total || 0)
            setPages(data.pages || 1)
            setSelectedId((prev) => (list.some((item) => item.id === prev) ? prev : (list[0]?.id || '')))
            setErr('')
          })
          .catch((e) => { if (alive) setErr(`读取题目失败：${e.message}`) })
          .finally(() => { if (alive) setLoading(false) })
        return () => { alive = false }
      }, [query, difficulty, knowledge, tag, page])

      useEffect(() => {
        if (!selectedId) { setProblem(null); return undefined }
        let alive = true
        jsonFetch(`${apiBase}/problem?id=${encodeURIComponent(selectedId)}`)
          .then((data) => { if (alive) { setProblem(data.problem); setErr('') } })
          .catch((e) => { if (alive) setErr(`读取题目失败：${e.message}`) })
        return () => { alive = false }
      }, [selectedId])

      const applySearch = (event) => {
        if (event) event.preventDefault()
        setPage(1)
        setQuery(queryInput.trim())
      }

      const chooseDifficulty = (value) => {
        setPage(1)
        setDifficulty(value)
      }

      const chooseKnowledge = (value) => {
        setPage(1)
        setKnowledge(value)
        setTag('')
      }

      const chooseTag = (value) => {
        setPage(1)
        setKnowledge('')
        setTag(value)
      }

      const resetFilters = () => {
        setPage(1)
        setKnowledge('')
        setTag('')
        setDifficulty('')
        setFilterMode('')
      }

      const openKnowledgeFilter = () => {
        setPage(1)
        setDifficulty('')
        setFilterMode('knowledge')
      }

      const openDifficultyFilter = () => {
        setPage(1)
        setKnowledge('')
        setTag('')
        setFilterMode('difficulty')
      }

      const patchProgress = async (patch) => {
        if (!problem) return
        setBusy('progress')
        setErr('')
        try {
          const data = await jsonFetch(`${apiBase}/problem/progress`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ id: problem.id, ...patch }),
          })
          setProblem((prev) => (prev ? { ...prev, progress: data.progress } : prev))
          setRows((prev) => prev.map((item) => (
            item.id === problem.id ? { ...item, progress: data.progress } : item
          )))
        } catch (e) {
          setErr(`更新进度失败：${e.message}`)
        } finally {
          setBusy('')
        }
      }

      const done = problem?.progress?.status === 'done'
      const starred = problem?.progress?.star === true

      return h('div', { className: 'ds-col' },
        err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,
        h('div', { className: 'ds-row' },
          h('form', { className: 'ds-search', onSubmit: applySearch },
            h('input', {
              className: 'ds-input',
              value: queryInput,
              placeholder: '搜索题目、知识点',
              onChange: (event) => setQueryInput(event.target.value),
            })),
          h('button', { type: 'button', className: 'ds-btn ds-btn2', onClick: applySearch }, '搜索'),
          h('span', { className: 'ds-hint' }, `共 ${total} 题 · 左侧列表可滚动`),
          h(CDBPager, { page, pages, onPage: setPage })),
        h('div', { className: 'ds-chipbar' + (filterMode === 'knowledge' ? ' is-wrap' : '') },
          h('button', {
            key: 'all',
            type: 'button',
            className: 'ds-chip' + (!knowledge && !tag && !difficulty ? ' is-on' : ''),
            onClick: resetFilters,
          }, '全部'),
          filterMode === 'knowledge'
            ? knowledgePoints.length
              ? knowledgePoints.map((item) => h('button', {
                  key: `kp-${item.id}`,
                  type: 'button',
                  className: 'ds-chip' + (knowledge === item.id ? ' is-on' : ''),
                  title: `${item.title} · ${item.count} 道题`,
                  onClick: () => chooseKnowledge(item.id),
                }, item.name))
              : tags.map((item) => h('button', {
                  key: `tag-${item.name}`,
                  type: 'button',
                  className: 'ds-chip' + (tag === item.name ? ' is-on' : ''),
                  title: `${item.count} 道题`,
                  onClick: () => chooseTag(item.name),
                }, item.name))
            : filterMode === 'difficulty'
              ? C_DIFFICULTIES.slice(1).map((item) => h('button', {
                  key: `diff-${item}`,
                  type: 'button',
                  className: 'ds-chip' + (difficulty === item ? ' is-on' : ''),
                  onClick: () => chooseDifficulty(item),
                }, item))
              : [
                  h('button', {
                    key: 'open-knowledge',
                    type: 'button',
                    className: 'ds-chip',
                    onClick: openKnowledgeFilter,
                  }, '知识点'),
                  h('button', {
                    key: 'open-difficulty',
                    type: 'button',
                    className: 'ds-chip',
                    onClick: openDifficultyFilter,
                  }, '难度'),
                ]),
        h('div', { className: 'ds-cdb' },
          h('div', { className: 'ds-card ds-cdb-list' },
            h('div', { className: 'ds-cdb-side' },
              loading && !rows.length
                ? h('div', { className: 'ds-empty' }, '正在读取题目…')
                : rows.length
                  ? rows.map((item) => h('button', {
                      key: item.id,
                      type: 'button',
                      className: 'ds-cdb-item' + (item.id === selectedId ? ' is-active' : ''),
                      onClick: () => setSelectedId(item.id),
                    },
                      h('span', { className: 'ds-row' },
                        h('span', { className: 'ds-cdb-item-title' }, item.title),
                        h('span', { className: 'ds-spacer' }),
                        item.progress?.status === 'done' ? h('span', { className: 'ds-status is-mastered' }, '已做') : null),
                      h('span', { className: 'ds-cdb-item-meta' },
                        `${item.difficulty}${item.knowledgeName
                          ? ' · ' + item.knowledgeName
                          : item.tags?.length ? ' · ' + item.tags.join(' / ') : ''}`)))
                  : h('div', { className: 'ds-empty' }, '没有匹配的题目'))),
          h('div', { key: `problem-${selectedId || 'empty'}`, className: 'ds-card ds-cdb-body' },
            problem
              ? [
                  h('div', { key: 'head', className: 'ds-row' },
                    h('h3', { className: 'ds-detail-title' }, problem.title),
                    h('span', { className: 'ds-cdb-diff' }, problem.difficulty),
                    h('span', { className: 'ds-spacer' }),
                    h('button', {
                      type: 'button',
                      className: 'ds-btn3',
                      disabled: busy === 'progress',
                      onClick: () => patchProgress({ status: done ? 'todo' : 'done' }),
                    }, done ? '标记未做' : '标记已做'),
                    h('button', {
                      type: 'button',
                      className: 'ds-btn3',
                      disabled: busy === 'progress',
                      onClick: () => patchProgress({ star: !starred }),
                    }, starred ? '取消收藏' : '收藏')),
                  problem.knowledgeName
                    ? h('div', { key: 'knowledge', className: 'ds-cdb-tags' },
                        h('span', { className: 'ds-cdb-tag' }, `知识点：${problem.knowledgeName}`))
                    : problem.tags?.length
                      ? h('div', { key: 'tags', className: 'ds-cdb-tags' },
                          problem.tags.map((tag) => h('span', { key: tag, className: 'ds-cdb-tag' }, tag)))
                      : null,
                  h('p', { key: 'statement', className: 'ds-cdb-p' }, problem.statement),
                  h('div', { key: 'io', className: 'ds-two-col' },
                    h('div', { className: 'ds-card' },
                      h('div', { className: 'ds-card-title' }, '输入'),
                      h('p', { className: 'ds-cdb-p' }, problem.input)),
                    h('div', { className: 'ds-card' },
                      h('div', { className: 'ds-card-title' }, '输出'),
                      h('p', { className: 'ds-cdb-p' }, problem.output))),
                  problem.sample?.length
                    ? h('div', { key: 'sample' },
                        h('div', { className: 'ds-label', style: { marginBottom: '4px' } }, '样例'),
                        h('pre', { className: 'ds-pre' }, problem.sample.join('\n')))
                    : null,
                  problem.hint
                    ? h('div', { key: 'hint', className: 'ds-msg' }, `提示：${problem.hint}`)
                    : null,
                  h('div', { key: 'code' },
                    h('div', { className: 'ds-label', style: { marginBottom: '4px' } }, '参考代码'),
                    h('pre', { className: 'ds-pre' }, problem.code)),
                  problem.explain?.length
                    ? h('div', { key: 'explain' },
                        h('div', { className: 'ds-label', style: { marginBottom: '4px' } }, '解析'),
                        ...problem.explain.map((line, index) => h('p', {
                          key: index,
                          className: 'ds-cdb-p',
                        }, line)))
                    : null,
                ]
              : h('div', { className: 'ds-empty' }, '从左侧选择一道题目。'))))
    }

    function CLibraryView({ apiBase = `${API}/cdb`, noun = '库函数' } = {}) {
      const [headers, setHeaders] = useState([])
      const [rows, setRows] = useState([])
      const [total, setTotal] = useState(0)
      const [page, setPage] = useState(1)
      const [pages, setPages] = useState(1)
      const [queryInput, setQueryInput] = useState('')
      const [query, setQuery] = useState('')
      const [header, setHeader] = useState('')
      const [selected, setSelected] = useState(null)
      const [fn, setFn] = useState(null)
      const [loading, setLoading] = useState(true)
      const [err, setErr] = useState('')

      useEffect(() => {
        let alive = true
        jsonFetch(`${apiBase}/headers`)
          .then((data) => { if (alive) setHeaders(data.headers || []) })
          .catch((e) => { if (alive) setErr(`读取头文件失败：${e.message}`) })
        return () => { alive = false }
      }, [])

      useEffect(() => {
        let alive = true
        setLoading(true)
        const params = new URLSearchParams({ page: String(page), pageSize: '100' })
        if (query) params.set('q', query)
        if (header) params.set('header', header)
        jsonFetch(`${apiBase}/functions?${params.toString()}`)
          .then((data) => {
            if (!alive) return
            const list = data.functions || []
            setRows(list)
            setTotal(data.total || 0)
            setPages(data.pages || 1)
            setSelected((prev) => (list.some((item) => item.name === prev?.name && item.headerId === prev?.headerId)
              ? prev : (list[0] || null)))
            setErr('')
          })
          .catch((e) => { if (alive) setErr(`读取${noun}失败：${e.message}`) })
          .finally(() => { if (alive) setLoading(false) })
        return () => { alive = false }
      }, [query, header, page])

      useEffect(() => {
        if (!selected?.name) { setFn(null); return undefined }
        let alive = true
        jsonFetch(`${apiBase}/function?name=${encodeURIComponent(selected.name)}&header=${encodeURIComponent(selected.headerId)}`)
          .then((data) => { if (alive) { setFn(data.function); setErr('') } })
          .catch((e) => { if (alive) setErr(`读取${noun}失败：${e.message}`) })
        return () => { alive = false }
      }, [selected?.name, selected?.headerId])

      const applySearch = (event) => {
        if (event) event.preventDefault()
        setPage(1)
        setQuery(queryInput.trim())
      }

      const chooseHeader = (value) => {
        setPage(1)
        setHeader(value)
      }

      // 库函数按 .h 头文件分组展示，保持头文件在数据中的原始顺序。
      const groups = []
      const groupIndex = new Map()
      for (const item of rows) {
        let group = groupIndex.get(item.headerId)
        if (!group) {
          group = {
            id: item.headerId,
            name: item.headerName,
            items: [],
            summary: headers.find((header) => header.id === item.headerId)?.summary || '',
          }
          groupIndex.set(item.headerId, group)
          groups.push(group)
        }
        group.items.push(item)
      }

      return h('div', { className: 'ds-col' },
        err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,
        h('div', { className: 'ds-row' },
          h('form', { className: 'ds-search', onSubmit: applySearch },
            h('input', {
              className: 'ds-input',
              value: queryInput,
              placeholder: '搜索函数名、原型或说明',
              onChange: (event) => setQueryInput(event.target.value),
            })),
          h('button', { type: 'button', className: 'ds-btn ds-btn2', onClick: applySearch }, '搜索'),
          h('span', { className: 'ds-hint' }, `共 ${total} 个条目`)),
        h('div', { className: 'ds-chipbar' },
          [{ id: '', name: '全部' }, ...headers].map((item) => h('button', {
            key: item.id || 'all',
            type: 'button',
            className: 'ds-chip' + (header === item.id ? ' is-on' : ''),
            onClick: () => chooseHeader(item.id),
            title: item.summary || '',
          }, item.name))),
        h('div', { className: 'ds-cdb' },
          h('div', { className: 'ds-card ds-cdb-list' },
            h('div', { className: 'ds-cdb-side' },
              loading && !rows.length
                ? h('div', { className: 'ds-empty' }, `正在读取${noun}…`)
                : rows.length
                  ? groups.map((group) => h('div', { key: group.id, className: 'ds-cdb-group' },
                      h('div', { className: 'ds-cdb-group-head', title: group.summary },
                        h('span', { className: 'ds-cdb-group-name' }, group.name),
                        h('span', { className: 'ds-cdb-group-line' }),
                        h('span', { className: 'ds-cdb-group-count' }, `${group.items.length} 个`)),
                      group.items.map((item) => h('button', {
                        key: `${item.headerId}:${item.name}`,
                        type: 'button',
                        className: 'ds-cdb-item' + (selected?.name === item.name && selected?.headerId === item.headerId ? ' is-active' : ''),
                        onClick: () => setSelected(item),
                      },
                        h('span', { className: 'ds-cdb-item-title' }, item.name),
                        h('span', { className: 'ds-cdb-item-meta' }, item.desc)))))
                  : h('div', { className: 'ds-empty' }, `没有匹配的${noun}`))),
          h('div', { key: `fn-${selected?.headerId || ''}-${selected?.name || 'empty'}`, className: 'ds-card ds-cdb-body' },
            fn
              ? [
                  h('div', { key: 'head', className: 'ds-row' },
                    h('h3', { className: 'ds-detail-title' }, fn.name),
                    h('span', { className: 'ds-badge' }, fn.headerName),
                    h('span', { className: 'ds-cdb-tag' }, fn.category)),
                  h('pre', { key: 'proto', className: 'ds-cdb-proto' }, fn.prototype),
                  h('p', { key: 'desc', className: 'ds-cdb-p' }, fn.desc),
                  h('div', { key: 'params', className: 'ds-cdb-section' },
                    h('h4', { className: 'ds-cdb-h4' }, '参数'),
                    h('p', { className: 'ds-cdb-p' }, fn.params)),
                  h('div', { key: 'returns', className: 'ds-cdb-section' },
                    h('h4', { className: 'ds-cdb-h4' }, '返回值'),
                    h('p', { className: 'ds-cdb-p' }, fn.returns)),
                  fn.example
                    ? h('div', { key: 'example', className: 'ds-cdb-section' },
                        h('h4', { className: 'ds-cdb-h4' }, '示例'),
                        h('pre', { className: 'ds-pre' }, fn.example))
                    : null,
                  fn.notes
                    ? h('div', { key: 'notes', className: 'ds-cdb-section' },
                        h('h4', { className: 'ds-cdb-h4' }, '易错点'),
                        h('p', { className: 'ds-cdb-p' }, fn.notes))
                    : null,
                ]
              : h('div', { className: 'ds-empty' }, `从左侧选择一个${noun}。`))),
        h(CDBPager, { page, pages, onPage: setPage }))
    }

    const C_PANEL = {
      title: 'C 语言学习内容',
      tabs: C_TABS,
      moduleMap: C_MODULE_TAB,
      apiBase: `${API}/cdb`,
      noun: '库函数',
    }
    const CPP_PANEL = {
      title: 'C++ 学习内容',
      tabs: CPP_TABS,
      moduleMap: CPP_MODULE_TAB,
      apiBase: `${API}/cppdb`,
      noun: '标准库条目',
    }
    const PY_PANEL = {
      title: 'Python 学习内容',
      tabs: PY_TABS,
      moduleMap: PY_MODULE_TAB,
      apiBase: `${API}/pydb`,
      noun: '标准库条目',
    }
    const JAVA_PANEL = {
      title: 'Java 学习内容',
      tabs: JAVA_TABS,
      moduleMap: JAVA_MODULE_TAB,
      apiBase: `${API}/javadb`,
      noun: '标准库条目',
    }
    const GO_PANEL = {
      title: 'Go 学习内容',
      tabs: GO_TABS,
      moduleMap: GO_MODULE_TAB,
      apiBase: `${API}/godb`,
      noun: '标准库条目',
    }

    function CLanguagePanel(props) {
      useStyleOnce()
      const config = props?.config || C_PANEL
      const { tabs, moduleMap, apiBase, noun, title } = config
      const initial = props?.initialTab || moduleMap[props?.moduleId] || 'basics'
      const [tab, setTab] = useState(tabs.some((item) => item.id === initial) ? initial : 'basics')
      return h('div', { className: 'ds-col' },
        h('div', { className: 'ds-row' },
          h('div', { className: 'ds-card-title' }, title),
          h('span', { className: 'ds-hint' }, '选择一个子模块')),
        h('div', { className: 'ds-cdb-tabs', role: 'tablist' },
          tabs.map((item) => h('button', {
            key: item.id,
            type: 'button',
            role: 'tab',
            'aria-selected': tab === item.id,
            className: 'ds-cdb-tab' + (tab === item.id ? ' is-active' : ''),
            onClick: () => setTab(item.id),
          },
            h('span', { className: 'ds-cdb-tab-title' }, item.label),
            h('span', { className: 'ds-cdb-tab-hint' }, item.hint)))),
        tab === 'basics'
          ? h(CBasicsView, { apiBase })
          : tab === 'problems'
            ? h(CProblemsView, { apiBase })
            : h(CLibraryView, { apiBase, noun }))
    }

    function CppLanguagePanel(props) {
      return h(CLanguagePanel, { ...props, config: CPP_PANEL })
    }

    function PyLanguagePanel(props) {
      return h(CLanguagePanel, { ...props, config: PY_PANEL })
    }

    function JavaLanguagePanel(props) {
      return h(CLanguagePanel, { ...props, config: JAVA_PANEL })
    }

    function GoLanguagePanel(props) {
      return h(CLanguagePanel, { ...props, config: GO_PANEL })
    }

    const MATH_LEVELS = ['', '基础', '提高', '综合']
    const MATH_STATUS = [
      { id: '', label: '全部' },
      { id: 'todo', label: '未做' },
      { id: 'done', label: '已做' },
      { id: 'starred', label: '收藏' },
    ]

    function MathProblemsView({ apiBase = `${API}/mathdb`, noun = '习题' } = {}) {
      const [rows, setRows] = useState([])
      const [stats, setStats] = useState(null)
      const [facets, setFacets] = useState({ chapters: [], levels: [], types: [] })
      const [total, setTotal] = useState(0)
      const [page, setPage] = useState(1)
      const [pages, setPages] = useState(1)
      const [queryInput, setQueryInput] = useState('')
      const [query, setQuery] = useState('')
      const [chapter, setChapter] = useState('')
      const [level, setLevel] = useState('')
      const [type, setType] = useState('')
      const [status, setStatus] = useState('')
      const [selectedId, setSelectedId] = useState('')
      const [problem, setProblem] = useState(null)
      const [showHint, setShowHint] = useState(false)
      const [showAnswer, setShowAnswer] = useState(false)
      const [loading, setLoading] = useState(true)
      const [busy, setBusy] = useState('')
      const [err, setErr] = useState('')

      useEffect(() => {
        let alive = true
        setLoading(true)
        const params = new URLSearchParams({ page: String(page), pageSize: '20' })
        if (query) params.set('q', query)
        if (chapter) params.set('chapter', chapter)
        if (level) params.set('level', level)
        if (type) params.set('type', type)
        if (status) params.set('status', status)
        jsonFetch(`${apiBase}/problems?${params.toString()}`)
          .then((data) => {
            if (!alive) return
            const list = data.problems || []
            setRows(list)
            setStats(data.stats || null)
            setFacets(data.facets || { chapters: [], levels: [], types: [] })
            setTotal(data.total || 0)
            setPages(data.pages || 1)
            setSelectedId((prev) => (list.some((item) => item.id === prev) ? prev : (list[0]?.id || '')))
            setErr('')
          })
          .catch((e) => { if (alive) setErr(`读取${noun}失败：${e.message}`) })
          .finally(() => { if (alive) setLoading(false) })
        return () => { alive = false }
      }, [query, chapter, level, type, status, page, apiBase])

      useEffect(() => {
        if (!selectedId) { setProblem(null); return undefined }
        let alive = true
        setShowHint(false)
        setShowAnswer(false)
        jsonFetch(`${apiBase}/problem?id=${encodeURIComponent(selectedId)}`)
          .then((data) => { if (alive) { setProblem(data.problem); setErr('') } })
          .catch((e) => { if (alive) setErr(`读取${noun}失败：${e.message}`) })
        return () => { alive = false }
      }, [selectedId, apiBase])

      const applySearch = (event) => {
        if (event) event.preventDefault()
        setPage(1)
        setQuery(queryInput.trim())
      }

      const patchProgress = async (patch) => {
        if (!problem) return
        setBusy('progress')
        setErr('')
        try {
          const data = await jsonFetch(`${apiBase}/problem/progress`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ id: problem.id, ...patch }),
          })
          setProblem((prev) => (prev ? { ...prev, progress: data.progress } : prev))
          setRows((prev) => prev.map((item) => (
            item.id === problem.id ? { ...item, progress: data.progress } : item
          )))
          if (data.stats) setStats(data.stats)
        } catch (e) {
          setErr(`更新进度失败：${e.message}`)
        } finally {
          setBusy('')
        }
      }

      const index = rows.findIndex((item) => item.id === selectedId)
      const done = problem?.progress?.status === 'done'
      const starred = problem?.progress?.star === true
      const percent = stats?.total ? Math.round((stats.done / stats.total) * 100) : 0

      return h('div', { className: 'ds-col' },
        err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,
        h('div', { className: 'ds-math-prob-head' },
          h('div', { className: 'ds-row' },
            h('form', { className: 'ds-search', onSubmit: applySearch },
              h('input', {
                className: 'ds-input',
                value: queryInput,
                placeholder: '搜索题目、知识点或来源',
                onChange: (event) => setQueryInput(event.target.value),
              })),
            h('button', { type: 'button', className: 'ds-btn ds-btn2', onClick: applySearch }, '搜索'),
            h('span', { className: 'ds-hint' }, `筛选出 ${total} 题`),
            h('span', { className: 'ds-spacer' }),
            stats ? h('span', { className: 'ds-hint' }, `已做 ${stats.done} / ${stats.total} 题`) : null),
          stats
            ? h('div', {
                className: 'ds-math-task-progress ds-math-prob-progress',
                role: 'progressbar',
                'aria-valuemin': 0,
                'aria-valuemax': stats.total,
                'aria-valuenow': stats.done,
              }, h('i', {
                className: stats.done === stats.total ? 'is-done' : '',
                style: { width: `${percent}%` },
              }))
            : null),
        h('div', { className: 'ds-math-filters' },
          h('select', {
            className: 'ds-select',
            value: chapter,
            onChange: (event) => { setPage(1); setChapter(event.target.value) },
          },
            h('option', { value: '' }, '全部章节'),
            (facets.chapters || []).map((item) => h('option', {
              key: item.id,
              value: item.id,
            }, `${item.title}（${item.total}）`))),
          h('select', {
            className: 'ds-select',
            value: type,
            onChange: (event) => { setPage(1); setType(event.target.value) },
          },
            h('option', { value: '' }, '全部题型'),
            (facets.types || []).map((item) => h('option', {
              key: item.name,
              value: item.name,
            }, `${item.name}（${item.count}）`))),
          h('div', { className: 'ds-chipbar is-wrap' },
            MATH_LEVELS.map((item) => h('button', {
              key: item || 'all',
              type: 'button',
              className: 'ds-chip' + (level === item ? ' is-on' : ''),
              onClick: () => { setPage(1); setLevel(item) },
            }, item || '全部难度')),
            h('span', { className: 'ds-math-chip-sep', 'aria-hidden': true }),
            MATH_STATUS.map((item) => h('button', {
              key: 'status-' + (item.id || 'all'),
              type: 'button',
              className: 'ds-chip' + (status === item.id ? ' is-on' : ''),
              onClick: () => { setPage(1); setStatus(item.id) },
            }, item.label)))),
        h('div', { className: 'ds-cdb' },
          h('div', { className: 'ds-card ds-cdb-list' },
            h('div', { className: 'ds-cdb-side' },
              loading && !rows.length
                ? h('div', { className: 'ds-empty' }, `正在读取${noun}…`)
                : rows.length
                  ? rows.map((item) => h('button', {
                      key: item.id,
                      type: 'button',
                      className: 'ds-cdb-item ds-math-prob-item' + (item.id === selectedId ? ' is-active' : ''),
                      onClick: () => setSelectedId(item.id),
                    },
                      h('span', { className: 'ds-math-prob-item-top' },
                        h('span', { className: 'ds-math-level' }, item.level),
                        h('span', { className: 'ds-cdb-tag' }, item.type),
                        item.progress?.star ? h('span', { className: 'ds-math-star', title: '已收藏' }, '★') : null,
                        h('span', { className: 'ds-spacer' }),
                        item.progress?.status === 'done'
                          ? h('span', { className: 'ds-status is-mastered' }, '已做')
                          : null),
                      h('span', { className: 'ds-math-prob-item-q', style: { display: 'block', whiteSpace: 'normal' } }, h(MathText, { text: item.question })),
                      h('span', { className: 'ds-cdb-item-meta' },
                        `${item.chapterTitle}${item.sectionTitle ? ' · ' + item.sectionTitle : ''}`)))
                  : h('div', { className: 'ds-empty' }, '没有匹配的习题'))),
          h('div', { key: `problem-${selectedId || 'empty'}`, className: 'ds-card ds-cdb-body ds-math-prob-detail' },
            problem
              ? [
                  h('div', { key: 'head', className: 'ds-row' },
                    h('span', { className: 'ds-math-level' }, problem.level),
                    h('span', { className: 'ds-cdb-tag' }, problem.type),
                    h('span', { className: 'ds-hint ds-math-prob-source' },
                      `${problem.chapterTitle}${problem.sectionTitle ? ' · ' + problem.sectionTitle : ''}`),
                    h('span', { className: 'ds-spacer' }),
                    h('button', {
                      type: 'button',
                      className: 'ds-btn3',
                      disabled: index <= 0,
                      onClick: () => setSelectedId(rows[index - 1].id),
                    }, '上一题'),
                    h('button', {
                      type: 'button',
                      className: 'ds-btn3',
                      disabled: index < 0 || index >= rows.length - 1,
                      onClick: () => setSelectedId(rows[index + 1].id),
                    }, '下一题')),
                  h('p', { key: 'question', className: 'ds-math-prob-question', style: { whiteSpace: 'normal' } }, h(MathText, { text: problem.question })),
                  h('div', { key: 'actions', className: 'ds-row' },
                    h('button', {
                      type: 'button',
                      className: 'ds-btn3',
                      onClick: () => setShowHint((value) => !value),
                    }, showHint ? '收起提示' : '查看提示'),
                    h('button', {
                      type: 'button',
                      className: 'ds-btn3',
                      onClick: () => setShowAnswer((value) => !value),
                    }, showAnswer ? '收起答案' : '查看答案'),
                    h('span', { className: 'ds-spacer' }),
                    h('button', {
                      type: 'button',
                      className: 'ds-btn3',
                      disabled: busy === 'progress',
                      onClick: () => patchProgress({ status: done ? 'todo' : 'done' }),
                    }, done ? '标记未做' : '标记已做'),
                    h('button', {
                      type: 'button',
                      className: 'ds-btn3',
                      disabled: busy === 'progress',
                      onClick: () => patchProgress({ star: !starred }),
                    }, starred ? '取消收藏' : '收藏')),
                  showHint && problem.hint
                    ? h('div', { key: 'hint', className: 'ds-msg' }, '提示：', h(MathText, { text: problem.hint }))
                    : null,
                  showAnswer
                    ? h('div', { key: 'answer', className: 'ds-math-answer' },
                        h('div', { className: 'ds-label' }, '答案'),
                        h('p', { className: 'ds-cdb-p' }, h(MathText, { text: problem.answer })))
                    : null,
                  showAnswer && problem.analysis?.length
                    ? h('div', { key: 'analysis', className: 'ds-math-analysis' },
                        h('div', { className: 'ds-label' }, '详细解析'),
                        ...problem.analysis.map((step, stepIndex) => h('div', {
                          key: `analysis-${stepIndex}`,
                          className: 'ds-math-step',
                        },
                          h('span', { className: 'ds-math-step-no' }, String(stepIndex + 1)),
                          h('span', { className: 'ds-math-step-text' }, h(MathText, { text: step })))))
                    : null,
                  problem.tags?.length
                    ? h('div', { key: 'tags', className: 'ds-cdb-tags' },
                        problem.tags.map((tag) => h('span', { key: tag, className: 'ds-cdb-tag' }, tag)))
                    : null,
                  h('p', { key: 'source', className: 'ds-hint' }, `来源：${problem.source}`),
                ]
              : h('div', { className: 'ds-empty' }, `从左侧选择一道${noun}。`))),
        h(CDBPager, { page, pages, onPage: setPage }))
    }

    function MathPanel({
      moduleId = 'higher-math',
      subject = 'math',
      apiBase = `${API}/mathdb`,
      title = '高等数学系统学习',
      hint = '章节任务 · 知识框架 · 配套练习',
      problemApiBase = '',
      problemHint = '',
      labels = {},
    } = {}) {
      useStyleOnce()
      const [tab, setTab] = useState('basics')
      const [tasks, setTasks] = useState([])
      const [busy, setBusy] = useState('')
      const [err, setErr] = useState('')

      useEffect(() => {
        let alive = true
        jsonFetch(`${API}/overview?subject=${encodeURIComponent(subject)}`)
          .then((data) => {
            if (!alive) return
            const module = (data.modules || []).find((item) => item.id === moduleId)
            setTasks(module?.tasks || [])
          })
          .catch((e) => { if (alive) setErr(`读取学习任务失败：${e.message}`) })
        return () => { alive = false }
      }, [moduleId, subject])

      const toggleTask = async (task) => {
        setBusy(task.id)
        setErr('')
        try {
          await jsonFetch(`${API}/progress`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              subject,
              module: moduleId,
              task: task.id,
              done: !task.done,
            }),
          })
          setTasks((prev) => prev.map((item) => (
            item.id === task.id ? { ...item, done: !item.done } : item
          )))
        } catch (e) {
          setErr(`更新学习任务失败：${e.message}`)
        } finally {
          setBusy('')
        }
      }

      const done = tasks.filter((item) => item.done).length
      const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0
      const basics = h(CBasicsView, { apiBase, labels })

      return h('div', { className: 'ds-col' },
        err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,
        h('div', { className: 'ds-row' },
          h('div', { className: 'ds-card-title' }, title),
          h('span', { className: 'ds-hint' }, tab === 'problems' ? (problemHint || hint) : hint),
          problemApiBase ? h('span', { className: 'ds-spacer' }) : null,
          problemApiBase
            ? h('div', { className: 'ds-math-tabs', role: 'tablist' },
                [{ id: 'basics', label: '系统学习' }, { id: 'problems', label: '习题' }].map((item) => h('button', {
                  key: item.id,
                  type: 'button',
                  role: 'tab',
                  'aria-selected': tab === item.id,
                  className: 'ds-math-tab' + (tab === item.id ? ' is-active' : ''),
                  onClick: () => setTab(item.id),
                }, item.label)))
            : null),
        problemApiBase && tab === 'problems'
          ? h(MathProblemsView, { apiBase: problemApiBase, noun: '习题' })
          : tasks.length
          ? h('div', { className: 'ds-math-layout' },
              h('aside', { className: 'ds-card ds-math-tasks' },
                h('div', { className: 'ds-math-tasks-head' },
                  h('div', { className: 'ds-card-title' }, '学习任务'),
                  h('span', { className: 'ds-math-task-count' }, `${done}/${tasks.length}`)),
                h('div', {
                  className: 'ds-math-task-progress',
                  role: 'progressbar',
                  'aria-valuemin': 0,
                  'aria-valuemax': tasks.length,
                  'aria-valuenow': done,
                }, h('i', {
                  className: done === tasks.length ? 'is-done' : '',
                  style: { width: `${percent}%` },
                })),
                h('div', { className: 'ds-math-task-list' },
                  tasks.map((task) => h('label', {
                    key: task.id,
                    className: 'ds-math-task' + (task.done ? ' is-done' : ''),
                  },
                    h('input', {
                      type: 'checkbox',
                      checked: !!task.done,
                      disabled: busy === task.id,
                      onChange: () => toggleTask(task),
                    }),
                    h('span', null, task.title)))),
                h('div', { className: 'ds-hint ds-math-task-note' }, '勾选后自动保存')),
              h('div', { className: 'ds-math-main' }, basics))
          : basics)
    }

    function HigherMathPanel() {
      return h(MathPanel, {
        moduleId: 'higher-math',
        apiBase: `${API}/mathdb`,
        title: '高等数学系统学习',
        hint: '章节任务 · 公式速查 · 配套练习',
        problemApiBase: `${API}/mathdb`,
        problemHint: '章节练习 + 教材参考题',
      })
    }

    function LinearAlgebraPanel() {
      return h(MathPanel, {
        moduleId: 'linear-algebra',
        apiBase: `${API}/lineardb`,
        title: '线性代数系统学习',
        hint: '章节任务 · 知识框架 · 配套练习',
        problemApiBase: `${API}/lineardb`,
        problemHint: '章节练习 + 教材参考题',
      })
    }

    function XiGaiPanel() {
      return h(MathPanel, {
        moduleId: 'xi-gai',
        subject: 'politics',
        apiBase: `${API}/politicsdb`,
        title: '习概系统学习',
        hint: '导论 + 17 章 · 核心表述 · 材料分析',
        labels: {
          outline: '本章知识框架',
          examPoints: '常见考点',
          keypoints: '核心表述',
          examples: '材料分析',
          exercises: '课后思考',
          pitfalls: '易错点',
        },
      })
    }

    function VocabularyPanel() {
      useStyleOnce()
      const [books, setBooks] = useState([])
      const [bookId, setBookId] = useState(() => {
        try { return localStorage.getItem(VOCAB_BOOK_KEY) || '' } catch { return '' }
      })
      const [stats, setStats] = useState(null)
      const [words, setWords] = useState([])
      const [total, setTotal] = useState(0)
      const [page, setPage] = useState(1)
      const [pages, setPages] = useState(1)
      const [queryInput, setQueryInput] = useState('')
      const [query, setQuery] = useState('')
      const [letter, setLetter] = useState('')
      const [status, setStatus] = useState('')
      const [order, setOrder] = useState('asc')
      const [seed, setSeed] = useState('')
      const [selected, setSelected] = useState(null)
      const [loading, setLoading] = useState(true)
      const [busy, setBusy] = useState('')
      const [err, setErr] = useState('')
      const [msg, setMsg] = useState('')
      const [playing, setPlaying] = useState('')

      useEffect(() => () => stopPlayback(), [])

      useEffect(() => {
        if (!msg) return undefined
        const timer = setTimeout(() => setMsg(''), 2200)
        return () => clearTimeout(timer)
      }, [msg])

      useEffect(() => {
        let alive = true
        ;(async () => {
          try {
            const data = await jsonFetch(`${API}/vocab/books`)
            if (!alive) return
            const list = data.books || []
            setBooks(list)
            setBookId((prev) => (list.some((book) => book.id === prev) ? prev : (list[0]?.id || '')))
          } catch (e) {
            if (alive) { setErr(`读取词库失败：${e.message}`); setLoading(false) }
          }
        })()
        return () => { alive = false }
      }, [])

      // 切换词库：记住选择，并清空筛选与当前词
      useEffect(() => {
        if (!bookId) return
        try { localStorage.setItem(VOCAB_BOOK_KEY, bookId) } catch {}
        stopPlayback()
        setPlaying('')
        setPage(1)
        setQuery('')
        setQueryInput('')
        setLetter('')
        setStatus('')
        setOrder('asc')
        setSeed('')
        setSelected(null)
      }, [bookId])

      const loadStats = useCallback(async () => {
        if (!bookId) return
        try {
          const data = await jsonFetch(`${API}/vocab/stats?book=${encodeURIComponent(bookId)}`)
          setStats(data.stats)
        } catch (e) {
          setErr(`读取词库统计失败：${e.message}`)
        }
      }, [bookId])

      useEffect(() => { loadStats() }, [loadStats])

      useEffect(() => {
        if (!bookId) return
        let alive = true
        setLoading(true)
        setErr('')
        const params = new URLSearchParams({ book: bookId, page: String(page), pageSize: '50' })
        if (query) params.set('q', query)
        if (letter) params.set('letter', letter)
        if (status) params.set('status', status)
        if (order) params.set('order', order)
        if (order === 'random' && seed) params.set('seed', seed)
        jsonFetch(`${API}/vocab/words?${params.toString()}`)
          .then((data) => {
            if (!alive) return
            setWords(data.words || [])
            setTotal(data.total || 0)
            setPages(data.pages || 1)
            if (data.page && data.page !== page) setPage(data.page)
          })
          .catch((e) => { if (alive) setErr(`读取词条失败：${e.message}`) })
          .finally(() => { if (alive) setLoading(false) })
        return () => { alive = false }
      }, [bookId, query, letter, status, page, order, seed])

      const openWord = async (name) => {
        setBusy('word')
        setErr('')
        try {
          const data = await jsonFetch(`${API}/vocab/word?book=${encodeURIComponent(bookId)}&w=${encodeURIComponent(name)}`)
          setSelected(data.word)
        } catch (e) {
          setErr(`读取词条失败：${e.message}`)
        } finally {
          setBusy('')
        }
      }

      // 右侧空状态里的「随机看一个」：从当前页结果里抽一个，不额外请求列表。
      const openRandom = () => {
        if (!words.length) return
        const pick = words[Math.floor(Math.random() * words.length)]
        if (pick?.w) openWord(pick.w)
      }

      const playWord = (item, accent) => {
        const name = item?.w
        if (!name || !bookId) return
        const key = `${name}:${accent}`

        if (playing === key) {
          stopPlayback()
          setPlaying('')
          return
        }

        stopPlayback()
        setPlaying(key)

        let audio = null
        let finished = false
        const done = () => {
          if (finished) return
          finished = true
          if (activeAudio === audio) activeAudio = null
          setPlaying((prev) => (prev === key ? '' : prev))
        }

        const fallback = () => {
          if (finished) return
          done()
          speakFallback(name, accent, () => {})
        }

        try {
          const url = `${API}/vocab/audio?book=${encodeURIComponent(bookId)}`
            + `&w=${encodeURIComponent(name)}&accent=${encodeURIComponent(accent)}`
          audio = new Audio(url)
          activeAudio = audio
          audio.onended = done
          audio.onerror = fallback
          const started = audio.play()
          if (started && typeof started.catch === 'function') started.catch(fallback)
        } catch {
          fallback()
        }
      }

      const statusOf = (item) => item?.status || item?.progress?.status || 'new'
      const starredOf = (item) => Boolean(item?.star ?? item?.progress?.star)

      const patchWord = async (item, patch) => {
        if (!item || !bookId) return
        const name = item.w
        setBusy(`mark:${name}`)
        setErr('')
        try {
          const data = await jsonFetch(`${API}/vocab/progress`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ book: bookId, word: name, ...patch }),
          })
          const progress = data.progress
          setStats(data.stats)
          setWords((prev) => prev.map((word) => (
            word.w === name ? { ...word, status: progress.status, star: progress.star } : word
          )))
          setSelected((prev) => (prev && prev.w === name ? { ...prev, progress } : prev))
          setMsg(`已更新：${name}`)
        } catch (e) {
          setErr(`更新失败：${e.message}`)
        } finally {
          setBusy('')
        }
      }

      const applySearch = (event) => {
        if (event) event.preventDefault()
        setPage(1)
        setQuery(queryInput.trim())
      }

      const clearSearch = () => {
        setQuery('')
        setQueryInput('')
        setPage(1)
      }

      // 正序 = A-Z；乱序 = 固定种子洗牌，翻页不会重复或遗漏。
      // 已在乱序状态下再次点击「乱序版」会生成新种子，相当于重新打乱。
      const switchOrder = (next) => {
        if (next === 'random') {
          setSeed(`${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`)
        } else {
          setSeed('')
        }
        setOrder(next)
        setPage(1)
      }

      const selectedStatus = statusOf(selected)
      const selectedStar = starredOf(selected)

      return h('div', { className: 'ds-col' },
        h('div', { className: 'ds-books' },
          books.map((book) =>
            h('button', {
              key: book.id,
              type: 'button',
              className: 'ds-book' + (book.id === bookId ? ' is-active' : ''),
              onClick: () => setBookId(book.id),
              title: book.description,
            }, book.name.replace(/（[^）]*）$/, ''), h('span', { className: 'ds-book-count' }, book.count)))),

        stats
          ? h('div', { className: 'ds-stats' },
              h('span', { className: 'ds-stat' }, '总词数 ', h('b', null, stats.total)),
              h('span', { className: 'ds-stat' }, '未学 ', h('b', null, stats.new)),
              h('span', { className: 'ds-stat' }, '学习中 ', h('b', null, stats.learning)),
              h('span', { className: 'ds-stat' }, '已掌握 ', h('b', null, stats.mastered)),
              h('span', { className: 'ds-stat' }, '收藏 ', h('b', null, stats.starred)))
          : null,

        msg ? h('div', { className: 'ds-msg' }, msg) : null,
        err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,

        h('div', { className: 'ds-vocab' },
          h('div', { className: 'ds-card ds-vocab-list-card' },
            h('div', { className: 'ds-row' },
              h('div', { className: 'ds-card-title' }, '词库浏览'),
              h('span', { className: 'ds-badge' }, `${total} 词`),
              h('span', { className: 'ds-spacer' }),
              loading ? h('span', { className: 'ds-hint' }, '读取中…') : null,
              h('span', { className: 'ds-hint' },
                order === 'asc' ? '正序 A-Z' : order === 'random' ? '乱序' : '词库顺序')),

            h('form', { className: 'ds-row', onSubmit: applySearch },
              h('div', { className: 'ds-search' },
                h('svg', {
                  className: 'ds-search-icon',
                  width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true',
                },
                  h('circle', { cx: 11, cy: 11, r: 7, stroke: 'currentColor', strokeWidth: 2 }),
                  h('path', { d: 'M16.5 16.5 21 21', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' })),
                h('input', {
                  className: 'ds-input',
                  type: 'search',
                  placeholder: '搜索英文单词或中文释义',
                  value: queryInput,
                  onChange: (e) => setQueryInput(e.target.value),
                  'aria-label': '搜索单词',
                })),
              h('button', { className: 'ds-btn', type: 'submit' }, '搜索'),
              query ? h('button', { className: 'ds-btn ds-btn2', type: 'button', onClick: clearSearch }, '清除') : null),

            h('div', { className: 'ds-filters' },
              h('div', { className: 'ds-filter', role: 'group', 'aria-label': '排序方式' },
              h('span', { className: 'ds-filter-label' }, '排序'),
              h('div', { className: 'ds-chipbar' },
                h('button', {
                  type: 'button',
                  className: 'ds-chip' + (order === 'asc' ? ' is-on' : ''),
                  title: '按英文单词 A-Z 正序排列',
                  onClick: () => switchOrder('asc'),
                }, '正序版'),
                h('button', {
                  type: 'button',
                  className: 'ds-chip' + (order === 'random' ? ' is-on' : ''),
                  title: order === 'random' ? '点击重新打乱' : '随机顺序；翻页不会重复或遗漏',
                  onClick: () => switchOrder('random'),
                }, order === 'random' ? '乱序版 ↻' : '乱序版'))),

            h('div', { className: 'ds-filter', role: 'group', 'aria-label': '按学习状态筛选' },
              h('span', { className: 'ds-filter-label' }, '状态'),
              h('div', { className: 'ds-chipbar' },
                STATUS_FILTERS.map((item) =>
                  h('button', {
                    key: item.id || 'all',
                    type: 'button',
                    className: 'ds-chip' + (status === item.id ? ' is-on' : ''),
                    onClick: () => { setStatus(item.id); setPage(1) },
                  }, item.label)))),

            h('div', { className: 'ds-filter', role: 'group', 'aria-label': '按首字母筛选' },
              h('span', { className: 'ds-filter-label' }, '首字母'),
              h('div', { className: 'ds-chipbar is-wrap' },
                h('button', {
                  type: 'button',
                  className: 'ds-chip' + (!letter ? ' is-on' : ''),
                  onClick: () => { setLetter(''); setPage(1) },
                }, '全部'),
                LETTERS.map((item) =>
                  h('button', {
                    key: item,
                    type: 'button',
                    className: 'ds-chip' + (letter === item ? ' is-on' : ''),
                    onClick: () => { setLetter(item); setPage(1) },
                  }, item))))),

            loading && !words.length
              ? h('div', { className: 'ds-skeleton', 'aria-label': '正在读取词库' },
                  [0, 1, 2, 3, 4, 5].map((item) =>
                    h('div', { key: item, className: 'ds-sk' + (item % 3 === 1 ? ' is-sm' : '') })))
              : words.length
                ? h('div', { className: 'ds-word-list' },
                    words.map((word) =>
                      h('div', { key: word.w, className: 'ds-word-row' },
                        h('button', {
                          type: 'button',
                          className: 'ds-word' + (selected?.w === word.w ? ' is-active' : ''),
                          onClick: () => openWord(word.w),
                          title: (word.t || []).join('；'),
                        },
                          h('span', { className: 'ds-word-main' },
                            h('span', { className: 'ds-word-name' }, word.w),
                            h('span', { className: 'ds-word-phone' }, word.p ? `/${word.p}/` : '')),
                          h('span', { className: 'ds-word-trans' }, (word.t || []).join('；')),
                          word.status === 'new'
                            ? h('span', {
                                className: 'ds-status-dot is-' + word.status,
                                title: statusLabel(word.status),
                                'aria-label': statusLabel(word.status),
                              })
                            : h('span', {
                                className: 'ds-status is-' + word.status,
                                title: statusLabel(word.status),
                              }, statusLabel(word.status))),
                        h('button', {
                          type: 'button',
                          className: 'ds-speak-btn' + (playing === `${word.w}:us` ? ' is-on' : ''),
                          title: playing === `${word.w}:us` ? '停止播放美音' : '播放美音',
                          'aria-label': `${word.w} 美音发音`,
                          onClick: () => playWord(word, 'us'),
                        }, playing === `${word.w}:us` ? '■' : '♪'),
                        h('button', {
                          type: 'button',
                          className: 'ds-star-btn' + (word.star ? ' is-on' : ''),
                          title: word.star ? '取消收藏' : '收藏',
                          onClick: () => patchWord(word, { star: !word.star }),
                        }, word.star ? '★' : '☆'))))
                : h('div', { className: 'ds-empty' },
                    query ? '没有匹配的单词，换个关键词试试。' : '这个筛选下没有单词。'),

            h('div', { className: 'ds-pager' },
              h('button', {
                className: 'ds-btn ds-btn2',
                type: 'button',
                disabled: page <= 1 || loading,
                onClick: () => setPage((value) => Math.max(1, value - 1)),
              }, '上一页'),
              h('span', { className: 'ds-hint' }, `第 ${page} / ${pages} 页 · 共 ${total} 词`),
              h('button', {
                className: 'ds-btn ds-btn2',
                type: 'button',
                disabled: page >= pages || loading,
                onClick: () => setPage((value) => Math.min(pages, value + 1)),
              }, '下一页'))),

          h('div', { className: 'ds-vocab-side' },
            h('div', { className: 'ds-card ds-detail-card' },
            selected
              ? h('div', { className: 'ds-col' },
                  h('div', { className: 'ds-detail-kicker' }, 'WORD DETAIL'),
                  h('div', { className: 'ds-word-title' },
                    h('h3', null, selected.w),
                    selected.p ? h('span', { className: 'ds-phone' }, `/${selected.p}/`) : null,
                    h('span', { className: 'ds-badge' }, statusLabel(selectedStatus))),
                  h('div', { className: 'ds-detail-toolbar' },
                    h('button', {
                      type: 'button',
                      className: 'ds-action' + (playing === `${selected.w}:us` ? ' is-on' : ''),
                      title: '播放美式发音',
                      onClick: () => playWord(selected, 'us'),
                    }, playing === `${selected.w}:us` ? '■ 美音' : '♪ 美音'),
                    h('button', {
                      type: 'button',
                      className: 'ds-action' + (playing === `${selected.w}:uk` ? ' is-on' : ''),
                      title: '播放英式发音',
                      onClick: () => playWord(selected, 'uk'),
                    }, playing === `${selected.w}:uk` ? '■ 英音' : '♪ 英音'),
                    h('span', { className: 'ds-spacer' }),
                    h('button', {
                      type: 'button',
                      className: 'ds-action' + (selectedStar ? ' is-on' : ''),
                      disabled: Boolean(busy),
                      onClick: () => patchWord(selected, { star: !selectedStar }),
                    }, selectedStar ? '★ 已收藏' : '☆ 收藏')),
                  h('div', { className: 'ds-trans-list' },
                    (selected.t || []).map((line, index) => h('div', { key: index }, line))),
                  selected.e?.en
                    ? h('div', { className: 'ds-example' },
                        h('p', { className: 'en' }, selected.e.en),
                        selected.e.zh ? h('p', { className: 'zh' }, selected.e.zh) : null)
                    : null,
                  selected.ph?.length
                    ? h('div', { className: 'ds-col' },
                        h('div', { className: 'ds-label' }, '常用短语'),
                        selected.ph.map((phrase, index) =>
                          h('div', { key: index, className: 'ds-phrase' }, `${phrase.en}  ${phrase.zh || ''}`)))
                    : null,
                  h('div', { className: 'ds-actions' },
                    h('span', { className: 'ds-hint', style: { alignSelf: 'center' } }, '学习状态'),
                    STATUS_ACTIONS.map((item) =>
                      h('button', {
                        key: item.id,
                        type: 'button',
                        className: 'ds-action' + (selectedStatus === item.id ? ' is-on' : ''),
                        disabled: Boolean(busy),
                        onClick: () => patchWord(selected, { status: item.id }),
                      }, item.label))),
                  h('div', { className: 'ds-meta' },
                    `${selected.book?.name || ''}${selected.r ? ' · 词频序 ' + selected.r : ''}`))
              : h('div', { className: 'ds-insert' },
                  h('div', { className: 'ds-insert-mark' }, 'Aa'),
                  h('div', { className: 'ds-insert-title' }, '选一个单词开始'),
                  h('div', { className: 'ds-insert-text' },
                    '查看音标、词性释义、例句和常用短语，并标记学习状态。'),
                  h('button', {
                    type: 'button',
                    className: 'ds-btn ds-btn2',
                    disabled: !words.length || Boolean(busy),
                    onClick: openRandom,
                  }, '随机看一个'))),
          ),
        ),

        h('div', { className: 'ds-card ds-side-tip ds-side-tip-wide' },
          h('div', { className: 'ds-card-title' }, '学习建议'),
          h('div', { className: 'ds-tip-row' }, '每天 20 个新词，先读例句再标记状态'),
          h('div', { className: 'ds-tip-row' }, '收藏词可在「收藏」筛选里集中复习'),
          h('div', { className: 'ds-tip-row' }, '乱序模式使用固定种子，翻页不重复')),

        h('div', { className: 'ds-hint' },
          books.length
            ? `${books.map((item) => `${item.name.replace(/（[^）]*）$/, '')} ${item.count} 词`).join(' · ')}；六级词库按大纲收录并包含四级基础词，与四级词书存在重叠，不是互斥的两本书。`
            : '六级词库按大纲收录并包含四级基础词。'),
        h('div', { className: 'ds-hint' },
          '词库数据来自公开词典项目 ECDICT（cet6 标签）与 kajweb/dict，仅供个人学习使用；学习状态保存在 ~/.dsh/study/vocab-progress.json。'),
      )
    }

    /* ── 语法数据库 ─────────────────────────────────────────────────────── */

    function GrammarPanel() {
      useStyleOnce()
      const [catalog, setCatalog] = useState(null)
      const [stats, setStats] = useState(null)
      const [topics, setTopics] = useState([])
      const [total, setTotal] = useState(0)
      const [queryInput, setQueryInput] = useState('')
      const [query, setQuery] = useState('')
      const [category, setCategory] = useState('')
      const [level, setLevel] = useState('')
      const [status, setStatus] = useState('')
      const [selectedId, setSelectedId] = useState('')
      const [topic, setTopic] = useState(null)
      const [loading, setLoading] = useState(true)
      const [loadingTopic, setLoadingTopic] = useState(false)
      const [busy, setBusy] = useState('')
      const [err, setErr] = useState('')
      const [msg, setMsg] = useState('')

      useEffect(() => {
        if (!msg) return undefined
        const timer = setTimeout(() => setMsg(''), 2200)
        return () => clearTimeout(timer)
      }, [msg])

      useEffect(() => {
        let alive = true
        ;(async () => {
          try {
            const data = await jsonFetch(`${API}/grammar/stats`)
            if (!alive) return
            setCatalog(data.catalog)
            setStats(data.stats)
          } catch (e) {
            if (alive) setErr(`读取语法数据库失败：${e.message}`)
          }
        })()
        return () => { alive = false }
      }, [])

      useEffect(() => {
        let alive = true
        setLoading(true)
        ;(async () => {
          const params = new URLSearchParams()
          if (query) params.set('q', query)
          if (category) params.set('category', category)
          if (level) params.set('level', level)
          if (status) params.set('status', status)
          params.set('pageSize', '200')
          try {
            const data = await jsonFetch(`${API}/grammar/topics?${params.toString()}`)
            if (!alive) return
            const list = data.topics || []
            setCatalog(data.catalog)
            setTopics(list)
            setTotal(data.total || 0)
            setSelectedId((prev) => (list.some((item) => item.id === prev) ? prev : (list[0]?.id || '')))
            setLoading(false)
          } catch (e) {
            if (alive) { setErr(`读取语法专题失败：${e.message}`); setLoading(false) }
          }
        })()
        return () => { alive = false }
      }, [query, category, level, status])

      useEffect(() => {
        if (!selectedId) { setTopic(null); return undefined }
        let alive = true
        setLoadingTopic(true)
        ;(async () => {
          try {
            const data = await jsonFetch(`${API}/grammar/topic?id=${encodeURIComponent(selectedId)}`)
            if (!alive) return
            setTopic(data.topic)
            setLoadingTopic(false)
          } catch (e) {
            if (alive) { setErr(`读取专题失败：${e.message}`); setLoadingTopic(false) }
          }
        })()
        return () => { alive = false }
      }, [selectedId])

      const applySearch = (event) => {
        if (event) event.preventDefault()
        setQuery(queryInput.trim())
      }

      const patchTopic = async (id, patch, quiet = false) => {
        setBusy(id)
        setErr('')
        try {
          const data = await jsonFetch(`${API}/grammar/progress`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ id, ...patch }),
          })
          setStats(data.stats)
          setTopics((list) => list.map((item) => (
            item.id === id ? { ...item, status: data.progress.status, star: data.progress.star } : item
          )))
          setTopic((current) => (
            current && current.id === id ? { ...current, progress: data.progress } : current
          ))
          if (!quiet) setMsg(patch.star !== undefined ? (patch.star ? '已收藏' : '已取消收藏') : '学习状态已更新')
        } catch (e) {
          setErr(`更新状态失败：${e.message}`)
        } finally {
          setBusy('')
        }
      }

      const selectedStatus = topic?.progress?.status || 'new'
      const selectedStar = topic?.progress?.star === true

      return h('div', { className: 'ds-col' },
        stats
          ? h('div', { className: 'ds-stats' },
              h('span', { className: 'ds-stat' }, '专题 ', h('b', null, stats.total)),
              h('span', { className: 'ds-stat' }, '未学 ', h('b', null, stats.new)),
              h('span', { className: 'ds-stat' }, '学习中 ', h('b', null, stats.learning)),
              h('span', { className: 'ds-stat' }, '已掌握 ', h('b', null, stats.mastered)),
              h('span', { className: 'ds-stat' }, '收藏 ', h('b', null, stats.starred)))
          : null,

        msg ? h('div', { className: 'ds-msg' }, msg) : null,
        err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,

        h('div', { className: 'ds-vocab ds-grammar' },
          h('div', { className: 'ds-card ds-vocab-list-card' },
            h('div', { className: 'ds-row' },
              h('div', { className: 'ds-card-title' }, '语法专题'),
              h('span', { className: 'ds-badge' }, `${total} 个`),
              h('span', { className: 'ds-spacer' }),
              loading ? h('span', { className: 'ds-hint' }, '读取中…') : null,
              h('span', { className: 'ds-hint' }, `${catalog?.categories?.length || 0} 个分类`)),

            h('form', { className: 'ds-row', onSubmit: applySearch },
              h('div', { className: 'ds-search' },
                h('svg', {
                  className: 'ds-search-icon',
                  width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true',
                },
                  h('circle', { cx: 11, cy: 11, r: 7, stroke: 'currentColor', strokeWidth: 2 }),
                  h('path', { d: 'M16.5 16.5 21 21', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' })),
                h('input', {
                  className: 'ds-input',
                  type: 'search',
                  placeholder: '搜索语法点、规则或关键词',
                  value: queryInput,
                  onChange: (e) => setQueryInput(e.target.value),
                  'aria-label': '搜索语法专题',
                })),
              h('button', { className: 'ds-btn', type: 'submit' }, '搜索'),
              query ? h('button', { className: 'ds-btn ds-btn2', type: 'button', onClick: () => { setQuery(''); setQueryInput('') } }, '清除') : null),

            h('div', { className: 'ds-filters' },
              h('div', { className: 'ds-filter', role: 'group', 'aria-label': '按语法分类筛选' },
                h('span', { className: 'ds-filter-label' }, '分类'),
                h('div', { className: 'ds-chipbar is-wrap' },
                  h('button', {
                    type: 'button',
                    className: 'ds-chip' + (!category ? ' is-on' : ''),
                    onClick: () => setCategory(''),
                  }, '全部'),
                  (catalog?.categories || []).map((item) =>
                    h('button', {
                      key: item.id,
                      type: 'button',
                      className: 'ds-chip' + (category === item.id ? ' is-on' : ''),
                      title: item.description || '',
                      onClick: () => setCategory(item.id),
                    }, `${item.name} ${item.count}`)))),

              h('div', { className: 'ds-filter', role: 'group', 'aria-label': '按难度筛选' },
                h('span', { className: 'ds-filter-label' }, '难度'),
                h('div', { className: 'ds-chipbar' },
                  ['', '基础', '进阶', '高频'].map((item) =>
                    h('button', {
                      key: item || 'all',
                      type: 'button',
                      className: 'ds-chip' + (level === item ? ' is-on' : ''),
                      onClick: () => setLevel(item),
                    }, item || '全部')))),

              h('div', { className: 'ds-filter', role: 'group', 'aria-label': '按学习状态筛选' },
                h('span', { className: 'ds-filter-label' }, '状态'),
                h('div', { className: 'ds-chipbar' },
                  STATUS_FILTERS.map((item) =>
                    h('button', {
                      key: item.id || 'all',
                      type: 'button',
                      className: 'ds-chip' + (status === item.id ? ' is-on' : ''),
                      onClick: () => setStatus(item.id),
                    }, item.label))))),

            loading && !topics.length
              ? h('div', { className: 'ds-skeleton', 'aria-label': '正在读取语法数据库' },
                  [0, 1, 2, 3, 4, 5].map((item) =>
                    h('div', { key: item, className: 'ds-sk' + (item % 3 === 1 ? ' is-sm' : '') })))
              : topics.length
                ? h('div', { className: 'ds-word-list ds-grammar-list' },
                    topics.map((item) =>
                      h('div', { key: item.id, className: 'ds-word-row' },
                        h('button', {
                          type: 'button',
                          className: 'ds-word' + (selectedId === item.id ? ' is-active' : ''),
                          onClick: () => setSelectedId(item.id),
                        },
                          h('div', { className: 'ds-word-main' },
                            h('span', { className: 'ds-word-name' }, item.title),
                            h('span', { className: 'ds-word-phone' }, `${item.categoryName} · ${item.level}`)),
                          h('span', { className: 'ds-word-trans' }, item.summary),
                          item.status === 'new'
                            ? h('span', {
                                className: 'ds-status-dot is-new',
                                title: statusLabel('new'),
                                'aria-label': statusLabel('new'),
                              })
                            : h('span', { className: 'ds-status is-' + item.status }, statusLabel(item.status))),
                        h('button', {
                          type: 'button',
                          className: 'ds-star-btn' + (item.star ? ' is-on' : ''),
                          title: item.star ? '取消收藏' : '收藏',
                          'aria-label': item.star ? '取消收藏' : '收藏',
                          disabled: Boolean(busy),
                          onClick: () => patchTopic(item.id, { star: !item.star }, true),
                        }, item.star ? '★' : '☆'))))
                : h('div', { className: 'ds-empty' }, '没有匹配的语法专题')),

          h('div', { className: 'ds-vocab-side' },
            h('div', { className: 'ds-card ds-detail-card' },
              topic
                ? h('div', { className: 'ds-col' },
                    h('div', { className: 'ds-detail-kicker' }, 'GRAMMAR TOPIC'),
                    h('div', { className: 'ds-word-title' },
                      h('h3', null, topic.title),
                      h('span', { className: 'ds-badge' }, topic.level),
                      h('span', { className: 'ds-badge' }, topic.categoryName)),
                    h('div', { className: 'ds-detail-toolbar' },
                      h('span', { className: 'ds-hint' },
                        `${topic.rules.length} 条规则 · ${topic.examples.length} 个例句`),
                      h('span', { className: 'ds-spacer' }),
                      h('button', {
                        type: 'button',
                        className: 'ds-action' + (selectedStar ? ' is-on' : ''),
                        disabled: Boolean(busy),
                        onClick: () => patchTopic(topic.id, { star: !selectedStar }),
                      }, selectedStar ? '★ 已收藏' : '☆ 收藏')),

                    topic.summary
                      ? h('div', { className: 'ds-grammar-summary' }, topic.summary)
                      : null,

                    topic.rules.length
                      ? h('div', { className: 'ds-grammar-section' },
                          h('div', { className: 'ds-grammar-label' }, '规则'),
                          h('div', { className: 'ds-grammar-rules' },
                            topic.rules.map((rule, index) =>
                              h('div', { key: index, className: 'ds-grammar-rule' }, rule))))
                      : null,

                    topic.examples.length
                      ? h('div', { className: 'ds-grammar-section' },
                          h('div', { className: 'ds-grammar-label' }, '例句'),
                          h('div', { className: 'ds-grammar-examples' },
                            topic.examples.map((example, index) =>
                              h('div', { key: index, className: 'ds-example' },
                                h('p', { className: 'en' }, example.en),
                                example.zh ? h('p', { className: 'zh' }, example.zh) : null))))
                      : null,

                    topic.pitfalls.length
                      ? h('div', { className: 'ds-grammar-section' },
                          h('div', { className: 'ds-grammar-label' }, '易错点'),
                          h('div', { className: 'ds-grammar-pitfalls' },
                            topic.pitfalls.map((item, index) =>
                              h('div', { key: index, className: 'ds-grammar-pitfall' }, item))))
                      : null,

                    topic.keywords.length
                      ? h('div', { className: 'ds-grammar-section' },
                          h('div', { className: 'ds-grammar-label' }, '关键词'),
                          h('div', { className: 'ds-grammar-kws' },
                            topic.keywords.map((item, index) =>
                              h('span', { key: index, className: 'ds-kw' }, item))))
                      : null,

                    h('div', { className: 'ds-actions' },
                      h('span', { className: 'ds-hint', style: { alignSelf: 'center' } }, '学习状态'),
                      STATUS_ACTIONS.map((item) =>
                        h('button', {
                          key: item.id,
                          type: 'button',
                          className: 'ds-action' + (selectedStatus === item.id ? ' is-on' : ''),
                          disabled: Boolean(busy),
                          onClick: () => patchTopic(topic.id, { status: item.id }),
                        }, item.label))),

                    h('div', { className: 'ds-meta' },
                      `${topic.categoryName} · ${topic.level}${topic.rules.length ? ` · ${topic.rules.length} 条规则` : ''}`))
                : h('div', { className: 'ds-insert' },
                    h('div', { className: 'ds-insert-mark' }, '法'),
                    h('div', { className: 'ds-insert-title' },
                      loadingTopic ? '正在读取专题…' : '选一个语法专题开始'),
                    h('div', { className: 'ds-insert-text' },
                      '查看规则、例句和易错点，并标记自己的掌握状态。')))),
        ),

        h('div', { className: 'ds-hint' },
          '语法库覆盖词法、句法、16 种时态、语态情态、非谓语、从句、特殊句式、构词搭配和四六级应试应用；学习状态保存在 ~/.dsh/study/grammar-progress.json。'),
        h('div', { className: 'ds-hint' },
          '建议先读规则和例句，再回到自己的作文或错句本里找同类结构，标记为「学习中 / 已掌握」方便下次复习。'),
      )
    }

    /* ── 听力数据库 ─────────────────────────────────────────────────────── */

    function ListeningPanel() {
      useStyleOnce()
      const [catalog, setCatalog] = useState(null)
      const [stats, setStats] = useState(null)
      const [materials, setMaterials] = useState([])
      const [total, setTotal] = useState(0)
      const [queryInput, setQueryInput] = useState('')
      const [query, setQuery] = useState('')
      const [category, setCategory] = useState('')
      const [level, setLevel] = useState('')
      const [status, setStatus] = useState('')
      const [selectedId, setSelectedId] = useState('')
      const [material, setMaterial] = useState(null)
      const [loading, setLoading] = useState(true)
      const [loadingMaterial, setLoadingMaterial] = useState(false)
      const [busy, setBusy] = useState('')
      const [err, setErr] = useState('')
      const [msg, setMsg] = useState('')
      const [reloadKey, setReloadKey] = useState(0)

      const [voices, setVoices] = useState([])
      const [voiceName, setVoiceName] = useState('')
      const [rate, setRate] = useState(0.9)
      const [accent, setAccent] = useState('us')
      const [activeLine, setActiveLine] = useState(-1)
      const [playState, setPlayState] = useState('idle')
      const [showZh, setShowZh] = useState(true)
      const [hideTranscript, setHideTranscript] = useState(false)
      const [answers, setAnswers] = useState({})
      const [submitted, setSubmitted] = useState(false)
      const [sourceMode, setSourceMode] = useState('tts')
      const [audioPlaying, setAudioPlaying] = useState(false)
      const [audioTime, setAudioTime] = useState(0)
      const [audioDuration, setAudioDuration] = useState(0)
      const [audioRate, setAudioRate] = useState(1)
      const playToken = useRef(0)
      const audioRef = useRef(null)

      const fmtDur = (value) => {
        const seconds = Math.max(0, Math.trunc(Number(value)) || 0)
        return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
      }

      const cancelSpeech = useCallback(() => {
        playToken.current += 1
        try {
          if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel()
        } catch {}
        const el = audioRef.current
        if (el) {
          try { el.pause() } catch {}
        }
        setAudioPlaying(false)
        setAudioTime(0)
        setPlayState('idle')
        setActiveLine(-1)
      }, [])

      useEffect(() => {
        if (!msg) return undefined
        const timer = setTimeout(() => setMsg(''), 2400)
        return () => clearTimeout(timer)
      }, [msg])

      useEffect(() => () => {
        playToken.current += 1
        try {
          if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel()
        } catch {}
        const el = audioRef.current
        if (el) { try { el.pause() } catch {} }
      }, [])

      useEffect(() => {
        let alive = true
        ;(async () => {
          try {
            const data = await jsonFetch(`${API}/listening/stats`)
            if (!alive) return
            setCatalog(data.catalog)
            setStats(data.stats)
          } catch (e) {
            if (alive) setErr(`读取听力数据库失败：${e.message}`)
          }
        })()
        return () => { alive = false }
      }, [])

      useEffect(() => {
        if (typeof window === 'undefined' || !window.speechSynthesis) return undefined
        const synth = window.speechSynthesis
        const loadVoices = () => {
          try {
            setVoices((synth.getVoices() || []).filter((voice) => /^en/i.test(String(voice.lang || ''))))
          } catch {}
        }
        loadVoices()
        if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', loadVoices)
        return () => {
          if (typeof synth.removeEventListener === 'function') synth.removeEventListener('voiceschanged', loadVoices)
        }
      }, [])

      useEffect(() => {
        let alive = true
        setLoading(true)
        setErr('')
        ;(async () => {
          const params = new URLSearchParams()
          if (query) params.set('q', query)
          if (category) params.set('category', category)
          if (level) params.set('level', level)
          if (status) params.set('status', status)
          params.set('pageSize', '200')
          try {
            const data = await jsonFetch(`${API}/listening/materials?${params.toString()}`)
            if (!alive) return
            const list = data.materials || []
            setCatalog(data.catalog)
            setMaterials(list)
            setTotal(data.total || 0)
            setSelectedId((prev) => (list.some((item) => item.id === prev) ? prev : (list[0]?.id || '')))
            setLoading(false)
          } catch (e) {
            if (alive) { setErr(`读取听力材料失败：${e.message}`); setLoading(false) }
          }
        })()
        return () => { alive = false }
      }, [query, category, level, status, reloadKey])

      useEffect(() => {
        cancelSpeech()
        setAnswers({})
        setSubmitted(false)
        setSourceMode('tts')
        setAudioTime(0)
        setAudioDuration(0)
        setErr('')
        if (!selectedId) {
          setMaterial(null)
          setLoadingMaterial(false)
          return undefined
        }
        let alive = true
        setLoadingMaterial(true)
        setMaterial(null)
        ;(async () => {
          try {
            const data = await jsonFetch(`${API}/listening/material?id=${encodeURIComponent(selectedId)}`)
            if (!alive) return
            setMaterial(data.material)
            setSourceMode(data.material.audio?.available ? 'human' : 'tts')
            setAudioDuration(data.material.audio?.duration || data.material.duration || 0)
            setAccent(data.material.accent === 'uk' ? 'uk' : 'us')
            setVoiceName('')
            setLoadingMaterial(false)
          } catch (e) {
            if (alive) { setErr(`读取听力材料失败：${e.message}`); setLoadingMaterial(false) }
          }
        })()
        return () => { alive = false }
      }, [selectedId, cancelSpeech])

      const applySearch = (event) => {
        if (event) event.preventDefault()
        setQuery(queryInput.trim())
      }

      const patchMaterial = async (id, patch, quiet = false) => {
        setBusy(id)
        setErr('')
        try {
          const data = await jsonFetch(`${API}/listening/progress`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ id, ...patch }),
          })
          setStats(data.stats)
          setMaterials((list) => list.map((item) => (
            item.id === id
              ? {
                  ...item,
                  status: data.progress.status,
                  star: data.progress.star,
                  lastScore: data.progress.lastScore,
                }
              : item
          )))
          setMaterial((current) => (
            current && current.id === id ? { ...current, progress: data.progress } : current
          ))
          // 重新拉一次列表，让「学习中 / 已掌握 / 收藏」筛选和总数立即反映最新状态。
          setReloadKey((value) => value + 1)
          if (!quiet) {
            setMsg(patch.star !== undefined
              ? (patch.star ? '已收藏' : '已取消收藏')
              : patch.score !== undefined ? '答题分数已保存' : '学习状态已更新')
          }
          return data
        } catch (e) {
          setErr(`更新听力状态失败：${e.message}`)
          return null
        } finally {
          setBusy('')
        }
      }

      const pickVoice = (lang) => {
        const wanted = String(lang || '').toLowerCase()
        if (voiceName) {
          const chosen = voices.find((voice) => voice.name === voiceName)
          if (chosen) return chosen
        }
        const same = voices.filter((voice) => String(voice.lang || '').toLowerCase().startsWith(wanted.slice(0, 2)))
        const exact = same.find((voice) => String(voice.lang || '').toLowerCase() === wanted)
        return exact || same.find((voice) => /natural|google|samantha|daniel|zira|aria/i.test(voice.name)) || same[0] || null
      }

      const speakFrom = (start = 0) => {
        if (!material) return
        if (typeof window === 'undefined'
          || !window.speechSynthesis
          || typeof window.SpeechSynthesisUtterance !== 'function') {
          setErr('当前浏览器不支持语音合成，无法朗读听力材料。')
          return
        }
        const synth = window.speechSynthesis
        const lines = material.transcript
        if (!lines.length) return
        const token = ++playToken.current
        try { synth.cancel() } catch {}
        const speakAt = (index) => {
          if (playToken.current !== token) return
          if (index >= lines.length) {
            setPlayState('idle')
            setActiveLine(-1)
            return
          }
          setActiveLine(index)
          setPlayState('playing')
          const utter = new window.SpeechSynthesisUtterance(lines[index].en)
          utter.lang = accent === 'uk' ? 'en-GB' : 'en-US'
          utter.rate = Number(rate) || 0.9
          const voice = pickVoice(utter.lang)
          if (voice) utter.voice = voice
          utter.onend = () => {
            if (playToken.current !== token) return
            if (index + 1 >= lines.length) {
              setPlayState('idle')
              setActiveLine(-1)
              return
            }
            setTimeout(() => speakAt(index + 1), 150)
          }
          utter.onerror = () => {
            if (playToken.current === token) {
              setPlayState('idle')
              setActiveLine(-1)
            }
          }
          try {
            synth.speak(utter)
          } catch (e) {
            setErr(`播放失败：${e?.message || e}`)
            setPlayState('idle')
          }
        }
        speakAt(Math.max(0, Math.min(start, lines.length - 1)))
      }

      const togglePause = () => {
        if (typeof window === 'undefined' || !window.speechSynthesis) return
        try {
          if (playState === 'playing') {
            window.speechSynthesis.pause()
            setPlayState('paused')
          } else if (playState === 'paused') {
            window.speechSynthesis.resume()
            setPlayState('playing')
          }
        } catch {}
      }

      const pauseHuman = () => {
        const el = audioRef.current
        if (el) { try { el.pause() } catch {} }
        setAudioPlaying(false)
      }

      const playHuman = (restart = false) => {
        const el = audioRef.current
        if (!el) return
        try {
          if (restart) {
            el.currentTime = 0
            setAudioTime(0)
          }
          el.playbackRate = Number(audioRate) || 1
          const task = el.play()
          if (task && typeof task.catch === 'function') {
            task.catch((e) => setErr(`播放录音失败：${e?.message || e}`))
          }
        } catch (e) {
          setErr(`播放录音失败：${e?.message || e}`)
        }
      }

      const toggleHuman = () => {
        const el = audioRef.current
        if (!el) return
        if (el.paused) playHuman(false)
        else pauseHuman()
      }

      const stopHuman = () => {
        const el = audioRef.current
        if (el) {
          try { el.pause(); el.currentTime = 0 } catch {}
        }
        setAudioPlaying(false)
        setAudioTime(0)
      }

      const seekHumanBy = (delta) => {
        const el = audioRef.current
        if (!el) return
        const base = el.currentTime || 0
        const known = Number.isFinite(el.duration) && el.duration > 0
          ? el.duration
          : (Number(audioDuration) > 0 ? Number(audioDuration) : 0)
        const next = known > 0
          ? Math.min(Math.max(0, base + delta), known)
          : Math.max(0, base + delta)
        try {
          el.currentTime = next
          setAudioTime(next)
        } catch {}
      }

      const seekHumanTo = (value) => {
        const el = audioRef.current
        if (!el) return
        const next = Number(value) || 0
        try { el.currentTime = next } catch {}
        setAudioTime(next)
      }

      const changeAudioRate = (value) => {
        const next = Number(value) || 1
        setAudioRate(next)
        const el = audioRef.current
        if (el) {
          try { el.playbackRate = next } catch {}
        }
      }

      const switchSourceMode = (mode) => {
        if (mode === 'human') {
          if (!material?.audio?.available) {
            setMsg('这段材料的真人录音文件缺失，已使用逐句合成。')
            return
          }
          cancelSpeech()
          setAudioTime(0)
          setSourceMode('human')
        } else {
          pauseHuman()
          setAudioTime(0)
          setSourceMode('tts')
        }
      }

      const replayAll = () => {
        if (sourceMode === 'human' && material?.audio?.available) playHuman(true)
        else speakFrom(0)
      }

      const submitQuiz = async () => {
        if (!material?.questions?.length) return
        const totalQuestions = material.questions.length
        const answered = Object.keys(answers).length
        if (answered < totalQuestions) {
          setMsg(`还有 ${totalQuestions - answered} 道题没有作答`)
          return
        }
        const correct = material.questions.reduce((sum, question, index) => (
          sum + (answers[index] === question.answer ? 1 : 0)
        ), 0)
        const score = Math.round((correct / totalQuestions) * 100)
        setSubmitted(true)
        const data = await patchMaterial(material.id, { score }, true)
        if (data) setMsg(`本次得分 ${score} 分（答对 ${correct} / ${totalQuestions}）`)
      }

      const retryQuiz = () => {
        setAnswers({})
        setSubmitted(false)
        replayAll()
      }

      const selectedStatus = material?.progress?.status || 'new'
      const selectedStar = material?.progress?.star === true
      const audioAvailable = material?.audio?.available === true
      const questions = material?.questions || []
      const correctCount = submitted
        ? questions.reduce((sum, question, index) => sum + (answers[index] === question.answer ? 1 : 0), 0)
        : 0
      const scorePct = submitted && questions.length ? Math.round((correctCount / questions.length) * 100) : 0

      return h('div', { className: 'ds-col' },
        stats
          ? h('div', { className: 'ds-stats' },
              h('span', { className: 'ds-stat' }, '材料 ', h('b', null, stats.total)),
              h('span', { className: 'ds-stat' }, '未学 ', h('b', null, stats.new)),
              h('span', { className: 'ds-stat' }, '学习中 ', h('b', null, stats.learning)),
              h('span', { className: 'ds-stat' }, '已掌握 ', h('b', null, stats.mastered)),
              h('span', { className: 'ds-stat' }, '收藏 ', h('b', null, stats.starred)),
              h('span', { className: 'ds-stat' }, '平均分 ', h('b', null, stats.avgScore || 0)))
          : null,

        msg ? h('div', { className: 'ds-msg' }, msg) : null,
        err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,

        h('div', { className: 'ds-vocab ds-listen' },
          h('div', { className: 'ds-card ds-vocab-list-card' },
            h('div', { className: 'ds-row' },
              h('div', { className: 'ds-card-title' }, '听力材料'),
              h('span', { className: 'ds-badge' }, `${total} 段`),
              h('span', { className: 'ds-spacer' }),
              loading ? h('span', { className: 'ds-hint' }, '读取中…') : null,
              h('span', { className: 'ds-hint' }, `${catalog?.categories?.length || 0} 个分类`)),

            h('form', { className: 'ds-row', onSubmit: applySearch },
              h('div', { className: 'ds-search' },
                h('svg', {
                  className: 'ds-search-icon',
                  width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true',
                },
                  h('circle', { cx: 11, cy: 11, r: 7, stroke: 'currentColor', strokeWidth: 2 }),
                  h('path', { d: 'M16.5 16.5 21 21', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' })),
                h('input', {
                  className: 'ds-input',
                  type: 'search',
                  placeholder: '搜索标题、原文、词汇或场景',
                  value: queryInput,
                  onChange: (e) => setQueryInput(e.target.value),
                  'aria-label': '搜索听力材料',
                })),
              h('button', { className: 'ds-btn', type: 'submit' }, '搜索'),
              query ? h('button', { className: 'ds-btn ds-btn2', type: 'button', onClick: () => { setQuery(''); setQueryInput('') } }, '清除') : null),

            h('div', { className: 'ds-filters' },
              h('div', { className: 'ds-filter', role: 'group', 'aria-label': '按听力分类筛选' },
                h('span', { className: 'ds-filter-label' }, '分类'),
                h('div', { className: 'ds-chipbar is-wrap' },
                  h('button', {
                    type: 'button',
                    className: 'ds-chip' + (!category ? ' is-on' : ''),
                    onClick: () => setCategory(''),
                  }, '全部'),
                  (catalog?.categories || []).map((item) =>
                    h('button', {
                      key: item.id,
                      type: 'button',
                      className: 'ds-chip' + (category === item.id ? ' is-on' : ''),
                      title: item.description || '',
                      onClick: () => setCategory(item.id),
                    }, `${item.name} ${item.count}`)))),

              h('div', { className: 'ds-filter', role: 'group', 'aria-label': '按难度筛选' },
                h('span', { className: 'ds-filter-label' }, '难度'),
                h('div', { className: 'ds-chipbar' },
                  ['', '基础', '进阶', '高频'].map((item) =>
                    h('button', {
                      key: item || 'all',
                      type: 'button',
                      className: 'ds-chip' + (level === item ? ' is-on' : ''),
                      onClick: () => setLevel(item),
                    }, item || '全部')))),

              h('div', { className: 'ds-filter', role: 'group', 'aria-label': '按学习状态筛选' },
                h('span', { className: 'ds-filter-label' }, '状态'),
                h('div', { className: 'ds-chipbar' },
                  STATUS_FILTERS.map((item) =>
                    h('button', {
                      key: item.id || 'all',
                      type: 'button',
                      className: 'ds-chip' + (status === item.id ? ' is-on' : ''),
                      onClick: () => setStatus(item.id),
                    }, item.label))))),

            loading && !materials.length
              ? h('div', { className: 'ds-skeleton', 'aria-label': '正在读取听力数据库' },
                  [0, 1, 2, 3, 4, 5].map((item) =>
                    h('div', { key: item, className: 'ds-sk' + (item % 3 === 1 ? ' is-sm' : '') })))
              : materials.length
                ? h('div', { className: 'ds-word-list ds-listen-list' },
                    materials.map((item) =>
                      h('div', { key: item.id, className: 'ds-word-row' },
                        h('button', {
                          type: 'button',
                          className: 'ds-word' + (selectedId === item.id ? ' is-active' : ''),
                          onClick: () => setSelectedId(item.id),
                        },
                          h('div', { className: 'ds-word-main' },
                            h('span', { className: 'ds-word-name' }, item.title),
                            h('span', { className: 'ds-word-phone' },
                              `${item.categoryName} · ${item.level} · ${fmtDur(item.duration)}`)),
                          h('span', { className: 'ds-word-trans' }, item.summary),
                          Number.isFinite(item.lastScore)
                            ? h('span', { className: 'ds-badge' }, `${item.lastScore} 分`)
                            : null,
                          item.status === 'new'
                            ? h('span', {
                                className: 'ds-status-dot is-new',
                                title: statusLabel('new'),
                                'aria-label': statusLabel('new'),
                              })
                            : h('span', { className: 'ds-status is-' + item.status }, statusLabel(item.status))),
                        h('button', {
                          type: 'button',
                          className: 'ds-star-btn' + (item.star ? ' is-on' : ''),
                          title: item.star ? '取消收藏' : '收藏',
                          'aria-label': item.star ? '取消收藏' : '收藏',
                          disabled: Boolean(busy),
                          onClick: () => patchMaterial(item.id, { star: !item.star }, true),
                        }, item.star ? '★' : '☆'))))
                : h('div', { className: 'ds-empty' }, '没有匹配的听力材料')),

          h('div', { className: 'ds-vocab-side' },
            h('div', { className: 'ds-card ds-detail-card' },
              material
                ? h('div', { className: 'ds-col' },
                    h('div', { className: 'ds-detail-kicker' }, 'LISTENING MATERIAL'),
                    h('div', { className: 'ds-word-title' },
                      h('h3', null, material.title),
                      h('span', { className: 'ds-badge' }, material.level),
                      h('span', { className: 'ds-badge' }, material.categoryName)),
                    h('div', { className: 'ds-detail-toolbar' },
                      h('span', { className: 'ds-hint' },
                        `${material.scene || material.categoryName} · ${fmtDur(material.duration)} · ${material.wordCount} 词 · ${material.questions.length} 题`),
                      h('span', { className: 'ds-spacer' }),
                      h('button', {
                        type: 'button',
                        className: 'ds-action' + (selectedStar ? ' is-on' : ''),
                        disabled: Boolean(busy),
                        onClick: () => patchMaterial(material.id, { star: !selectedStar }),
                      }, selectedStar ? '★ 已收藏' : '☆ 收藏')),

                    material.summary
                      ? h('div', { className: 'ds-grammar-summary' }, material.summary)
                      : null,

                    h('div', { className: 'ds-listen-player' },
                      material.audio
                        ? h('div', { className: 'ds-listen-srcrow' },
                            h('span', { className: 'ds-listen-srctag' }, audioAvailable ? '真人录音' : '录音缺失'),
                            h('span', { className: 'ds-listen-credit' },
                              audioAvailable
                                ? `${material.audio.credit || material.audio.source || '真人录音'} · ${material.audio.license || 'Public Domain'}`
                                : '音频文件不可用，已自动使用逐句合成'),
                            h('span', { className: 'ds-spacer' }),
                            audioAvailable
                              ? h('button', {
                                  type: 'button',
                                  className: 'ds-chip' + (sourceMode === 'human' ? ' is-on' : ''),
                                  onClick: () => switchSourceMode('human'),
                                }, '真人原声')
                              : h('span', { className: 'ds-hint' }, '逐句合成'),
                            audioAvailable
                              ? h('button', {
                                  type: 'button',
                                  className: 'ds-chip' + (sourceMode === 'tts' ? ' is-on' : ''),
                                  onClick: () => switchSourceMode('tts'),
                                }, '逐句合成')
                              : null)
                        : null,

                      material.audio && audioAvailable && sourceMode === 'human'
                        ? h('div', { className: 'ds-col' },
                            h('audio', {
                              ref: audioRef,
                              className: 'ds-listen-audio',
                              src: material.audio.src,
                              preload: 'metadata',
                              onLoadedMetadata: (e) => {
                                const value = Number(e?.currentTarget?.duration)
                                if (Number.isFinite(value) && value > 0) setAudioDuration(value)
                              },
                              onTimeUpdate: (e) => setAudioTime(Number(e?.currentTarget?.currentTime) || 0),
                              onPlay: () => {
                                setAudioPlaying(true)
                                setPlayState('idle')
                                setActiveLine(-1)
                              },
                              onPause: () => setAudioPlaying(false),
                              onEnded: (e) => {
                                setAudioPlaying(false)
                                setAudioTime(0)
                                try { e.currentTarget.currentTime = 0 } catch {}
                              },
                              onError: () => {
                                setAudioPlaying(false)
                                setErr('真人录音加载失败，已切换到逐句合成。')
                                setSourceMode('tts')
                              },
                            }),
                            h('div', { className: 'ds-listen-transport' },
                              h('button', {
                                type: 'button',
                                className: 'ds-action ds-listen-sm' + (audioPlaying ? ' is-on' : ''),
                                onClick: toggleHuman,
                              }, audioPlaying ? '❚❚ 暂停' : '▶ 播放原声'),
                              h('button', {
                                type: 'button',
                                className: 'ds-action ds-listen-sm',
                                onClick: stopHuman,
                              }, '■ 停止'),
                              h('button', {
                                type: 'button',
                                className: 'ds-action ds-listen-sm',
                                onClick: () => seekHumanBy(-5),
                              }, '−5 秒'),
                              h('button', {
                                type: 'button',
                                className: 'ds-action ds-listen-sm',
                                onClick: () => seekHumanBy(5),
                              }, '+5 秒'),
                              h('span', { className: 'ds-spacer' }),
                              h('button', {
                                type: 'button',
                                className: 'ds-action ds-listen-sm',
                                onClick: () => playHuman(true),
                              }, '↻ 从头播放')),

                            h('div', { className: 'ds-listen-progress' },
                              h('input', {
                                className: 'ds-listen-range',
                                type: 'range',
                                min: 0,
                                max: Math.max(1, Math.round(audioDuration || material.duration || 0)),
                                step: 0.1,
                                value: Math.min(audioTime, Math.max(1, audioDuration || material.duration || 1)),
                                onChange: (e) => seekHumanTo(e.target.value),
                                'aria-label': '录音进度',
                              }),
                              h('span', { className: 'ds-listen-clock' },
                                `${fmtDur(audioTime)} / ${fmtDur(audioDuration || material.duration)}`)),

                            h('div', { className: 'ds-listen-meta' },
                              h('span', null, audioPlaying ? '正在播放真人录音' : '真人录音 · 可拖动进度'),
                              h('span', { className: 'ds-spacer' }),
                              h('span', null, material.audio.note || material.audio.source || '真人录音')),

                            h('div', { className: 'ds-listen-tune' },
                              h('span', { className: 'ds-hint' }, '语速'),
                              h('select', {
                                className: 'ds-listen-select',
                                value: String(audioRate),
                                onChange: (e) => changeAudioRate(e.target.value),
                                'aria-label': '录音播放语速',
                              }, [0.6, 0.75, 0.9, 1, 1.1, 1.25, 1.4].map((value) =>
                                h('option', { key: value, value: String(value) }, `${value}×`))),
                              h('span', { className: 'ds-hint' }, '原声为美音；需要逐句跟读时切到「逐句合成」')))
                        : h('div', { className: 'ds-col' },
                            h('div', { className: 'ds-listen-transport' },
                              h('button', {
                                type: 'button',
                                className: 'ds-action ds-listen-sm' + (playState === 'playing' ? ' is-on' : ''),
                                onClick: () => (playState === 'playing' || playState === 'paused' ? speakFrom(activeLine >= 0 ? activeLine : 0) : speakFrom(0)),
                              }, playState === 'playing' ? '↻ 重新播放' : '▶ 播放全文'),
                              h('button', {
                                type: 'button',
                                className: 'ds-action ds-listen-sm',
                                disabled: playState === 'idle',
                                onClick: togglePause,
                              }, playState === 'paused' ? '▶ 继续' : '❚❚ 暂停'),
                              h('button', {
                                type: 'button',
                                className: 'ds-action ds-listen-sm',
                                disabled: playState === 'idle',
                                onClick: cancelSpeech,
                              }, '■ 停止'),
                              h('span', { className: 'ds-spacer' }),
                              h('button', {
                                type: 'button',
                                className: 'ds-action ds-listen-sm',
                                onClick: () => speakFrom(activeLine >= 0 ? activeLine : 0),
                              }, '重播当前句')),

                            h('div', { className: 'ds-listen-meta' },
                              h('span', null, playState === 'playing'
                                ? `正在播放第 ${activeLine + 1} / ${material.transcript.length} 句`
                                : playState === 'paused'
                                ? `已暂停在第 ${activeLine + 1} / ${material.transcript.length} 句`
                                : `共 ${material.transcript.length} 句 · ${fmtDur(material.duration)}`),
                              h('span', { className: 'ds-spacer' }),
                              h('span', null, '语音：浏览器合成')),

                            h('div', { className: 'ds-listen-tune' },
                              h('span', { className: 'ds-hint' }, '语速'),
                              h('select', {
                                className: 'ds-listen-select',
                                value: String(rate),
                                onChange: (e) => setRate(Number(e.target.value)),
                                'aria-label': '播放语速',
                              }, [0.6, 0.75, 0.9, 1, 1.1, 1.25, 1.4].map((value) =>
                                h('option', { key: value, value: String(value) }, `${value}×`))),
                              h('span', { className: 'ds-hint' }, '口音'),
                              h('button', {
                                type: 'button',
                                className: 'ds-chip' + (accent === 'us' ? ' is-on' : ''),
                                onClick: () => { setAccent('us'); setVoiceName('') },
                              }, '美音'),
                              h('button', {
                                type: 'button',
                                className: 'ds-chip' + (accent === 'uk' ? ' is-on' : ''),
                                onClick: () => { setAccent('uk'); setVoiceName('') },
                              }, '英音'),
                              voices.length
                                ? h('select', {
                                    className: 'ds-listen-select',
                                    value: voiceName,
                                    onChange: (e) => setVoiceName(e.target.value),
                                    'aria-label': '选择发音人',
                                  },
                                    h('option', { value: '' }, '自动发音人'),
                                    voices.map((voice) =>
                                      h('option', { key: `${voice.name}:${voice.lang}`, value: voice.name },
                                        `${voice.name}（${voice.lang}）`)))
                                : null))),

                    h('div', { className: 'ds-grammar-section' },
                      h('div', { className: 'ds-row' },
                        h('div', { className: 'ds-grammar-label' }, '原文'),
                        h('span', { className: 'ds-spacer' }),
                        h('button', {
                          type: 'button',
                          className: 'ds-btn3',
                          onClick: () => setHideTranscript((value) => !value),
                        }, hideTranscript ? '显示原文' : '隐藏原文（精听）'),
                        h('button', {
                          type: 'button',
                          className: 'ds-btn3',
                          onClick: () => setShowZh((value) => !value),
                        }, showZh ? '隐藏译文' : '显示译文')),

                      hideTranscript
                        ? h('div', { className: 'ds-listen-mask' },
                            h('b', null, '原文已隐藏'),
                            h('span', null, '先盲听 1–2 遍，抓住场景、人物和关键词，再显示原文逐句核对。'),
                            h('button', {
                              type: 'button',
                              className: 'ds-btn ds-btn2',
                              onClick: () => setHideTranscript(false),
                            }, '显示原文'))
                        : h('div', { className: 'ds-listen-trans' },
                            material.transcript.map((line, index) =>
                              h('button', {
                                key: index,
                                type: 'button',
                                className: 'ds-listen-line' + (activeLine === index ? ' is-active' : ''),
                                title: '用合成语音朗读这一句',
                                onClick: () => {
                                  if (sourceMode === 'human') switchSourceMode('tts')
                                  speakFrom(index)
                                },
                              },
                                h('span', { className: 'ds-listen-spk' }, line.speaker || String(index + 1)),
                                h('span', null,
                                  h('span', { className: 'ds-listen-en' }, line.en),
                                  showZh && line.zh ? h('span', { className: 'ds-listen-zh' }, line.zh) : null))))),

                    questions.length
                      ? h('div', { className: 'ds-grammar-section' },
                          h('div', { className: 'ds-row' },
                            h('div', { className: 'ds-grammar-label' }, `理解题（${questions.length}）`),
                            h('span', { className: 'ds-spacer' }),
                            submitted
                              ? h('span', { className: 'ds-hint' }, `答对 ${correctCount} / ${questions.length}`)
                              : h('span', { className: 'ds-hint' }, `已答 ${Object.keys(answers).length} / ${questions.length}`)),
                          submitted
                            ? h('div', { className: 'ds-listen-score' + (scorePct >= 60 ? ' is-pass' : '') },
                                h('b', null, scorePct),
                                h('span', null, `分 · 答对 ${correctCount} / ${questions.length}`),
                                h('span', { className: 'ds-spacer' }),
                                h('button', {
                                  type: 'button',
                                  className: 'ds-btn ds-btn2',
                                  onClick: retryQuiz,
                                }, '再听一遍 / 重做'))
                            : null,
                          h('div', { className: 'ds-listen-quiz' },
                            questions.map((question, qIndex) =>
                              h('div', { key: qIndex, className: 'ds-listen-q' },
                                h('div', { className: 'ds-listen-q-title' }, `${qIndex + 1}. ${question.q}`),
                                question.options.map((option, oIndex) => {
                                  const picked = answers[qIndex] === oIndex
                                  let cls = 'ds-listen-opt'
                                  if (!submitted && picked) cls += ' is-picked'
                                  if (submitted && oIndex === question.answer) cls += ' is-right'
                                  else if (submitted && picked) cls += ' is-wrong'
                                  return h('button', {
                                    key: oIndex,
                                    type: 'button',
                                    className: cls,
                                    disabled: submitted,
                                    onClick: () => setAnswers((current) => ({ ...current, [qIndex]: oIndex })),
                                  },
                                    h('span', { className: 'ds-listen-opt-key' }, String.fromCharCode(65 + oIndex)),
                                    h('span', null, option + (submitted && oIndex === question.answer ? '  ✓' : '')))
                                }),
                                submitted && question.explain
                                  ? h('div', { className: 'ds-listen-explain' }, question.explain)
                                  : null))),
                          submitted
                            ? null
                            : h('div', { className: 'ds-row' },
                                h('button', {
                                  type: 'button',
                                  className: 'ds-btn',
                                  disabled: Boolean(busy),
                                  onClick: submitQuiz,
                                }, '提交答案'),
                                h('span', { className: 'ds-hint' }, '分数会自动保存到听力进度')))
                      : null,

                    material.vocab.length
                      ? h('div', { className: 'ds-grammar-section' },
                          h('div', { className: 'ds-grammar-label' }, '词汇'),
                          h('div', { className: 'ds-listen-vocab' },
                            material.vocab.map((entry, index) =>
                              h('span', { key: index, className: 'ds-listen-vocab-chip' },
                                h('b', null, entry.w),
                                h('span', null, entry.zh)))))
                      : null,

                    material.tips.length
                      ? h('div', { className: 'ds-grammar-section' },
                          h('div', { className: 'ds-grammar-label' }, '听力技巧'),
                          h('div', { className: 'ds-listen-tips' },
                            material.tips.map((tip, index) =>
                              h('div', { key: index, className: 'ds-listen-tip' }, tip))))
                      : null,

                    h('div', { className: 'ds-actions' },
                      h('span', { className: 'ds-hint', style: { alignSelf: 'center' } }, '学习状态'),
                      STATUS_ACTIONS.map((item) =>
                        h('button', {
                          key: item.id,
                          type: 'button',
                          className: 'ds-action' + (selectedStatus === item.id ? ' is-on' : ''),
                          disabled: Boolean(busy),
                          onClick: () => patchMaterial(material.id, { status: item.id }),
                        }, item.label))),

                    h('div', { className: 'ds-meta' },
                      `${material.categoryName} · ${material.level}${material.progress.attempts ? ` · 已答 ${material.progress.attempts} 次` : ''}${Number.isFinite(material.progress.lastScore) ? ` · 最近 ${material.progress.lastScore} 分` : ''}`))
                : h('div', { className: 'ds-insert' },
                    h('div', { className: 'ds-insert-mark' }, '听'),
                    h('div', { className: 'ds-insert-title' },
                      loadingMaterial ? '正在读取材料…' : '选一段听力材料开始'),
                    h('div', { className: 'ds-insert-text' },
                      '逐句播放原文，配合译文、词汇、听力技巧和两道理解题完成精听。')))),
        ),

        h('div', { className: 'ds-hint' },
          '标注「真人录音」的材料使用 VOA Learning English 公有领域原声；其余材料由浏览器语音合成朗读，不依赖外部音频。'),
        h('div', { className: 'ds-hint' },
          '真人原声可整段播放、拖动进度和调语速；录音缺失或加载失败会自动回退逐句合成，点原文句子也可切到逐句跟读。'),
      )
    }

    /* ── 阅读学习面板：等级 / 难度 / 题型 → 文章 → 题目 ───────────────── */

    const READING_LEVEL_COLORS = {
      cet4: '#10b981',
      cet6: '#6366f1',
      kaoyan: '#f59e0b',
    }

    function ReadingPanel() {
      useStyleOnce()
      const [catalog, setCatalog] = useState(null)
      const [stats, setStats] = useState(null)
      const [passages, setPassages] = useState([])
      const [total, setTotal] = useState(0)
      const [queryInput, setQueryInput] = useState('')
      const [query, setQuery] = useState('')
      const [level, setLevel] = useState('')
      const [type, setType] = useState('')
      const [difficulty, setDifficulty] = useState('')
      const [status, setStatus] = useState('')
      const [selectedId, setSelectedId] = useState('')
      const [passage, setPassage] = useState(null)
      const [loading, setLoading] = useState(true)
      const [loadingPassage, setLoadingPassage] = useState(false)
      const [busy, setBusy] = useState('')
      const [err, setErr] = useState('')
      const [msg, setMsg] = useState('')
      const [reloadKey, setReloadKey] = useState(0)
      const [answers, setAnswers] = useState({})
      const [submitted, setSubmitted] = useState(false)
      const [fontSize, setFontSize] = useState('normal')

      useEffect(() => {
        if (!msg) return undefined
        const timer = setTimeout(() => setMsg(''), 2400)
        return () => clearTimeout(timer)
      }, [msg])

      useEffect(() => {
        let alive = true
        ;(async () => {
          try {
            const data = await jsonFetch(`${API}/reading/stats`)
            if (!alive) return
            setCatalog(data.catalog)
            setStats(data.stats)
          } catch (e) {
            if (alive) setErr(`读取阅读数据库失败：${e.message}`)
          }
        })()
        return () => { alive = false }
      }, [])

      useEffect(() => {
        let alive = true
        setLoading(true)
        setErr('')
        ;(async () => {
          const params = new URLSearchParams()
          if (query) params.set('q', query)
          if (level) params.set('level', level)
          if (type) params.set('type', type)
          if (difficulty) params.set('difficulty', difficulty)
          if (status) params.set('status', status)
          params.set('pageSize', '200')
          try {
            const data = await jsonFetch(`${API}/reading/passages?${params.toString()}`)
            if (!alive) return
            const list = data.passages || []
            setCatalog(data.catalog)
            setPassages(list)
            setTotal(data.total || 0)
            setSelectedId((prev) => (list.some((item) => item.id === prev) ? prev : (list[0]?.id || '')))
            setLoading(false)
          } catch (e) {
            if (alive) { setErr(`读取阅读文章失败：${e.message}`); setLoading(false) }
          }
        })()
        return () => { alive = false }
      }, [query, level, type, difficulty, status, reloadKey])

      useEffect(() => {
        setAnswers({})
        setSubmitted(false)
        setErr('')
        if (!selectedId) {
          setPassage(null)
          setLoadingPassage(false)
          return undefined
        }
        let alive = true
        setLoadingPassage(true)
        setPassage(null)
        ;(async () => {
          try {
            const data = await jsonFetch(`${API}/reading/passage?id=${encodeURIComponent(selectedId)}`)
            if (!alive) return
            setPassage(data.passage)
            setLoadingPassage(false)
          } catch (e) {
            if (alive) { setErr(`读取阅读文章失败：${e.message}`); setLoadingPassage(false) }
          }
        })()
        return () => { alive = false }
      }, [selectedId])

      const applySearch = (event) => {
        if (event) event.preventDefault()
        setQuery(queryInput.trim())
      }

      const patchPassage = async (id, patch, quiet = false) => {
        setBusy(id)
        setErr('')
        try {
          const data = await jsonFetch(`${API}/reading/progress`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ id, ...patch }),
          })
          setStats(data.stats)
          setPassages((list) => list.map((item) => (
            item.id === id
              ? { ...item, status: data.progress.status, star: data.progress.star, lastScore: data.progress.lastScore }
              : item
          )))
          setPassage((current) => (
            current && current.id === id ? { ...current, progress: data.progress } : current
          ))
          setReloadKey((value) => value + 1)
          if (!quiet) {
            setMsg(patch.star !== undefined
              ? (patch.star ? '已收藏' : '已取消收藏')
              : patch.score !== undefined ? '答题分数已保存' : '学习状态已更新')
          }
          return data
        } catch (e) {
          setErr(`更新阅读状态失败：${e.message}`)
          return null
        } finally {
          setBusy('')
        }
      }

      const submitQuiz = async () => {
        if (!passage?.questions?.length) return
        const totalQuestions = passage.questions.length
        if (Object.keys(answers).length < totalQuestions) {
          setMsg(`还有 ${totalQuestions - Object.keys(answers).length} 道题没有作答`)
          return
        }
        const correct = passage.questions.reduce((sum, question, index) => (
          sum + (answers[index] === question.answer ? 1 : 0)
        ), 0)
        const score = Math.round((correct / totalQuestions) * 100)
        setSubmitted(true)
        const data = await patchPassage(passage.id, { score }, true)
        if (data) setMsg(`本次得分 ${score} 分（答对 ${correct} / ${totalQuestions}）`)
      }

      const retryQuiz = () => {
        setAnswers({})
        setSubmitted(false)
      }

      const levelColor = (id) => READING_LEVEL_COLORS[id] || 'var(--ds-brand)'
      const selectedStatus = passage?.progress?.status || 'new'
      const selectedStar = passage?.progress?.star === true
      const questions = passage?.questions || []
      const questionCount = questions.length
      const answeredCount = Object.keys(answers).length
      const correctCount = submitted
        ? questions.reduce((sum, question, index) => sum + (answers[index] === question.answer ? 1 : 0), 0)
        : 0
      const scorePct = submitted && questionCount ? Math.round((correctCount / questionCount) * 100) : 0
      const accentStyle = { '--read-accent': levelColor(passage?.level) }

      return h('div', { className: 'ds-col' },
        stats
          ? h('div', { className: 'ds-stats' },
              h('span', { className: 'ds-stat' }, '文章 ', h('b', null, stats.total)),
              h('span', { className: 'ds-stat' }, '题目 ', h('b', null, stats.questions)),
              h('span', { className: 'ds-stat' }, '未学 ', h('b', null, stats.new)),
              h('span', { className: 'ds-stat' }, '学习中 ', h('b', null, stats.learning)),
              h('span', { className: 'ds-stat' }, '已掌握 ', h('b', null, stats.mastered)),
              h('span', { className: 'ds-stat' }, '收藏 ', h('b', null, stats.starred)),
              h('span', { className: 'ds-stat' }, '平均分 ', h('b', null, stats.avgScore || 0)))
          : null,

        msg ? h('div', { className: 'ds-msg' }, msg) : null,
        err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,

        h('div', { className: 'ds-read' },
          h('div', { className: 'ds-card ds-read-list' },
            h('div', { className: 'ds-row' },
              h('div', { className: 'ds-card-title' }, '阅读文章'),
              h('span', { className: 'ds-badge' }, `${total} 篇`),
              h('span', { className: 'ds-spacer' }),
              loading ? h('span', { className: 'ds-hint' }, '读取中…') : null,
              h('span', { className: 'ds-hint' }, `${catalog?.questionTotal || 0} 道题`)),

            h('form', { className: 'ds-row', onSubmit: applySearch },
              h('div', { className: 'ds-search' },
                h('svg', {
                  className: 'ds-search-icon',
                  width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true',
                },
                  h('circle', { cx: 11, cy: 11, r: 7, stroke: 'currentColor', strokeWidth: 2 }),
                  h('path', { d: 'M16.5 16.5 21 21', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' })),
                h('input', {
                  className: 'ds-input',
                  type: 'search',
                  placeholder: '搜索标题、话题、原文或解析',
                  value: queryInput,
                  onChange: (e) => setQueryInput(e.target.value),
                  'aria-label': '搜索阅读文章',
                })),
              h('button', { className: 'ds-btn', type: 'submit' }, '搜索'),
              query ? h('button', {
                className: 'ds-btn ds-btn2',
                type: 'button',
                onClick: () => { setQuery(''); setQueryInput('') },
              }, '清除') : null),

            h('div', { className: 'ds-read-filters' },
              h('div', { className: 'ds-read-filter' },
                h('span', { className: 'ds-read-filter-label' }, '英语等级'),
                h('div', { className: 'ds-chipbar is-wrap' },
                  h('button', {
                    type: 'button',
                    className: 'ds-chip' + (!level ? ' is-on' : ''),
                    onClick: () => setLevel(''),
                  }, '全部'),
                  (catalog?.levels || []).map((item) =>
                    h('button', {
                      key: item.id,
                      type: 'button',
                      className: 'ds-chip' + (level === item.id ? ' is-on' : ''),
                      title: item.description || '',
                      onClick: () => setLevel(item.id),
                    }, `${item.name} ${item.count}`)))),

              h('div', { className: 'ds-read-filter' },
                h('span', { className: 'ds-read-filter-label' }, '难度'),
                h('div', { className: 'ds-chipbar is-wrap' },
                  h('button', {
                    type: 'button',
                    className: 'ds-chip' + (!difficulty ? ' is-on' : ''),
                    onClick: () => setDifficulty(''),
                  }, '全部'),
                  ['简单', '中等', '困难'].map((item) =>
                    h('button', {
                      key: item,
                      type: 'button',
                      className: 'ds-chip' + (difficulty === item ? ' is-on' : ''),
                      onClick: () => setDifficulty(item),
                    }, item)))),

              h('div', { className: 'ds-read-filter' },
                h('span', { className: 'ds-read-filter-label' }, '题型'),
                h('div', { className: 'ds-chipbar is-wrap' },
                  h('button', {
                    type: 'button',
                    className: 'ds-chip' + (!type ? ' is-on' : ''),
                    onClick: () => setType(''),
                  }, '全部'),
                  (catalog?.types || []).map((item) =>
                    h('button', {
                      key: item.id,
                      type: 'button',
                      className: 'ds-chip' + (type === item.id ? ' is-on' : ''),
                      title: item.description || '',
                      onClick: () => setType(item.id),
                    }, `${item.name} ${item.count}`)))),

              h('div', { className: 'ds-read-filter' },
                h('span', { className: 'ds-read-filter-label' }, '学习状态'),
                h('div', { className: 'ds-chipbar is-wrap' },
                  STATUS_FILTERS.map((item) =>
                    h('button', {
                      key: item.id || 'all',
                      type: 'button',
                      className: 'ds-chip' + (status === item.id ? ' is-on' : ''),
                      onClick: () => setStatus(item.id),
                    }, item.label))))),

            loading && !passages.length
              ? h('div', { className: 'ds-skeleton', 'aria-label': '正在读取阅读数据库' },
                  [0, 1, 2, 3, 4, 5].map((item) =>
                    h('div', { key: item, className: 'ds-sk' + (item % 3 === 1 ? ' is-sm' : '') })))
              : passages.length
                ? h('div', { className: 'ds-read-scroll' },
                    passages.map((item) =>
                      h('div', { key: item.id, className: 'ds-word-row ds-read-row' },
                        h('button', {
                          type: 'button',
                          className: 'ds-read-item' + (selectedId === item.id ? ' is-active' : ''),
                          style: { '--item-accent': levelColor(item.level) },
                          onClick: () => setSelectedId(item.id),
                          title: item.title,
                        },
                          h('div', { className: 'ds-read-item-top' },
                            h('span', { className: 'ds-read-item-title' }, item.title),
                            Number.isFinite(item.lastScore)
                              ? h('span', { className: 'ds-badge' }, `${item.lastScore} 分`)
                              : null),
                          h('div', { className: 'ds-read-item-sub' },
                            h('span', { className: 'ds-read-lv is-' + item.level }, item.levelName),
                            h('span', { className: 'ds-read-pill is-diff-' + item.difficulty }, item.difficulty),
                            h('span', { className: 'ds-read-pill is-type' }, item.typeName),
                            h('span', null, `${item.wordCount} 词 · ${item.questionCount} 题`),
                            item.star ? h('span', { className: 'ds-read-date' }, '★') : null)),
                        h('button', {
                          type: 'button',
                          className: 'ds-star-btn' + (item.star ? ' is-on' : ''),
                          title: item.star ? '取消收藏' : '收藏',
                          'aria-label': item.star ? '取消收藏' : '收藏',
                          disabled: Boolean(busy),
                          onClick: () => patchPassage(item.id, { star: !item.star }, true),
                        }, item.star ? '★' : '☆'))))
                : h('div', { className: 'ds-empty' }, '没有匹配的阅读文章')),

          h('div', { className: 'ds-card ds-read-detail', style: accentStyle },
            passage
              ? h('div', { className: 'ds-col' },
                  h('div', { className: 'ds-read-head' },
                    h('div', { className: 'ds-read-kicker' }, `READING · ${passage.levelName}`),
                    h('div', { className: 'ds-row' },
                      h('h3', { className: 'ds-read-title' }, passage.title),
                      h('span', { className: 'ds-spacer' }),
                      h('button', {
                        type: 'button',
                        className: 'ds-action' + (selectedStar ? ' is-on' : ''),
                        disabled: Boolean(busy),
                        onClick: () => patchPassage(passage.id, { star: !selectedStar }),
                      }, selectedStar ? '★ 已收藏' : '☆ 收藏')),
                    h('div', { className: 'ds-read-meta' },
                      h('span', { className: 'ds-read-lv is-' + passage.level }, passage.levelName),
                      h('span', { className: 'ds-read-pill is-diff-' + passage.difficulty }, passage.difficulty),
                      h('span', { className: 'ds-read-pill is-type' }, passage.typeName),
                      h('span', { className: 'ds-read-topic' }, passage.topic)),
                    h('div', { className: 'ds-read-tools' },
                      h('span', { className: 'ds-hint' },
                        `${passage.wordCount} 词 · 建议 ${passage.suggestedMinutes} 分钟 · ${passage.questionCount} 题 · ${passage.source}`),
                      h('span', { className: 'ds-spacer' }),
                      h('span', { className: 'ds-hint' }, '字号'),
                      [['small', '小'], ['normal', '中'], ['large', '大']].map(([id, label]) =>
                        h('button', {
                          key: id,
                          type: 'button',
                          className: 'ds-chip' + (fontSize === id ? ' is-on' : ''),
                          onClick: () => setFontSize(id),
                        }, label)))),

                  h('div', { className: 'ds-read-body' + (fontSize === 'normal' ? '' : ' is-' + fontSize) },
                    passage.paragraphs.map((text, index) =>
                      h('p', { key: index, className: 'ds-read-para' },
                        h('span', { className: 'ds-read-pnum' }, String(index + 1)),
                        text))),

                  h('div', { className: 'ds-read-section' },
                    h('div', { className: 'ds-read-label' },
                      'QUESTIONS',
                      h('b', null, `${questionCount} 题`),
                      h('span', { className: 'ds-spacer' }),
                      h('span', { className: 'ds-hint' },
                        submitted ? `答对 ${correctCount} / ${questionCount}` : `已答 ${answeredCount} / ${questionCount}`)),
                    submitted
                      ? h('div', { className: 'ds-read-scorecard' },
                          h('div', {
                            className: 'ds-read-ring',
                            style: { background: `conic-gradient(${levelColor(passage.level)} ${scorePct * 3.6}deg, var(--ds-line) 0)` },
                          },
                            h('div', { className: 'ds-read-ring-inner' },
                              h('b', null, scorePct),
                              h('span', null, '分'))),
                          h('div', { className: 'ds-read-score-text' },
                            h('b', null, scorePct >= 60 ? '这篇完成得不错' : '再看一遍关键句'),
                            h('span', { className: 'ds-hint' }, `答对 ${correctCount} / ${questionCount}，分数已写入阅读进度`),
                            h('button', { type: 'button', className: 'ds-btn3', onClick: retryQuiz }, '重做本篇')))
                      : null,
                    h('div', { className: 'ds-read-quiz' },
                      questions.map((question, qIndex) => {
                        const picked = answers[qIndex]
                        const right = submitted && picked === question.answer
                        return h('div', {
                          key: question.id || qIndex,
                          className: 'ds-read-q' + (submitted ? (right ? ' is-right' : ' is-wrong') : ''),
                        },
                          h('div', { className: 'ds-read-q-head' },
                            h('span', { className: 'ds-read-q-num' }, String(qIndex + 1)),
                            h('span', { className: 'ds-read-q-stem' }, question.stem),
                            h('span', { className: 'ds-read-pill is-type' }, question.typeName)),
                          question.options.map((option, oIndex) => {
                            const chosen = picked === oIndex
                            let cls = 'ds-read-opt'
                            if (!submitted && chosen) cls += ' is-picked'
                            if (submitted && oIndex === question.answer) cls += ' is-right'
                            else if (submitted && chosen) cls += ' is-wrong'
                            return h('button', {
                              key: oIndex,
                              type: 'button',
                              className: cls,
                              disabled: submitted,
                              onClick: () => setAnswers((current) => ({ ...current, [qIndex]: oIndex })),
                            },
                              h('span', { className: 'ds-read-opt-key' }, String.fromCharCode(65 + oIndex)),
                              h('span', null, option + (submitted && oIndex === question.answer ? '  ✓' : '')))
                          }),
                          submitted && question.explain
                            ? h('div', { className: 'ds-read-explain' }, question.explain)
                            : null)
                      })),
                    submitted
                      ? null
                      : h('div', { className: 'ds-row' },
                          h('button', {
                            type: 'button',
                            className: 'ds-btn',
                            disabled: Boolean(busy),
                            onClick: submitQuiz,
                          }, '提交答案'),
                          h('span', { className: 'ds-hint' }, '提交后显示逐题解析，分数自动保存'))),

                  passage.vocab.length
                    ? h('div', { className: 'ds-read-section' },
                        h('div', { className: 'ds-read-label' }, 'VOCABULARY'),
                        h('div', { className: 'ds-read-vocab' },
                          passage.vocab.map((entry, index) =>
                            h('span', { key: index, className: 'ds-read-vocab-chip' },
                              h('b', null, entry.w),
                              h('span', null, entry.zh)))))
                    : null,

                  passage.tips.length
                    ? h('div', { className: 'ds-read-section' },
                        h('div', { className: 'ds-read-label' }, 'READING TIPS'),
                        h('div', { className: 'ds-read-tips' },
                          passage.tips.map((tip, index) =>
                            h('div', { key: index, className: 'ds-read-tip' }, tip))))
                    : null,

                  h('div', { className: 'ds-actions' },
                    h('span', { className: 'ds-hint', style: { alignSelf: 'center' } }, '学习状态'),
                    STATUS_ACTIONS.map((item) =>
                      h('button', {
                        key: item.id,
                        type: 'button',
                        className: 'ds-action' + (selectedStatus === item.id ? ' is-on' : ''),
                        disabled: Boolean(busy),
                        onClick: () => patchPassage(passage.id, { status: item.id }),
                      }, item.label))),

                  h('div', { className: 'ds-meta' },
                    `${passage.levelName} · ${passage.difficulty} · ${passage.typeName}${passage.progress.attempts ? ` · 已答 ${passage.progress.attempts} 次` : ''}${Number.isFinite(passage.progress.lastScore) ? ` · 最近 ${passage.progress.lastScore} 分` : ''}`))
              : h('div', { className: 'ds-insert' },
                  h('div', { className: 'ds-insert-mark' }, '读'),
                  h('div', { className: 'ds-insert-title' },
                    loadingPassage ? '正在读取文章…' : '选一篇文章开始'),
                  h('div', { className: 'ds-insert-text' },
                    '先限时通读，再定位题干证据；提交后逐题查看解析与同义替换。'))),

        h('div', { className: 'ds-hint' },
          '全部文章为原创模拟，按四级 / 六级 / 考研三档难度分级，并标注主旨、细节、推理、词义、态度与结构六类题型。'),
        h('div', { className: 'ds-hint' },
          '阅读时可用字号切换调整版面；答题分数只统计真实提交的篇目，并计入阅读平均分。'),
      ))
    }

    /* ── 英语套题：写作 + 阅读 + 翻译 ─────────────────────────────────── */

    const PAPER_KIND_LABELS = { mock: '原创模拟', real: '真题', custom: '导入' }

    function paperKindLabel(kind) {
      return PAPER_KIND_LABELS[kind] || String(kind || '套题')
    }

    function formatClock(totalSeconds) {
      const value = Math.max(0, Math.trunc(Number(totalSeconds) || 0))
      const mm = String(Math.floor(value / 60)).padStart(2, '0')
      const ss = String(value % 60).padStart(2, '0')
      return `${mm}:${ss}`
    }

    function PapersPanel() {
      useStyleOnce()
      const [catalog, setCatalog] = useState(null)
      const [stats, setStats] = useState(null)
      const [papers, setPapers] = useState([])
      const [total, setTotal] = useState(0)
      const [queryInput, setQueryInput] = useState('')
      const [query, setQuery] = useState('')
      const [category, setCategory] = useState('')
      const [status, setStatus] = useState('')
      const [selectedId, setSelectedId] = useState('')
      const [paper, setPaper] = useState(null)
      const [loading, setLoading] = useState(true)
      const [loadingPaper, setLoadingPaper] = useState(false)
      const [busy, setBusy] = useState('')
      const [err, setErr] = useState('')
      const [msg, setMsg] = useState('')
      const [reloadKey, setReloadKey] = useState(0)
      const [answers, setAnswers] = useState({})
      const [submitted, setSubmitted] = useState(false)
      const [remaining, setRemaining] = useState(0)
      const [timerOn, setTimerOn] = useState(false)
      const [elapsed, setElapsed] = useState(0)
      const [showSample, setShowSample] = useState({})
      const [fontSize, setFontSize] = useState('normal')

      useEffect(() => {
        if (!msg) return undefined
        const timer = setTimeout(() => setMsg(''), 2800)
        return () => clearTimeout(timer)
      }, [msg])

      useEffect(() => {
        let alive = true
        ;(async () => {
          try {
            const data = await jsonFetch(`${API}/papers/stats`)
            if (!alive) return
            setCatalog(data.catalog)
            setStats(data.stats)
          } catch (e) {
            if (alive) setErr(`读取套题库失败：${e.message}`)
          }
        })()
        return () => { alive = false }
      }, [])

      useEffect(() => {
        let alive = true
        setLoading(true)
        setErr('')
        ;(async () => {
          const params = new URLSearchParams()
          if (query) params.set('q', query)
          if (category) params.set('category', category)
          if (status) params.set('status', status)
          params.set('pageSize', '200')
          try {
            const data = await jsonFetch(`${API}/papers/list?${params.toString()}`)
            if (!alive) return
            const list = data.papers || []
            setCatalog(data.catalog)
            setPapers(list)
            setTotal(data.total || 0)
            setSelectedId((prev) => (list.some((item) => item.id === prev) ? prev : (list[0]?.id || '')))
            setLoading(false)
          } catch (e) {
            if (alive) { setErr(`读取套题列表失败：${e.message}`); setLoading(false) }
          }
        })()
        return () => { alive = false }
      }, [query, category, status, reloadKey])

      useEffect(() => {
        setAnswers({})
        setSubmitted(false)
        setShowSample({})
        setTimerOn(false)
        setElapsed(0)
        setErr('')
        if (!selectedId) {
          setPaper(null)
          setLoadingPaper(false)
          return undefined
        }
        let alive = true
        setLoadingPaper(true)
        setPaper(null)
        ;(async () => {
          try {
            const data = await jsonFetch(`${API}/papers/paper?id=${encodeURIComponent(selectedId)}`)
            if (!alive) return
            setPaper(data.paper)
            setRemaining(Math.max(1, Number(data.paper.duration) || 80) * 60)
            setLoadingPaper(false)
          } catch (e) {
            if (alive) { setErr(`读取套题失败：${e.message}`); setLoadingPaper(false) }
          }
        })()
        return () => { alive = false }
      }, [selectedId])

      useEffect(() => {
        if (!timerOn) return undefined
        const timer = setInterval(() => {
          setElapsed((value) => value + 1)
          setRemaining((value) => Math.max(0, value - 1))
        }, 1000)
        return () => clearInterval(timer)
      }, [timerOn])

      useEffect(() => {
        if (timerOn && remaining <= 0) setTimerOn(false)
      }, [timerOn, remaining])

      const applySearch = (event) => {
        if (event) event.preventDefault()
        setQuery(queryInput.trim())
      }

      const patchPaper = async (id, patch, quiet = false) => {
        setBusy(id)
        setErr('')
        try {
          const data = await jsonFetch(`${API}/papers/progress`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ id, ...patch }),
          })
          setStats(data.stats)
          setPapers((list) => list.map((item) => (
            item.id === id
              ? {
                  ...item,
                  status: data.progress.status,
                  star: data.progress.star,
                  lastScore: data.progress.lastScore,
                  bestScore: data.progress.bestScore,
                  attempts: data.progress.attempts,
                }
              : item
          )))
          setPaper((current) => (
            current && current.id === id ? { ...current, progress: data.progress } : current
          ))
          setReloadKey((value) => value + 1)
          if (!quiet) {
            setMsg(patch.star !== undefined
              ? (patch.star ? '已收藏' : '已取消收藏')
              : patch.score !== undefined ? '套题成绩已保存' : '学习状态已更新')
          }
          return data
        } catch (e) {
          setErr(`更新套题状态失败：${e.message}`)
          return null
        } finally {
          setBusy('')
        }
      }

      const paperPassages = paper?.reading?.passages || []
      const questionRows = []
      paperPassages.forEach((passage) => {
        passage.questions.forEach((question, qIndex) => {
          questionRows.push({ passage, question, qIndex, key: `${passage.id}:${question.id}` })
        })
      })
      const questionNumber = new Map(questionRows.map((row, index) => [row.key, index + 1]))
      const questionCount = questionRows.length
      const answeredCount = questionRows.filter((row) => answers[row.key] !== undefined).length
      const correctCount = submitted
        ? questionRows.reduce((sum, row) => sum + (answers[row.key] === row.question.answer ? 1 : 0), 0)
        : 0
      const scorePct = submitted && questionCount ? Math.round((correctCount / questionCount) * 100) : 0
      const categoryColor = (id) => READING_LEVEL_COLORS[id] || 'var(--ds-brand)'
      const accentStyle = { '--read-accent': categoryColor(paper?.category) }
      const selectedStar = paper?.progress?.star === true
      const selectedStatus = paper?.progress?.status || 'new'
      const clockText = formatClock(remaining)
      const totalSeconds = Math.max(1, Number(paper?.duration) || 80) * 60

      const toggleSample = (key) => {
        setShowSample((current) => ({ ...current, [key]: !current[key] }))
      }

      const startTimer = () => {
        if (!paper) return
        if (remaining <= 0) {
          setRemaining(totalSeconds)
          setElapsed(0)
        }
        setTimerOn(true)
      }

      const pauseTimer = () => setTimerOn(false)

      const resetTimer = () => {
        setTimerOn(false)
        setRemaining(totalSeconds)
        setElapsed(0)
      }

      const submitPaper = async () => {
        if (!paper || !questionCount) return
        if (answeredCount < questionCount) {
          setMsg(`还有 ${questionCount - answeredCount} 道题没有作答`)
          return
        }
        const correct = questionRows.reduce((sum, row) => (
          sum + (answers[row.key] === row.question.answer ? 1 : 0)
        ), 0)
        const score = Math.round((correct / questionCount) * 100)
        setTimerOn(false)
        setSubmitted(true)
        const data = await patchPaper(paper.id, { score, duration: elapsed }, true)
        if (data) setMsg(`本次得分 ${score} 分（答对 ${correct} / ${questionCount}），用时 ${formatClock(elapsed)}`)
      }

      const retryPaper = () => {
        setAnswers({})
        setSubmitted(false)
        setShowSample({})
      }

      const paperMeta = (item) => {
        const parts = []
        if (item.year) parts.push(`${item.year} 年${item.month ? ` ${item.month} 月` : ''}`)
        parts.push(paperKindLabel(item.kind))
        return parts.join(' · ')
      }

      return h('div', { className: 'ds-col' },
        stats
          ? h('div', { className: 'ds-stats' },
              h('span', { className: 'ds-stat' }, '套题 ', h('b', null, stats.total)),
              h('span', { className: 'ds-stat' }, '题目 ', h('b', null, stats.questions)),
              h('span', { className: 'ds-stat' }, '未学 ', h('b', null, stats.new)),
              h('span', { className: 'ds-stat' }, '学习中 ', h('b', null, stats.learning)),
              h('span', { className: 'ds-stat' }, '已掌握 ', h('b', null, stats.mastered)),
              h('span', { className: 'ds-stat' }, '收藏 ', h('b', null, stats.starred)),
              h('span', { className: 'ds-stat' }, '平均分 ', h('b', null, stats.avgScore || 0)),
              h('span', { className: 'ds-stat' }, '最好成绩 ', h('b', null, stats.bestScore || 0)))
          : null,

        msg ? h('div', { className: 'ds-msg' }, msg) : null,
        err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,

        h('div', { className: 'ds-paper' },
          h('div', { className: 'ds-card ds-paper-list' },
            h('div', { className: 'ds-row' },
              h('div', { className: 'ds-card-title' }, '套题库'),
              h('span', { className: 'ds-badge' }, `${total} 套`),
              h('span', { className: 'ds-spacer' }),
              loading ? h('span', { className: 'ds-hint' }, '读取中…') : null,
              h('span', { className: 'ds-hint' }, `${catalog?.questionTotal || 0} 道题`)),

            h('form', { className: 'ds-row', onSubmit: applySearch },
              h('div', { className: 'ds-search' },
                h('svg', {
                  className: 'ds-search-icon',
                  width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true',
                },
                  h('circle', { cx: 11, cy: 11, r: 7, stroke: 'currentColor', strokeWidth: 2 }),
                  h('path', { d: 'M16.5 16.5 21 21', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' })),
                h('input', {
                  className: 'ds-input',
                  type: 'search',
                  placeholder: '搜索套题、原文、题干或解析',
                  value: queryInput,
                  onChange: (e) => setQueryInput(e.target.value),
                  'aria-label': '搜索套题',
                })),
              h('button', { className: 'ds-btn', type: 'submit' }, '搜索'),
              query ? h('button', {
                className: 'ds-btn ds-btn2',
                type: 'button',
                onClick: () => { setQuery(''); setQueryInput('') },
              }, '清除') : null),

            h('div', { className: 'ds-read-filters' },
              h('div', { className: 'ds-read-filter' },
                h('span', { className: 'ds-read-filter-label' }, '套题分类'),
                h('div', { className: 'ds-chipbar is-wrap' },
                  h('button', {
                    type: 'button',
                    className: 'ds-chip' + (!category ? ' is-on' : ''),
                    onClick: () => setCategory(''),
                  }, '全部'),
                  (catalog?.categories || []).map((item) =>
                    h('button', {
                      key: item.id,
                      type: 'button',
                      className: 'ds-chip' + (category === item.id ? ' is-on' : ''),
                      title: item.description || '',
                      onClick: () => setCategory(item.id),
                    }, `${item.name} ${item.count}`)))),
              h('div', { className: 'ds-read-filter' },
                h('span', { className: 'ds-read-filter-label' }, '学习状态'),
                h('div', { className: 'ds-chipbar is-wrap' },
                  STATUS_FILTERS.map((item) =>
                    h('button', {
                      key: item.id || 'all',
                      type: 'button',
                      className: 'ds-chip' + (status === item.id ? ' is-on' : ''),
                      onClick: () => setStatus(item.id),
                    }, item.label))))),

            loading && !papers.length
              ? h('div', { className: 'ds-skeleton', 'aria-label': '正在读取套题库' },
                  [0, 1, 2, 3, 4].map((item) =>
                    h('div', { key: item, className: 'ds-sk' + (item % 3 === 1 ? ' is-sm' : '') })))
              : papers.length
                ? h('div', { className: 'ds-paper-scroll' },
                    papers.map((item) =>
                      h('div', { key: item.id, className: 'ds-word-row ds-read-row' },
                        h('button', {
                          type: 'button',
                          className: 'ds-read-item' + (selectedId === item.id ? ' is-active' : ''),
                          style: { '--item-accent': categoryColor(item.category) },
                          onClick: () => setSelectedId(item.id),
                          title: item.title,
                        },
                          h('div', { className: 'ds-read-item-top' },
                            h('span', { className: 'ds-read-item-title' }, item.title),
                            item.bestScore !== null
                              ? h('span', { className: 'ds-badge' }, `${item.bestScore} 分`)
                              : null),
                          h('div', { className: 'ds-read-item-sub' },
                            h('span', { className: 'ds-read-lv is-' + item.category }, item.categoryName),
                            h('span', { className: 'ds-read-pill is-type' }, paperKindLabel(item.kind)),
                            h('span', null, `${item.passageCount} 篇 · ${item.questionCount} 题`),
                            h('span', null, `${item.duration} 分钟`),
                            item.star ? h('span', { className: 'ds-read-date' }, '★') : null)),
                        h('button', {
                          type: 'button',
                          className: 'ds-star-btn' + (item.star ? ' is-on' : ''),
                          title: item.star ? '取消收藏' : '收藏',
                          'aria-label': item.star ? '取消收藏' : '收藏',
                          disabled: Boolean(busy),
                          onClick: () => patchPaper(item.id, { star: !item.star }, true),
                        }, item.star ? '★' : '☆'))))
                : h('div', { className: 'ds-empty' }, '没有匹配的套题')),

            catalog?.custom?.error
              ? h('div', { className: 'ds-err' }, `自定义套题文件有误：${catalog.custom.error}`)
              : null,
            catalog?.custom?.count
              ? h('div', { className: 'ds-paper-note' }, `已导入 ${catalog.custom.count} 套自定义套题：${catalog.custom.path}`)
              : null,
            catalog?.notice
              ? h('div', { className: 'ds-paper-note' }, catalog.notice)
              : null),

          h('div', { className: 'ds-card ds-read-detail ds-paper-detail', style: accentStyle },
            paper
              ? h('div', { className: 'ds-col' },
                  h('div', { className: 'ds-read-head' },
                    h('div', { className: 'ds-read-kicker' }, `PAPER · ${paper.categoryName}`),
                    h('div', { className: 'ds-row' },
                      h('h3', { className: 'ds-read-title' }, paper.title),
                      h('span', { className: 'ds-spacer' }),
                      h('button', {
                        type: 'button',
                        className: 'ds-action' + (selectedStar ? ' is-on' : ''),
                        disabled: Boolean(busy),
                        onClick: () => patchPaper(paper.id, { star: !selectedStar }),
                      }, selectedStar ? '★ 已收藏' : '☆ 收藏')),
                    h('div', { className: 'ds-read-meta' },
                      h('span', { className: 'ds-read-lv is-' + paper.category }, paper.categoryName),
                      h('span', { className: 'ds-read-pill is-type' }, paperKindLabel(paper.kind)),
                      paper.year
                        ? h('span', { className: 'ds-read-pill' }, `${paper.year} 年${paper.month ? ` ${paper.month} 月` : ''}`)
                        : null,
                      h('span', { className: 'ds-read-topic' }, paper.subtitle || paper.description)),
                    h('div', { className: 'ds-read-tools' },
                      h('span', { className: 'ds-hint' },
                        `${paper.passageCount} 篇 · ${paper.questionCount} 题 · 建议 ${paper.duration} 分钟 · ${paper.source}`),
                      h('span', { className: 'ds-spacer' }),
                      h('span', { className: 'ds-hint' }, '字号'),
                      [['small', '小'], ['normal', '中'], ['large', '大']].map(([id, label]) =>
                        h('button', {
                          key: id,
                          type: 'button',
                          className: 'ds-chip' + (fontSize === id ? ' is-on' : ''),
                          onClick: () => setFontSize(id),
                        }, label)))),

                  h('div', { className: 'ds-paper-timerbar' },
                    h('span', { className: 'ds-paper-clock' + (remaining <= 300 ? ' is-warn' : '') }, clockText),
                    h('span', { className: 'ds-paper-timer-hint' },
                      timerOn ? `计时中 · 已用 ${formatClock(elapsed)}` : (remaining <= 0 ? '时间到，可继续作答或重开计时' : '尚未开始计时')),
                    h('span', { className: 'ds-spacer' }),
                    timerOn
                      ? h('button', { type: 'button', className: 'ds-btn3', onClick: pauseTimer }, '暂停')
                      : h('button', { type: 'button', className: 'ds-btn3', onClick: startTimer }, remaining <= 0 ? '重新计时' : '开始计时'),
                    h('button', { type: 'button', className: 'ds-btn3', onClick: resetTimer }, '重置'),
                    h('span', { className: 'ds-paper-timer-hint' },
                      `写作 ${paper.writing?.minutes || 30} 分 · 阅读 ${paper.reading?.minutes || 40} 分 · 翻译 ${paper.translation?.minutes || 10} 分`)),

                  paper.writing
                    ? h('div', { className: 'ds-paper-section' },
                        h('div', { className: 'ds-paper-section-head' },
                          h('span', { className: 'ds-paper-section-title' }, 'WRITING 写作'),
                          h('span', { className: 'ds-paper-section-meta' }, `${paper.writing.minutes} 分钟`),
                          h('span', { className: 'ds-spacer' }),
                          paper.writing.sample
                            ? h('button', {
                                type: 'button',
                                className: 'ds-btn3',
                                onClick: () => toggleSample('writing'),
                              }, showSample.writing ? '收起范文' : '查看参考范文')
                            : null),
                        h('div', { className: 'ds-paper-prompt' }, paper.writing.prompt),
                        showSample.writing && paper.writing.sample
                          ? h('div', { className: 'ds-paper-sample' }, paper.writing.sample)
                          : null,
                        paper.writing.tips.length
                          ? h('div', { className: 'ds-read-tips' },
                              paper.writing.tips.map((tip, index) =>
                                h('div', { key: index, className: 'ds-read-tip' }, tip)))
                          : null)
                    : null,

                  h('div', { className: 'ds-read-section' },
                    h('div', { className: 'ds-read-label' },
                      'READING',
                      h('b', null, `${questionCount} 题`),
                      h('span', { className: 'ds-spacer' }),
                      h('span', { className: 'ds-hint' },
                        submitted ? `答对 ${correctCount} / ${questionCount}` : `已答 ${answeredCount} / ${questionCount}`)),
                    h('div', { className: 'ds-paper-nav' },
                      paperPassages.map((passage, index) =>
                        h('span', { key: passage.id, className: 'ds-chip' }, `阅读 ${index + 1}`))),
                    paperPassages.map((passage, pIndex) =>
                      h('div', { key: passage.id, className: 'ds-paper-passage' },
                        h('div', { className: 'ds-paper-passage-title' },
                          `Passage ${pIndex + 1} · ${passage.title}`,
                          h('span', null, `${passage.wordCount} 词 · ${passage.questionCount} 题`)),
                        h('div', { className: 'ds-paper-passage-body' + (fontSize === 'normal' ? '' : ' is-' + fontSize) },
                          passage.paragraphs.map((text, index) =>
                            h('p', { key: index, className: 'ds-read-para' },
                              h('span', { className: 'ds-read-pnum' }, String(index + 1)),
                              text))),
                        h('div', { className: 'ds-read-quiz' },
                          passage.questions.map((question) => {
                            const key = `${passage.id}:${question.id}`
                            const picked = answers[key]
                            const right = submitted && picked === question.answer
                            return h('div', {
                              key,
                              className: 'ds-read-q' + (submitted ? (right ? ' is-right' : ' is-wrong') : ''),
                            },
                              h('div', { className: 'ds-read-q-head' },
                                h('span', { className: 'ds-read-q-num' }, String(questionNumber.get(key))),
                                h('span', { className: 'ds-read-q-stem' }, question.stem),
                                h('span', { className: 'ds-read-pill is-type' }, question.typeName)),
                              question.options.map((option, oIndex) => {
                                const chosen = picked === oIndex
                                let cls = 'ds-read-opt'
                                if (!submitted && chosen) cls += ' is-picked'
                                if (submitted && oIndex === question.answer) cls += ' is-right'
                                else if (submitted && chosen) cls += ' is-wrong'
                                return h('button', {
                                  key: oIndex,
                                  type: 'button',
                                  className: cls,
                                  disabled: submitted,
                                  onClick: () => setAnswers((current) => ({ ...current, [key]: oIndex })),
                                },
                                  h('span', { className: 'ds-read-opt-key' }, String.fromCharCode(65 + oIndex)),
                                  h('span', null, option + (submitted && oIndex === question.answer ? '  ✓' : '')))
                              }),
                              submitted && question.explain
                                ? h('div', { className: 'ds-read-explain' }, question.explain)
                                : null)
                          }))))),

                  submitted
                    ? h('div', { className: 'ds-read-scorecard' },
                        h('div', {
                          className: 'ds-read-ring',
                          style: { background: `conic-gradient(${categoryColor(paper.category)} ${scorePct * 3.6}deg, var(--ds-line) 0)` },
                        },
                          h('div', { className: 'ds-read-ring-inner' },
                            h('b', null, scorePct),
                            h('span', null, '分'))),
                        h('div', { className: 'ds-read-score-text' },
                          h('b', null, scorePct >= 60 ? '整套完成得不错' : '复盘错题再练一遍'),
                          h('span', { className: 'ds-hint' },
                            `答对 ${correctCount} / ${questionCount}，用时 ${formatClock(elapsed)}，分数已写入套题进度`),
                          h('div', { className: 'ds-paper-breakdown' },
                            paperPassages.map((passage) => {
                              const total = passage.questions.length
                              const right = passage.questions.reduce((sum, question) => (
                                sum + (answers[`${passage.id}:${question.id}`] === question.answer ? 1 : 0)
                              ), 0)
                              return h('div', { key: passage.id },
                                `${passage.title}：答对 `, h('b', null, `${right} / ${total}`))
                            })),
                          h('button', { type: 'button', className: 'ds-btn3', onClick: retryPaper }, '重做本套')))
                    : h('div', { className: 'ds-row' },
                        h('button', {
                          type: 'button',
                          className: 'ds-btn',
                          disabled: Boolean(busy),
                          onClick: submitPaper,
                        }, '提交整套答案'),
                        h('span', { className: 'ds-hint' },
                          '阅读题自动评分；写作与翻译对照参考范文自查')),

                  paper.translation
                    ? h('div', { className: 'ds-paper-section' },
                        h('div', { className: 'ds-paper-section-head' },
                          h('span', { className: 'ds-paper-section-title' }, 'TRANSLATION 翻译'),
                          h('span', { className: 'ds-paper-section-meta' }, `${paper.translation.minutes} 分钟`),
                          h('span', { className: 'ds-spacer' }),
                          paper.translation.reference
                            ? h('button', {
                                type: 'button',
                                className: 'ds-btn3',
                                onClick: () => toggleSample('translation'),
                              }, showSample.translation ? '收起参考译文' : '查看参考译文')
                            : null),
                        h('div', { className: 'ds-paper-prompt' }, paper.translation.prompt),
                        showSample.translation && paper.translation.reference
                          ? h('div', { className: 'ds-paper-sample' }, paper.translation.reference)
                          : null,
                        paper.translation.tips.length
                          ? h('div', { className: 'ds-read-tips' },
                              paper.translation.tips.map((tip, index) =>
                                h('div', { key: index, className: 'ds-read-tip' }, tip)))
                          : null)
                    : null,

                  h('div', { className: 'ds-actions' },
                    h('span', { className: 'ds-hint', style: { alignSelf: 'center' } }, '学习状态'),
                    STATUS_ACTIONS.map((item) =>
                      h('button', {
                        key: item.id,
                        type: 'button',
                        className: 'ds-action' + (selectedStatus === item.id ? ' is-on' : ''),
                        disabled: Boolean(busy),
                        onClick: () => patchPaper(paper.id, { status: item.id }),
                      }, item.label))),

                  h('div', { className: 'ds-meta' },
                    `${paper.categoryName} · ${paperMeta(paper)}${paper.progress.attempts ? ` · 已练 ${paper.progress.attempts} 次` : ''}${paper.progress.bestScore !== null ? ` · 最好 ${paper.progress.bestScore} 分` : ''}`))
              : h('div', { className: 'ds-insert' },
                  h('div', { className: 'ds-insert-mark' }, '套'),
                  h('div', { className: 'ds-insert-title' },
                    loadingPaper ? '正在读取套题…' : '选一套题开始'),
                  h('div', { className: 'ds-insert-text' },
                    '先开始计时，按写作 → 阅读 → 翻译的顺序完成；提交后查看整卷得分与逐题解析。'))),

        h('div', { className: 'ds-hint' },
          '整套练习按四级 / 六级 / 考研分类，每套含写作、3 篇阅读（12 道题）和翻译；阅读题自动评分，写作与翻译提供参考范文。'),
        h('div', { className: 'ds-hint' },
          '内置套题为原创模拟；历年真题原文受版权保护，如需练习自己合法获取的真题，可用 paper-import 导入本地 JSON。'),
      )
    }

    /* ── 学习主面板：科目 → 模块 → 内容 ─────────────────────────────────── */

    function StudyPanel() {
      useStyleOnce()
      const [home, setHome] = useState(null)
      const [subjectId, setSubjectId] = useState('')
      const [overview, setOverview] = useState(null)
      const [view, setView] = useState('subjects')
      const [moduleId, setModuleId] = useState('')
      const [notes, setNotes] = useState([])
      const [note, setNote] = useState(null)
      const [loadingHome, setLoadingHome] = useState(true)
      const [loadingSubject, setLoadingSubject] = useState(false)
      const [busy, setBusy] = useState('')
      const [err, setErr] = useState('')
      const [msg, setMsg] = useState('')

      const loadHome = useCallback(async (silent) => {
        if (!silent) setLoadingHome(true)
        try {
          const data = await jsonFetch(`${API}/home`)
          setHome(data)
        } catch (e) {
          setErr(`读取科目失败：${e.message}`)
        } finally {
          if (!silent) setLoadingHome(false)
        }
      }, [])

      useEffect(() => { loadHome() }, [loadHome])

      useEffect(() => {
        if (!msg) return undefined
        const timer = setTimeout(() => setMsg(''), 2400)
        return () => clearTimeout(timer)
      }, [msg])

      const fetchOverview = useCallback(async () => {
        const data = await jsonFetch(`${API}/overview?subject=${encodeURIComponent(subjectId)}`)
        setOverview(data)
        return data
      }, [subjectId])

      useEffect(() => {
        if (!subjectId) { setOverview(null); return }
        let alive = true
        setLoadingSubject(true)
        setErr('')
        fetchOverview()
          .catch((e) => { if (alive) setErr(`读取学习数据失败：${e.message}`) })
          .finally(() => { if (alive) setLoadingSubject(false) })
        return () => { alive = false }
      }, [subjectId, fetchOverview])

      const enterSubject = (id) => {
        setSubjectId(id)
        setView('subject')
        setModuleId('')
        setNotes([])
        setNote(null)
        setErr('')
        setMsg('')
      }

      const goHome = () => {
        setView('subjects')
        setSubjectId('')
        setOverview(null)
        setModuleId('')
        setNotes([])
        setNote(null)
        setErr('')
        setMsg('')
        loadHome(true)
      }

      const backToSubject = () => {
        setView('subject')
        setModuleId('')
        setNotes([])
        setNote(null)
        setErr('')
        setMsg('')
      }

      // 这些模块有自己的数据加载逻辑，不需要再走通用笔记列表。
      const SELF_LOADING_MODULES = new Set([
        'vocabulary', 'grammar', 'listening', 'reading', 'papers', 'competition',
        'higher-math', 'linear-algebra', 'xi-gai',
      ])

      const openModule = async (id) => {
        setModuleId(id)
        setView('module')
        setNote(null)
        setNotes([])
        setErr('')
        setMsg('')
        if (SELF_LOADING_MODULES.has(id) || C_MODULE_TAB[id] || CPP_MODULE_TAB[id] || PY_MODULE_TAB[id] || JAVA_MODULE_TAB[id] || GO_MODULE_TAB[id]) return
        setBusy('notes')
        try {
          const data = await jsonFetch(
            `${API}/notes?subject=${encodeURIComponent(subjectId)}&module=${encodeURIComponent(id)}`,
          )
          setNotes(data.notes || [])
        } catch (e) {
          setErr(`读取笔记失败：${e.message}`)
        } finally {
          setBusy('')
        }
      }

      const openNote = async (name) => {
        setBusy('note')
        setErr('')
        try {
          const data = await jsonFetch(
            `${API}/note?subject=${encodeURIComponent(subjectId)}&module=${encodeURIComponent(moduleId)}&name=${encodeURIComponent(name)}`,
          )
          setNote(data.note)
        } catch (e) {
          setErr(`读取笔记失败：${e.message}`)
        } finally {
          setBusy('')
        }
      }

      const toggleTask = async (moduleItem, task) => {
        setBusy(`task:${task.id}`)
        setErr('')
        try {
          await jsonFetch(`${API}/progress`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              subject: subjectId,
              module: moduleItem.id,
              task: task.id,
              done: !task.done,
            }),
          })
          await fetchOverview()
          setMsg(`已更新任务：${task.title}`)
        } catch (e) {
          setErr(`更新任务失败：${e.message}`)
        } finally {
          setBusy('')
        }
      }

      const refresh = async () => {
        if (busy) return
        if (view === 'subjects') {
          await loadHome(true)
          setMsg('已刷新')
          return
        }
        if (view === 'subject') {
          setBusy('refresh')
          setErr('')
          try {
            await fetchOverview()
            setMsg('已刷新')
          } catch (e) {
            setErr(`刷新失败：${e.message}`)
          } finally {
            setBusy('')
          }
        }
      }

      const activeSubject = home?.subjects?.find((item) => item.id === subjectId) || overview?.subject || null
      const activeModule = overview?.modules?.find((item) => item.id === moduleId) || null

      const modulePercent = (item) => {
        const totalTasks = Number(item?.progress?.total) || 0
        const done = Number(item?.progress?.done) || 0
        return totalTasks ? Math.round((done / totalTasks) * 100) : 0
      }

      const homeSummary = useMemo(() => {
        const list = home?.subjects || []
        const sum = (pick) => list.reduce((n, item) => n + (Number(pick(item)) || 0), 0)
        return {
          subjects: list.length,
          modules: sum((item) => item.stats?.moduleCount),
          notes: sum((item) => item.stats?.noteCount),
          done: sum((item) => item.stats?.taskDone),
          tasks: sum((item) => item.stats?.taskTotal),
        }
      }, [home])

      const heroAccent = activeModule
        ? accentStyle(activeModule.id)
        : accentStyle(activeSubject?.id || '', 0)

      // 首页：科目卡片
      if (view === 'subjects') {
        return h('div', { className: 'ds-panel' },
          h('div', { className: 'ds-panel-inner' },
            h('div', { className: 'ds-hero', style: accentStyle('', 0) },
              h('span', { className: 'ds-hero-mark', 'aria-hidden': 'true' }, '学'),
              h('div', { className: 'ds-hero-kicker' }, 'STUDY CENTER'),
              h('div', { className: 'ds-hero-head' },
                h('h1', { className: 'ds-title' }, '智能学习'),
                h('span', { className: 'ds-badge' }, 'STUDY'),
                h('div', { className: 'ds-spacer' }),
                h('button', { className: 'ds-btn ds-btn2', onClick: refresh, disabled: !!busy || loadingHome },
                  loadingHome ? '刷新中…' : '刷新')),
              h('p', { className: 'ds-intro' },
                '按科目组织学习内容。先选科目，再进模块：词汇模块提供四级 / 六级词库，其它模块用于任务清单和学习笔记。'),
              home?.subjects?.length
                ? h('div', { className: 'ds-kpis' },
                    h('div', { className: 'ds-kpi' }, h('b', null, homeSummary.subjects), h('span', null, '科目')),
                    h('div', { className: 'ds-kpi' }, h('b', null, homeSummary.modules), h('span', null, '学习模块')),
                    h('div', { className: 'ds-kpi' }, h('b', null, homeSummary.notes), h('span', null, '学习笔记')),
                    h('div', { className: 'ds-kpi' },
                      h('b', null, `${homeSummary.done}/${homeSummary.tasks}`),
                      h('span', null, '任务完成')))
                : null),

            err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,
            msg ? h('div', { className: 'ds-msg', role: 'status' }, msg) : null,

            loadingHome && !home
              ? h('div', { className: 'ds-card' }, h('div', { className: 'ds-empty' }, '正在读取科目…'))
              : home?.subjects?.length
                ? h('div', { className: 'ds-subjects' },
                    home.subjects.map((subject, index) => {
                      const percent = subject.stats.taskTotal
                        ? Math.round((subject.stats.taskDone / subject.stats.taskTotal) * 100)
                        : 0
                      return h('button', {
                        key: subject.id,
                        type: 'button',
                        className: 'ds-subject',
                        style: accentStyle(subject.id, index),
                        onClick: () => enterSubject(subject.id),
                        title: subject.description,
                      },
                        h('div', { className: 'ds-subject-head' },
                          h('span', { className: 'ds-badge-big' }, subject.badge),
                          h('span', { className: 'ds-subject-name' }, subject.name),
                          h('span', { className: 'ds-spacer' }),
                          h('span', { className: 'ds-badge' },
                            subject.stats.moduleCount ? `${subject.stats.moduleCount} 个模块` : '内容建设中')),
                        h('div', { className: 'ds-subject-desc' }, subject.description),
                        subject.modules.length
                          ? h('div', { className: 'ds-subject-mods' },
                              subject.modules.map((item) => h('span', { key: item.id, className: 'ds-mini' }, item.name)))
                          : h('div', { className: 'ds-subject-mods' },
                              h('span', { className: 'ds-mini' }, '模块规划中')),
                        h('div', { className: 'ds-subject-stats' },
                          h('span', null, '笔记 ', h('b', null, subject.stats.noteCount), ' 篇'),
                          h('span', null, '任务 ', h('b', null, `${subject.stats.taskDone}/${subject.stats.taskTotal}`))),
                        h('div', { className: 'ds-subject-foot' },
                          subject.stats.taskTotal
                            ? h('div', { className: 'ds-progress ds-subject-bar' },
                                h('div', {
                                  className: 'ds-progress-fill' + (percent >= 100 ? ' is-done' : ''),
                                  style: { width: percent + '%' },
                                }))
                            : h('span', { className: 'ds-hint' },
                                subject.stats.moduleCount ? '按模块推进学习' : '内容建设中'),
                          h('span', { className: 'ds-subject-arrow' },
                            !subject.stats.moduleCount ? '敬请期待'
                              : subject.stats.taskTotal ? `${percent}% · 进入学习 →`
                              : '进入学习 →')))
                    }))
                : h('div', { className: 'ds-card' }, h('div', { className: 'ds-empty' }, '没有可展示的科目。')),
          ))
      }

      // 科目页 / 模块页
      const widePanel = view === 'module'
        && (moduleId === 'higher-math' || moduleId === 'linear-algebra' || moduleId === 'xi-gai')
      return h('div', { className: 'ds-panel' },
        h('div', { className: 'ds-panel-inner' + (widePanel ? ' is-wide' : ''), style: heroAccent },
          h('div', { className: 'ds-crumb' },
            h('button', { type: 'button', className: 'ds-crumb-btn', onClick: goHome }, '全部科目'),
            h('span', null, '/'),
            view === 'module'
              ? h('button', { type: 'button', className: 'ds-crumb-btn', onClick: backToSubject }, activeSubject?.name || subjectId)
              : h('span', null, activeSubject?.name || subjectId),
            view === 'module' && activeModule
              ? h('span', null, '/')
              : null,
            view === 'module' && activeModule
              ? h('span', null, activeModule.name)
              : null),

          h('div', { className: 'ds-hero', style: heroAccent },
            h('span', { className: 'ds-hero-mark', 'aria-hidden': 'true' },
              activeModule?.short || activeSubject?.badge || '学'),
            h('div', { className: 'ds-hero-kicker' },
              view === 'module' ? `MODULE · ${activeModule?.name || ''}` : 'SUBJECT'),
            h('div', { className: 'ds-hero-head' },
              h('h1', { className: 'ds-title' }, activeSubject?.name || '学习'),
              activeSubject?.badge ? h('span', { className: 'ds-badge' }, activeSubject.badge) : null,
              h('div', { className: 'ds-spacer' }),
              view === 'subject'
                ? h('button', { className: 'ds-btn ds-btn2', onClick: refresh, disabled: !!busy || loadingSubject },
                    busy === 'refresh' ? '刷新中…' : '刷新')
                : null),
            h('p', { className: 'ds-intro' },
              view === 'module' && activeModule
                ? activeModule.intro
                : (activeSubject?.description || '选择一个模块开始学习。'))),

          err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,
          msg ? h('div', { className: 'ds-msg', role: 'status' }, msg) : null,

          loadingSubject && !overview
            ? h('div', { className: 'ds-card' }, h('div', { className: 'ds-empty' }, '正在读取学习数据…'))
            : !overview
              ? h('div', { className: 'ds-card' }, h('div', { className: 'ds-empty' }, '还没有可展示的学习数据。'))
              : view === 'subject'
                ? h('div', { className: 'ds-col' },
                    h('div', { className: 'ds-stats' },
                      h('span', { className: 'ds-stat' }, '模块 ', h('b', null, overview.modules.length)),
                      h('span', { className: 'ds-stat' }, '笔记 ', h('b', null, overview.totals.notes)),
                      h('span', { className: 'ds-stat' }, '任务完成 ',
                        h('b', null, `${overview.totals.done}/${overview.totals.tasks}`)),
                      h('span', { className: 'ds-stat' }, '总完成度 ', h('b', null,
                        `${overview.totals.tasks ? Math.round((overview.totals.done / overview.totals.tasks) * 100) : 0}%`))),
                    overview.modules.length
                      ? h('div', { className: 'ds-hint' }, '点任意模块进入学习；词汇模块内置四 / 六级词库，阅读模块内置四级 / 六级 / 考研题库，C 语言、C++、Python、Java 与 Go 模块各含系统学习、题目与速查三个子模块，高等数学、线性代数与习概模块内置系统学习知识库。')
                      : null,
                    overview.modules.length === 0
                      ? h('div', { className: 'ds-card' },
                          h('div', { className: 'ds-empty' },
                            '这个科目的学习内容还在建设中，后续会在这里展示模块。'))
                      : h('div', { className: 'ds-grid' },
                      overview.modules.map((item, index) => {
                        const percent = modulePercent(item)
                        return h('button', {
                          key: item.id,
                          type: 'button',
                          className: 'ds-module',
                          style: accentStyle(item.id, index),
                          onClick: () => openModule(item.id),
                          title: item.intro,
                        },
                          h('div', { className: 'ds-module-head' },
                            h('span', { className: 'ds-badge-big' }, item.short),
                            h('span', { className: 'ds-module-name' }, item.name),
                            h('span', { className: 'ds-spacer' }),
                            h('span', { className: 'ds-count' },
                              item.id === 'vocabulary' ? '词库'
                                : item.id === 'grammar' ? '语法库'
                                : item.id === 'listening' ? '听力库'
                                : item.id === 'reading' ? '阅读库'
                                : item.id === 'papers' ? '套题库'
                                : item.id === 'competition' ? '刷题'
                                : item.id === 'higher-math' || item.id === 'linear-algebra' || item.id === 'xi-gai' ? '系统学习'
                                : item.id === 'c-lang' || item.id === 'cpp-lang' || item.id === 'py-lang' || item.id === 'java-lang' || item.id === 'go-lang' ? '3 个子模块'
                                : `${item.noteCount} 篇`)),
                          h('div', { className: 'ds-module-intro' }, item.intro),
                          item.id === 'vocabulary'
                            ? h('div', { className: 'ds-hint' }, '四级核心 + 六级大纲 · 美音 / 英音')
                            : item.id === 'grammar'
                            ? h('div', { className: 'ds-hint' }, '时态 / 规则 / 例句 / 易错点')
                            : item.id === 'listening'
                            ? h('div', { className: 'ds-hint' }, 'VOA 真人原声 / 原文 / 译文 / 理解题')
                            : item.id === 'reading'
                            ? h('div', { className: 'ds-hint' }, '四级 / 六级 / 考研 · 多题型阅读')
                            : item.id === 'papers'
                            ? h('div', { className: 'ds-hint' }, '四级 / 六级 / 考研 · 整卷计时')
                            : item.id === 'competition'
                            ? h('div', { className: 'ds-hint' }, '按网站难度自动挑题 · AI 写学习笔记')
                            : item.id === 'c-lang'
                            ? h('div', { className: 'ds-hint' }, '系统学习 · 题目练习 · 库函数汇总')
                            : item.id === 'cpp-lang'
                            ? h('div', { className: 'ds-hint' }, '系统学习 · 题目练习 · 标准库速查')
                            : item.id === 'py-lang'
                            ? h('div', { className: 'ds-hint' }, '系统学习 · 题目练习 · 标准库速查')
                            : item.id === 'java-lang'
                            ? h('div', { className: 'ds-hint' }, '系统学习 · 题目练习 · 标准库速查')
                            : item.id === 'go-lang'
                            ? h('div', { className: 'ds-hint' }, '系统学习 · 题目练习 · 标准库速查')
                            : item.id === 'higher-math'
                            ? h('div', { className: 'ds-hint' }, '系统学习 · 独立习题库 · 公式速查')
                            : item.id === 'linear-algebra'
                            ? h('div', { className: 'ds-hint' }, '系统学习 · 习题库 · 知识框架 / 考点')
                            : item.id === 'xi-gai'
                            ? h('div', { className: 'ds-hint' }, '导论 + 17 章 · 核心表述 / 材料分析')
                            : h('div', { className: 'ds-module-foot' },
                                h('div', { className: 'ds-progress', style: { flex: 1 } },
                                  h('div', {
                                    className: 'ds-progress-fill' + (item.progress.done >= item.progress.total && item.progress.total ? ' is-done' : ''),
                                    style: { width: percent + '%' },
                                  })),
                                h('span', { className: 'ds-module-pct' }, `${percent}%`)),
                          h('div', { className: 'ds-meta' },
                            item.id === 'vocabulary' ? '进入词库学习 →'
                              : item.id === 'grammar' ? '进入语法库 →'
                              : item.id === 'listening' ? '进入听力库 →'
                              : item.id === 'reading' ? '进入阅读库 →'
                              : item.id === 'papers' ? '进入套题库 →'
                              : item.id === 'competition' ? '进入竞赛刷题 →'
                              : item.id === 'cpp-lang' ? '进入 C++ 学习 →'
                              : item.id === 'py-lang' ? '进入 Python 学习 →'
                              : item.id === 'java-lang' ? '进入 Java 学习 →'
                              : item.id === 'go-lang' ? '进入 Go 学习 →'
                              : item.id === 'higher-math' ? '进入高等数学学习 →'
                              : item.id === 'linear-algebra' ? '进入线性代数学习 →'
                              : item.id === 'xi-gai' ? '进入习概学习 →'
                              : C_MODULE_TAB[item.id] ? '进入 C 语言学习 →'
                              : `任务 ${item.progress.done} / ${item.progress.total}`))
                      })))
                : moduleId === 'vocabulary'
                  ? h(VocabularyPanel)
                  : moduleId === 'grammar'
                  ? h(GrammarPanel)
                  : moduleId === 'listening'
                  ? h(ListeningPanel)
                  : moduleId === 'reading'
                  ? h(ReadingPanel)
                  : moduleId === 'papers'
                  ? h(PapersPanel)
                  : moduleId === 'competition'
                    ? h(QuestionPanel)
                    : moduleId === 'higher-math'
                    ? h(HigherMathPanel)
                    : moduleId === 'linear-algebra'
                    ? h(LinearAlgebraPanel)
                    : moduleId === 'xi-gai'
                    ? h(XiGaiPanel)
                    : GO_MODULE_TAB[moduleId]
                    ? h(GoLanguagePanel, { key: moduleId, moduleId })
                    : JAVA_MODULE_TAB[moduleId]
                    ? h(JavaLanguagePanel, { key: moduleId, moduleId })
                    : PY_MODULE_TAB[moduleId]
                    ? h(PyLanguagePanel, { key: moduleId, moduleId })
                    : CPP_MODULE_TAB[moduleId]
                    ? h(CppLanguagePanel, { key: moduleId, moduleId })
                    : C_MODULE_TAB[moduleId]
                    ? h(CLanguagePanel, { key: moduleId, moduleId })
                    : activeModule
                    ? h('div', { className: 'ds-card ds-detail' },
                        h('div', { className: 'ds-detail-head' },
                          h('h3', { className: 'ds-detail-title' }, `${activeModule.name} · 学习框架`),
                          h('span', { className: 'ds-badge' }, `完成度 ${modulePercent(activeModule)}%`),
                          h('span', { className: 'ds-spacer' }),
                          h('button', { className: 'ds-btn3', onClick: backToSubject }, '返回模块')),
                        h('div', { className: 'ds-two-col' },
                          h('div', { className: 'ds-card' },
                            h('div', { className: 'ds-card-title' }, '学习任务'),
                            h('div', { className: 'ds-col' },
                              activeModule.tasks.map((task) =>
                                h('label', { key: task.id, className: 'ds-check' },
                                  h('input', {
                                    type: 'checkbox',
                                    checked: !!task.done,
                                    disabled: busy === `task:${task.id}`,
                                    onChange: () => toggleTask(activeModule, task),
                                  }),
                                  h('span', { className: task.done ? 'is-done' : '' }, task.title)))),
                            activeModule.goals?.length
                              ? h('div', { className: 'ds-goals' },
                                  h('div', { className: 'ds-label', style: { marginBottom: '2px' } }, '阶段目标'),
                                  activeModule.goals.map((goal, index) => h('div', { key: index, className: 'ds-goal' }, goal)))
                              : null),
                          h('div', { className: 'ds-card' },
                            h('div', { className: 'ds-row' },
                              h('div', { className: 'ds-card-title' }, `学习笔记（${notes.length}）`),
                              h('span', { className: 'ds-spacer' }),
                              h('span', { className: 'ds-hint' }, busy === 'notes' ? '读取中…' : '')),
                            notes.length
                              ? h('div', { className: 'ds-notes' },
                                  notes.map((item) =>
                                    h('button', {
                                      key: item.name,
                                      type: 'button',
                                      className: 'ds-note' + (note?.name === item.name ? ' is-active' : ''),
                                      onClick: () => openNote(item.name),
                                      title: item.name,
                                    },
                                      h('span', { className: 'ds-note-title' }, item.title || item.name),
                                      h('span', { className: 'ds-meta' }, fmtTime(item.updatedAt)))))
                              : h('div', { className: 'ds-empty' },
                                  '这个模块还没有笔记。可以让 AI 通过 tools/study.mjs 写入，或把 Markdown 放进模块目录。'),
                            note
                              ? h('div', { className: 'ds-note-view' },
                                  h('div', { className: 'ds-row' },
                                    h('span', { className: 'ds-note-title', style: { fontWeight: 600 } }, note.title || note.name),
                                    h('span', { className: 'ds-spacer' }),
                                    h(CopyButton, { text: note.content || '', label: '复制笔记' }),
                                    h('button', { className: 'ds-btn3', onClick: () => setNote(null) }, '关闭')),
                                  h('pre', { className: 'ds-pre' }, note.content || ''))
                              : null)))
                    : h('div', { className: 'ds-card' }, h('div', { className: 'ds-empty' }, '模块不存在。')),
        ))
    }

    /* ── 侧边栏图标与挂载 ───────────────────────────────────────────────── */

    function StudyIcon() {
      return h('svg', {
        width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true', focusable: 'false',
      },
        h('path', {
          d: 'M4 5.5C6.7 4.4 9.3 4.4 12 5.5C14.7 4.4 17.3 4.4 20 5.5V18.5C17.3 17.4 14.7 17.4 12 18.5C9.3 17.4 6.7 17.4 4 18.5V5.5Z',
          stroke: 'currentColor', strokeWidth: 1.7, strokeLinejoin: 'round',
        }),
        h('path', { d: 'M12 5.5V18.5', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }),
        h('path', { d: 'M7 9H9.5M7 12H9.5M14.5 9H17M14.5 12H17', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }))
    }

    function apply(ctx) {
      ctx.effect(() =>
        ctx.slots.inject('settings.section', () =>
          ctx.slots.register(
            { name: 'settings.section', id: 'study', order: 8, label: () => '学习' },
            StudySettings,
          )))

      ctx.effect(() =>
        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            { name: 'sidebar.panellist', id: 'dsh-study', order: 34, label: () => '智能学习' },
            StudyIcon,
          )))

      ctx.effect(() =>
        ctx.slots.inject('main', () =>
          ctx.slots.register({ name: 'main', key: 'dsh-study' }, StudyPanel)))
    }

    exports.apply = apply
    exports.inject = ['slots']
    exports.StudySettings = StudySettings
    exports.StudyPanel = StudyPanel
    exports.VocabularyPanel = VocabularyPanel
    exports.GrammarPanel = GrammarPanel
    exports.ListeningPanel = ListeningPanel
    exports.ReadingPanel = ReadingPanel
    exports.PapersPanel = PapersPanel
    exports.CLanguagePanel = CLanguagePanel
    exports.CppLanguagePanel = CppLanguagePanel
    exports.PyLanguagePanel = PyLanguagePanel
    exports.JavaLanguagePanel = JavaLanguagePanel
    exports.GoLanguagePanel = GoLanguagePanel
    exports.MathPanel = MathPanel
    exports.LinearAlgebraPanel = LinearAlgebraPanel
    exports.XiGaiPanel = XiGaiPanel
    exports.StudyIcon = StudyIcon
    exports.QuestionSection = QuestionSection
    exports.NotebookPage = NotebookPage
    // 仅给单元测试用：验证分词器与筛选逻辑不丢字符
    exports.__test = {
      nbTokenizeLine,
      nbHighlight,
      nbTokenizePythonLine,
      nbHighlightPython,
      nbHighlightJava,
      nbFilterProblems,
    }
    return module.exports
  },
})
