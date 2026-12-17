/**
 * 竞赛刷题（dsh-question）：AI 刷题 IDE / 题库 / 学习笔记 / 自刷笔记 / 错题本
 * 由 tools/split-client.mjs 自动拆分生成（源主体来自原 client/index.js）。
 */

import { h, useCallback, useEffect, useMemo, useRef, useState } from './react.js'
import { apiFetch, timeoutSignal } from './shared.js'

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
  // 题库列表表格：参考 dsh-video 工具箱表格规范（细线分隔 + 表头底色）
  ".dq-table{width:100%;border-collapse:collapse;font-size:12.5px;min-width:640px}",
  ".dq-table th{text-align:left;padding:8px 10px;border-bottom:1px solid var(--dq-line-strong);background:var(--dq-surface-2);font-weight:600;font-size:11.5px;color:var(--dq-text-2);letter-spacing:.03em;white-space:nowrap}",
  ".dq-table td{padding:7px 10px;border-bottom:1px solid var(--dq-line);color:var(--dq-text);vertical-align:middle}",
  ".dq-table tbody tr{cursor:pointer}",
  ".dq-table tbody tr:hover{background:var(--dq-accent-soft)}",
  ".dq-table tbody tr.is-active{background:var(--dq-accent-soft);box-shadow:inset 2px 0 0 var(--dq-accent)}",
  // 主题变量包：给学习笔记/自刷笔记等非 .dq 页面复用 dq-table 样式
  ".dq-vars{--dq-accent:var(--dsw-alias-brand-primary,#5b8cff);--dq-accent-soft:var(--dsw-alias-brand-primary-soft,rgba(91,140,255,.12));--dq-surface:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.06));--dq-surface-2:var(--dsw-alias-bg-layer-3,rgba(127,127,127,.1));--dq-line:var(--dsw-alias-border-l2,rgba(127,127,127,.2));--dq-line-strong:var(--dsw-alias-border-l3,rgba(127,127,127,.34));--dq-text:var(--dsw-alias-label-primary,#1f2329);--dq-text-2:var(--dsw-alias-label-secondary,#4e5969);--dq-text-3:var(--dsw-alias-label-tertiary,#86909c)}",
  ".dq-vars .dq-table{min-width:520px}",
  ".dq-table th.dq-sort{cursor:pointer;user-select:none}",
  ".dq-table th.dq-sort:hover{color:var(--dq-accent)}",
  ".dq-table th .dq-arrow{font-size:10px;margin-left:3px}",
  // 紧凑筛选栏：小号输入 / 按钮 / 徽标，给表格腾空间
  ".dq-filter{display:flex;flex-wrap:wrap;align-items:center;gap:6px}",
  ".dq-mini{font-size:12px;padding:4px 8px;height:auto;border-radius:7px}",
  ".dq-mini.dq-chip{padding:3px 11px}",
  ".dq-mini.dq-btn,.dq-mini.dq-btn2{padding:4px 10px}",
  ".dq-mini.dq-input{padding:4px 9px}",
  ".dq-mini.dq-label{font-size:12px}",
  ".dq-load-more{width:100%;text-align:center;padding:10px 0;color:var(--dq-text-3);font-size:12px;background:transparent;border:none;cursor:pointer}",
  ".dq-load-more:hover{color:var(--dq-accent)}",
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
  ".dq{max-width:none;--dq-accent:var(--dsw-alias-brand-primary,#5b8cff);--dq-accent-soft:var(--dsw-alias-brand-primary-soft,rgba(91,140,255,.12));--dq-surface:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.06));--dq-surface-2:var(--dsw-alias-bg-layer-3,rgba(127,127,127,.1));--dq-line:var(--dsw-alias-border-l2,rgba(127,127,127,.2));--dq-line-strong:var(--dsw-alias-border-l3,rgba(127,127,127,.34));--dq-text:var(--dsw-alias-label-primary,#1f2329);--dq-text-2:var(--dsw-alias-label-secondary,#4e5969);--dq-text-3:var(--dsw-alias-label-tertiary,#86909c);--dq-elev:0 1px 2px rgba(15,23,42,.04),0 14px 34px rgba(4,7,18,.14);--dq-brand-grad:linear-gradient(135deg,#6d7cff 0%,#9b6bff 100%);--dq-accent-grad:linear-gradient(135deg,#6d7cff 0%,#9b6bff 100%)}",
  // 做题模块面板解除限宽，工作台完全铺满可用宽度
  ".ds-panel-inner.ds-full{max-width:none!important;padding-left:18px;padding-right:18px}",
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
  /* ── V6：dsh-video 同款视觉语言（页面光晕 / 卡片光效 / 全局交互反馈） ── */
  ".dq{background:radial-gradient(1100px 540px at 8% -12%,rgba(109,124,255,.13),transparent 62%),radial-gradient(900px 480px at 100% -4%,rgba(155,107,255,.09),transparent 58%)}",
  ".dq ::-webkit-scrollbar{width:10px;height:10px}",
  ".dq ::-webkit-scrollbar-track{background:transparent}",
  ".dq ::-webkit-scrollbar-thumb{background:rgba(127,127,127,.28);border-radius:999px;border:2px solid transparent;background-clip:padding-box}",
  ".dq ::-webkit-scrollbar-thumb:hover{background:rgba(127,127,127,.44);border:2px solid transparent;background-clip:padding-box}",
  ".dq ::selection{background:rgba(109,124,255,.34)}",
  ".dq button{transition:box-shadow .16s ease,background .16s ease,border-color .16s ease,color .16s ease,opacity .16s ease}",
  ".dq button:not(.dq-btn):hover:not(:disabled){box-shadow:0 6px 18px rgba(4,7,18,.22)}",
  ".dq button:not(.dq-btn):active:not(:disabled){opacity:.9}",
  ".dq button:focus-visible{outline:none;box-shadow:0 0 0 2px var(--dsw-alias-bg-base,#101320),0 0 0 4px rgba(109,124,255,.5)}",
  ".dq input:hover,.dq select:hover,.dq textarea:hover{border-color:var(--dq-line-strong)}",
  ".dq input:focus,.dq select:focus,.dq textarea:focus{outline:none;border-color:#6d7cff!important;box-shadow:0 0 0 3px rgba(109,124,255,.17)!important}",
  ".dq .dq-card{position:relative;animation:dq-fade .22s ease backwards}",
  ".dq .dq-card::before{content:'';position:absolute;left:18px;right:18px;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(109,124,255,.42),transparent);pointer-events:none}",
  ".dq .dq-card:hover{border-color:color-mix(in srgb,var(--dq-accent) 32%,var(--dq-line))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 18px 42px rgba(4,7,18,.22)}",
  "@keyframes dq-fade{from{opacity:0}to{opacity:1}}",
  // 原生 select 下拉弹层定制：appearance:base-select（旧内核自动退回原生控件）
  ".dq select,.dq select::picker(select){appearance:base-select}",
  ".dq select::picker(select){margin-top:6px;padding:6px;min-width:anchor-size(width);max-width:min(92vw,400px);max-height:min(320px,60vh);overflow:auto;background-color:var(--dsw-alias-bg-layer-3,#353638);background-image:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.01));border:1px solid var(--dsw-alias-border-l3,rgba(255,255,255,.22));border-radius:12px;color:var(--dsw-alias-label-primary,#e9eaee);font-family:inherit;font-size:13px;box-shadow:0 24px 64px rgba(0,0,0,.62),0 0 0 1px rgba(0,0,0,.25)}",
  ".dq select option{min-height:34px;line-height:34px;padding:0 10px;border-radius:8px;background-color:transparent;color:inherit;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".dq select option+option{margin-top:2px}",
  ".dq select option:hover{background-color:rgba(109,124,255,.2)}",
  ".dq select option:checked{background-color:rgba(109,124,255,.3);color:#fff;font-weight:600}",
  ".dq select option::checkmark{color:var(--dsw-alias-brand-primary,#6d7cff);margin-inline-end:8px}",
  ".dq select::picker-icon{color:var(--dsw-alias-label-secondary,#9aa1b5);margin-left:6px;transition:transform .16s ease}",
  ".dq select:open::picker-icon{transform:rotate(180deg)}",
  // 表格斑马纹（行 hover 已有 accent-soft）
  ".dq-table tbody tr:nth-child(even){background:rgba(127,127,127,.05)}",
  /* ── V5：刷题编译器（行号 + 语法高亮编辑器 + 运行结果面板） ───── */
  ".dq-ide-bar{display:flex;align-items:center;gap:7px;flex-wrap:wrap}",
  ".dq-ide-wrap{position:relative;border:1px solid var(--dq-line);border-radius:12px;overflow:hidden;background:color-mix(in srgb,var(--dq-surface-2) 70%,transparent)}",
  ".dq-ide-wrap:focus-within{border-color:var(--dq-accent);box-shadow:0 0 0 3px var(--dq-accent-soft)}",
  ".dq-ide-gutter{position:absolute;left:0;top:0;bottom:0;width:var(--dq-ide-gw,44px);padding:10px 0;overflow:hidden;text-align:right;box-sizing:border-box;background:rgba(127,127,127,.06);border-right:1px solid var(--dq-line);color:var(--dq-text-3);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:var(--dq-ide-gutter-fs,12px);line-height:var(--dq-ide-lh,21px);user-select:none;pointer-events:none}",
  // 行号格子高度必须跟随 --dq-ide-lh，否则字号放大后行号与代码行逐行错位
  ".dq-ide-gutter>div{padding-right:9px;height:var(--dq-ide-lh,21px)}",
  ".dq-ide-code,.dq-ide-hl{position:absolute;inset:0;margin:0;border:0;padding:10px 12px 10px calc(var(--dq-ide-gw,44px) + 12px);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:var(--dq-ide-fs,13px);line-height:var(--dq-ide-lh,21px);letter-spacing:0;tab-size:2;white-space:pre;overflow:auto;box-sizing:border-box}",
  ".dq-ide-code{z-index:2;resize:none;background:transparent;color:transparent;-webkit-text-fill-color:transparent;caret-color:var(--dq-accent);outline:none;caret-shape:bar}",
  ".dq-ide-code::selection{background:color-mix(in srgb,var(--dq-accent) 34%,transparent);-webkit-text-fill-color:var(--dq-text)}",
  ".dq-ide-hl{z-index:1;pointer-events:none;color:var(--dq-text);overflow:hidden;overflow-wrap:normal;overflow-x:hidden}",
  ".dq-ide-hl>div{height:var(--dq-ide-lh,21px);min-height:var(--dq-ide-lh,21px)}",
  ".dq-ide-hl .tok-kw{color:var(--dsw-alias-brand-primary,#5b8cff);font-weight:600}",
  ".dq-ide-hl .tok-type{color:var(--dsw-alias-state-warn-primary,#c9902a)}",
  ".dq-ide-hl .tok-str{color:var(--dsw-alias-state-success-primary,#2ea121)}",
  ".dq-ide-hl .tok-num{color:var(--dsw-alias-state-error-primary,#dc5050)}",
  ".dq-ide-hl .tok-com{color:var(--dq-text-3);font-style:italic}",
  ".dq-ide-hl .tok-fn{color:var(--dsw-alias-brand-primary,#5b8cff)}",
  ".dq-ide-hl .tok-op{color:var(--dq-text-2)}",
  ".dq-ide-tabs{display:flex;gap:4px;border-bottom:1px solid var(--dq-line);margin:2px 0 0}",
  ".dq-ide-tab{border:none;border-bottom:2px solid transparent;background:transparent;color:var(--dq-text-3);font-size:12.5px;font-weight:600;padding:8px 12px;cursor:pointer;white-space:nowrap}",
  ".dq-ide-tab:hover{color:var(--dq-text)}",
  ".dq-ide-tab.dq-on{color:var(--dq-accent);border-bottom-color:var(--dq-accent)}",
  ".dq-ide-panel{min-height:132px;max-height:300px;overflow:auto;padding:10px 12px;font-size:12.5px;line-height:19px}",
  ".dq-ide-out{margin:0;white-space:pre-wrap;word-break:break-all;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:19px;background:color-mix(in srgb,var(--dq-surface-2) 70%,transparent);border:1px solid var(--dq-line);border-radius:9px;padding:9px 11px;max-height:220px;overflow:auto}",
  // 编译错误块：多行报错按原始换行逐条展示，红色调 + 限高滚动，不再堆成一行
  ".dq-ide-err{margin:0;white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:19px;color:var(--dsw-alias-state-error-primary,#dc5050);background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#dc5050) 8%,transparent);border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary,#dc5050) 30%,transparent);border-radius:9px;padding:9px 11px;max-height:190px;overflow:auto}",
  ".dq-ide-verdict{display:inline-flex;align-items:center;justify-content:center;min-width:58px;padding:3px 9px;border-radius:7px;font:700 11px/18px ui-monospace,Consolas,monospace;letter-spacing:.04em;border:1px solid var(--dq-line);background:color-mix(in srgb,var(--dq-surface-2) 80%,transparent);color:var(--dq-text-2)}",
  ".dq-ide-verdict.is-ac{color:var(--dsw-alias-state-success-primary,#2ea121);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary,#2ea121) 42%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#2ea121) 12%,transparent)}",
  ".dq-ide-verdict.is-wa,.dq-ide-verdict.is-re,.dq-ide-verdict.is-ce{color:var(--dsw-alias-state-error-primary,#dc5050);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary,#dc5050) 42%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#dc5050) 12%,transparent)}",
  ".dq-ide-verdict.is-tle{color:var(--dsw-alias-state-warn-primary,#c9902a);border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#c9902a) 42%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#c9902a) 12%,transparent)}",
  ".dq-ide-score{font-size:22px;font-weight:800;line-height:28px;letter-spacing:-.02em}",
  ".dq-ide-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}",
  ".dq-ide-sub{color:var(--dq-text-3);font-size:11.5px;line-height:18px}",
  "@media (max-width:760px){.dq-ide-code,.dq-ide-hl{padding-left:48px}.dq-ide-gutter{width:36px}}",
  // AI 提示抽屉：固定在视口右侧，避免被工作台高度挤出可视区
  ".dq-help-mask{position:fixed;inset:0;z-index:9999;background:rgba(6,9,20,.55);display:flex;justify-content:flex-end;align-items:stretch}",
  ".dq-help-drawer{width:min(600px,94vw);height:100%;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;padding:18px 20px;background:var(--dsw-alias-bg-layer-2,#151a2b);border-left:1px solid var(--dq-line);box-shadow:-24px 0 70px rgba(0,0,0,.5);overflow:auto}",
  ".dq-help-head{display:flex;align-items:center;gap:10px;position:sticky;top:-18px;margin:-18px -20px 0;padding:16px 20px;background:var(--dsw-alias-bg-layer-2,#151a2b);border-bottom:1px solid var(--dq-line);z-index:2}",
  ".dq-help-title{font-size:15px;font-weight:700;color:var(--dq-text)}",
  ".dq-help-card{padding:12px 14px;border:1px solid var(--dq-line);border-radius:11px;background:color-mix(in srgb,var(--dq-surface-2) 70%,transparent)}",
  ".dq-help-card.is-me{border-color:color-mix(in srgb,var(--dq-accent) 42%,var(--dq-line));background:color-mix(in srgb,var(--dq-accent) 10%,transparent)}",
  ".dq-help-role{font-size:11px;font-weight:700;letter-spacing:.08em;color:var(--dq-text-3);margin-bottom:6px}",
  // AI 回复里的代码块：独立成框，等宽字体 + 限高滚动
  ".dq-help-codebox{margin:8px 0;border:1px solid color-mix(in srgb,var(--dq-accent) 30%,var(--dq-line));border-radius:9px;background:color-mix(in srgb,#0a0f1e 72%,transparent);overflow:hidden}",
  ".dq-help-codehead{display:flex;align-items:center;gap:8px;padding:5px 10px;border-bottom:1px solid color-mix(in srgb,var(--dq-accent) 22%,var(--dq-line));background:color-mix(in srgb,var(--dq-accent) 8%,transparent)}",
  ".dq-help-codelang{font-size:10.5px;font-weight:700;letter-spacing:.08em;color:var(--dq-text-3)}",
  ".dq-help-code{margin:0;padding:10px 12px;font:12.5px/20px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre;overflow:auto;max-height:340px;color:var(--dq-text)}",
  ".dq-help-inline{padding:1px 5px;border-radius:5px;background:color-mix(in srgb,var(--dq-accent) 14%,transparent);border:1px solid color-mix(in srgb,var(--dq-accent) 26%,transparent);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.9em;color:var(--dq-text)}",
  ".dq-soln-link{display:inline-flex;align-items:center;justify-content:center;text-decoration:none;height:36px;line-height:34px}",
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

  // 清除洛谷 Cookie：走专用标记，避免「保存设置」时把空值误存进去
  const clearLuoguCookie = async () => {
if (busy) return;
setBusy("clear");
setErr("");
setMsg("");
try {
  const r = await apiFetch(`${QAPI}/settings`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
    body: JSON.stringify({ config: cfg, clearLuoguCookie: true }),
  });
  const j = await r.json();
  if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
  setCfg(j.config);
  setMsg("✓ 洛谷 Cookie 已清除");
} catch (e) {
  setErr(`清除失败：${e.message}`);
} finally {
  setBusy("");
}
  };

  const tiers = site?.tiers || [];

  return h("div", { className: "dq" },
h("div", { className: "dq-hero" },
  h("div", { className: "dq-hero-head" },
    h("h2", { className: "dq-title" }, "AI刷题"),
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
        ? h("div", { style: { overflowX: "auto", marginTop: "2px" } },
            h("table", { className: "dq-table" },
              h("thead", null, h("tr", null,
                h("th", { style: { width: 44 } }, "#"),
                h("th", null, "题目"),
                h("th", { style: { width: 150 } }, "操作"))),
              h("tbody", null, job.entries.map((e, i) =>
                h("tr", { key: (e.relDir || i), onClick: () => openEntry(e.codeRel || `${e.relDir}/solution.cpp`) },
                  h("td", { style: { fontFamily: "ui-monospace,Consolas,monospace", color: "var(--dq-text-2)" } }, String(i + 1)),
                  h("td", null, e.title || "（未命名）"),
                  h("td", { style: { whiteSpace: "nowrap" }, onClick: (ev) => ev.stopPropagation() },
                    h("button", { className: "dq-btn3", onClick: () => openEntry(e.codeRel || `${e.relDir}/solution.cpp`) }, "看代码"),
                    " ",
                    h("button", { className: "dq-btn3", onClick: () => openEntry(e.noteRel || `${e.relDir}/note.md`) }, "看笔记")))))))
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
      h("div", { style: { overflowX: "auto", marginTop: "4px" } },
        h("table", { className: "dq-table" },
          h("thead", null, h("tr", null,
            h("th", null, "网站 · 难度"),
            h("th", null, "进度"),
            h("th", null, "更新时间"),
            h("th", { style: { width: 130 } }, "操作"))),
          h("tbody", null, recent.map((item) =>
            h("tr", { key: item.id, onClick: () => openJobById(item) },
              h("td", null,
                h("span", { className: "dq-status " + jobStatusClass(item.status), style: { marginRight: 6 } }, jobStatusLabel(item.status)),
                (item.siteName || item.site || "未指定网站")
                  + " · "
                  + (item.difficulty || (item.requirement ? "按需求" : "不限难度")),
                job?.id === item.id
                  ? h("span", { className: "dq-badge", style: { marginLeft: 6 } }, "当前")
                  : null),
              h("td", { style: { whiteSpace: "nowrap", color: "var(--dq-text-2)" } }, `${jobDoneOf(item)} / ${jobTotalOf(item)}`),
              h("td", { style: { whiteSpace: "nowrap", color: "var(--dq-text-2)" } }, fmtJobTime(item.updatedAt || item.at)),
              h("td", { style: { whiteSpace: "nowrap" }, onClick: (ev) => ev.stopPropagation() },
                h("button", { className: "dq-btn3", onClick: () => openJobById(item) }, "查看"),
                !ACTIVE_STATUSES.includes(item.status) && jobDoneOf(item) < jobTotalOf(item)
                  ? h("button", {
                      className: "dq-btn3",
                      style: { marginLeft: 6 },
                      onClick: () => resumeJobById(item.id),
                      disabled: !!busy,
                    }, "继续")
                  : null)))))))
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
          h("div", { className: "dq-label" }, "洛谷 Cookie"),
          h("input", {
            className: "dq-input dq-wide",
            type: "password",
            placeholder: cfg.hasLuoguCookie
              ? "已配置（不回显；输入新值可更新）"
              : "粘贴浏览器里洛谷站点的 Cookie（含 __client_id），刷题工作台直连题库用",
            value: cfg.luoguCookie || "",
            onChange: (e) => setCfg({ ...cfg, luoguCookie: e.target.value }),
          }),
          cfg.hasLuoguCookie
            ? h("button", { className: "dq-btn3", onClick: clearLuoguCookie, disabled: !!busy }, "清除")
            : null,
          h("span", { className: "dq-hint" }, "只保存在本机服务端，不会回传显示")),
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

  // 表格点行进题：直接选中加载代码（题面/代码在下方查看器展示）
  const onChipClick = (item) => {
setSelected(item.path);
  };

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

// 题目表格（与刷题页同款）：点行进入题目界面
h("div", { className: "dq-vars" },
  h("div", { style: { overflowX: "auto" } },
    h("table", { className: "dq-table" },
      h("thead", null, h("tr", null,
        h("th", null, "题目"),
        h("th", null, "难度"),
        h("th", null, "标签"),
        h("th", null, "日期"),
        h("th", null, "结果"))),
      h("tbody", null, visible.map((item) =>
        h("tr", {
          key: item.path,
          className: selected === item.path ? "is-active" : undefined,
          onClick: () => onChipClick(item),
          title: `${item.difficulty}${item.tags.length ? " · " + item.tags.join("、") : ""}${item.passed ? " · " + item.passed : ""}`,
        },
          h("td", null, item.title || "（未命名）"),
          h("td", null, h("span", { className: "dq-badge" }, item.difficulty || "—")),
          h("td", { style: { color: "var(--dq-text-3)", fontSize: 12 } }, item.tags.slice(0, 3).join(" / ") || "—"),
          h("td", { style: { whiteSpace: "nowrap", color: "var(--dq-text-2)" } }, item.date || "—"),
          h("td", { style: { whiteSpace: "nowrap" } },
            h("span", { className: "dq-badge" }, item.passed || (item.verify && !item.verify.skipped ? (item.verify.ok ? "编译通过" : "编译未过") : "—")))))))),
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

  // 表格点行进题：选中加载代码
  const onChipClick = (item) => {
setSelected(item.path);
  };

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

// 题目表格（与刷题页同款）：点行进入题目界面
h("div", { className: "dq-vars" },
  h("div", { style: { overflowX: "auto" } },
    h("table", { className: "dq-table" },
      h("thead", null, h("tr", null,
        h("th", null, "题目"),
        h("th", null, "难度"),
        h("th", null, "修改时间"),
        h("th", null, "大小"))),
      h("tbody", null, visible.map((item) =>
        h("tr", {
          key: item.path,
          className: selected === item.path ? "is-active" : undefined,
          onClick: () => onChipClick(item),
          title: item.path,
        },
          h("td", null, item.name || "（未命名）"),
          h("td", null, h("span", { className: "dq-badge" }, item.difficulty || "未分类")),
          h("td", { style: { whiteSpace: "nowrap", color: "var(--dq-text-2)" } }, String(item.modified || "").slice(0, 10) || "—"),
          h("td", { style: { whiteSpace: "nowrap", color: "var(--dq-text-2)" } }, item.size != null ? `${Math.max(1, Math.round(item.size / 1024))} KB` : "—")))))),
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

function _QuestionIcon() {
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

/* ────────────────────────────────────────────────────────────────────
 * 刷题工作台（新模块）：选题库 → 浏览题目 → 左题面右编辑器 → 本地评测。
 *   洛谷 / 蓝桥云课：两站列表都直连官方接口实时拉取并落缓存；
 *   蓝桥题面需要登录 Cookie，AI 抓题作为补充缓存的兜底手段。
 *   评测走本地编译器（lib/competition/judge.js），未满分给逐测试点报告；
 *   不会做可以「请求 AI 帮忙」（先给思路提示），想看答案再点「看完整题解」。
 * ──────────────────────────────────────────────────────────────────── */
const BANK_SITE_KEY = "dsh-question:bank:site";
const BANK_PID_KEY = "dsh-question:bank:pid";
const bankCodeKey = (site, pid) => `dsh-question:bank:code:${site}:${pid}`;
const LUOGU_DIFFS = [
  { id: 0, label: "暂无评定" },
  { id: 1, label: "入门" },
  { id: 2, label: "普及−" },
  { id: 3, label: "普及/提高−" },
  { id: 4, label: "普及+/提高" },
  { id: 5, label: "提高+/省选−" },
  { id: 6, label: "省选/NOI−" },
  { id: 7, label: "NOI/NOI+/CTSC" },
  { id: 8, label: "CTSC/集训队" },
];
const LANQIAO_LEVELS = ["LV0", "LV1", "LV2", "LV3", "LV4", "LV5", "LV6", "LV7", "LV8", "LV9", "LV10", "LV11", "LV12", "LV13", "LV14", "LV15"];
const bankLevelOf = (p) => String(p?.difficulty || "").trim() || "未分难度";

// 题面 LaTeX → 可读纯文本：缓存题面多为 AI 抓题时保存的 Markdown + LaTeX 源码，
// 前端用 <pre> 渲染，若不转换会把 $n$ / \leq / ^{4} 等源码直接显示成"代码字"。
const latexToPlain = (text) => {
  let s = String(text ?? "");
  if (!s) return s;
  const sup = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", n: "ⁿ", i: "ⁱ", "+": "⁺", "-": "⁻" };
  const greek = {
    alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", theta: "θ",
    lambda: "λ", mu: "μ", pi: "π", sigma: "σ", phi: "φ", omega: "ω",
    Alpha: "Α", Beta: "Β", Gamma: "Γ", Delta: "Δ", Pi: "Π", Sigma: "Σ", Omega: "Ω",
  };
  // 带参数的复合命令先转，避免被后面的简单替换拆散。
  s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2");
  s = s.replace(/\\sqrt\{([^{}]*)\}/g, "√$1");
  s = s.replace(/\\(?:text|mathrm|mathbf|mathbb|operatorname)\{([^{}]*)\}/g, "$1");
  s = s.replace(/\^\{([^{}]*)\}/g, "^$1").replace(/_\{([^{}]*)\}/g, "_$1");
  // 单字符指数转 Unicode 上标：10^4 → 10⁴
  s = s.replace(/\^([0-9ni+-])(?![0-9a-zA-Z])/g, (m, c) => sup[c] ?? m);
  // 关系 / 运算符号
  s = s.replace(/\\leq\b/g, "≤").replace(/\\geq\b/g, "≥")
    .replace(/\\neq\b/g, "≠").replace(/\\ne\b/g, "≠")
    .replace(/\\times\b/g, "×").replace(/\\cdot\b/g, "·")
    .replace(/\\div\b/g, "÷").replace(/\\pm\b/g, "±");
  // 希腊字母
  s = s.replace(/\\([a-zA-Z]+)/g, (m, name) => (name in greek ? greek[name] : m));
  // LaTeX 空格 / 换行命令
  s = s.replace(/\\[,;:!]/g, " ").replace(/\\ /g, " ").replace(/\\quad|\\qquad/g, " ").replace(/\\\\/g, "\n");
  // 转义的普通字符
  s = s.replace(/\\([%&_#$ {}])/g, "$1");
  // 公式定界符与布局命令
  s = s.replace(/\$\$/g, "").replace(/\$/g, "");
  s = s.replace(/\\(?:left|right|displaystyle|limits|big|Big|bigg)\b/g, "");
  // 兜底：剩余 \命令 去掉反斜杠（\sin → sin）；残留分组花括号
  s = s.replace(/\\([a-zA-Z]+)/g, "$1").replace(/[{}]/g, "");
  // Markdown 标题标记（### 输入描述 → 输入描述）
  s = s.replace(/^\s{0,3}#{1,6}\s+/gm, "");
  return s;
};

// 题面清洗：保留输入/输出描述（格式说明），只裁掉「输入输出示例 / 示例 / 样例」
// （具体示例与下方平铺的缓存样例重复）。
const bankStatementClean = (text) => {
  const raw = String(text || "");
  if (!raw.trim()) return raw;
  const lines = raw.split("\n");
  const cutRe = /^#{1,6}\s*(?:输入输出示例|样例|示例)/;
  const out = [];
  for (const line of lines) {
if (cutRe.test(line.trim())) break;
out.push(line);
  }
  return latexToPlain(out.join("\n").replace(/\n{3,}$/, "\n").trimEnd());
};

// 题面分段：抽出 Markdown 图片（![alt](url)）与「图片链接(url)」两种写法，
// 文本段照常清洗，图片段走本地代理（/dsh-question/api/bank/image）加载成真图。
const MARKDOWN_IMAGE_RE = /!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g;
const BARE_IMAGE_RE = /(?:图片链接|配图|题图)[\s:：]*\((https?:\/\/[^)\s]+)\)/g;
const bankStatementSegments = (text) => {
  const raw = String(text || "");
  if (!raw.trim()) return [];
  const marks = [];
  for (const m of raw.matchAll(MARKDOWN_IMAGE_RE)) marks.push({ index: m.index, length: m[0].length, url: m[2], alt: m[1] });
  for (const m of raw.matchAll(BARE_IMAGE_RE)) {
    if (!marks.some((x) => m.index >= x.index && m.index < x.index + x.length)) marks.push({ index: m.index, length: m[0].length, url: m[1], alt: "题面配图" });
  }
  if (!marks.length) return [{ type: "text", value: bankStatementClean(raw) }];
  marks.sort((a, b) => a.index - b.index);
  const segs = [];
  let cursor = 0;
  for (const mark of marks) {
    if (mark.index > cursor) {
      const cleaned = bankStatementClean(raw.slice(cursor, mark.index));
      if (cleaned.trim()) segs.push({ type: "text", value: cleaned });
    }
    segs.push({ type: "image", url: mark.url, alt: mark.alt || "题面配图" });
    cursor = mark.index + mark.length;
  }
  if (cursor < raw.length) {
    const cleaned = bankStatementClean(raw.slice(cursor));
    if (cleaned.trim()) segs.push({ type: "text", value: cleaned });
  }
  return segs;
};

// 题面配图代理地址：经宿主拉取并缓存（绕过页面直接外链的防盗链 / CSP 限制）
const bankImageSrc = (url) => `/dsh-question/api/bank/image?url=${encodeURIComponent(url)}`;

// 单张题面配图：代理加载；失败时退化为可点击的外链（避免页面里残留碎图）
function BankImage({ url, alt }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return h("a", { href: url, target: "_blank", rel: "noreferrer", style: { color: "var(--dq-link, #6ea8ff)", fontSize: 13 } },
      `🖼️ 配图加载失败，点此在新标签打开${alt ? `（${alt}）` : ""}`);
  }
  return h("img", {
    src: bankImageSrc(url),
    alt,
    title: alt || url,
    onError: () => setFailed(true),
    style: { maxWidth: "100%", maxHeight: 460, borderRadius: 8, background: "rgba(255,255,255,.92)", padding: 6, display: "block", margin: "10px 0" },
  });
}

// 渲染分段题面：文本段用 <pre>，图片段走代理加载成真图
function BankStatementView({ statement }) {
  const segs = bankStatementSegments(statement);
  if (!segs.length) return h("pre", { style: bankPre }, "（题面缺失）");
  return segs.map((seg, i) => (seg.type === "image"
    ? h(BankImage, { key: i, url: seg.url, alt: seg.alt })
    : h("pre", { key: i, style: bankPre }, seg.value || "\u00a0")));
}

// 评测 / AI 求助 / AI 抓题都是分钟级长请求，不走全局 20s 超时
function slowFetch(url, options, ms = 10 * 60 * 1000) {
  const opts = options || {};
  const signal = opts.signal
|| (typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(ms) : undefined);
  return fetch(url, { ...opts, signal });
}

const bankPre = { whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "inherit", margin: 0, lineHeight: 1.75, fontSize: 14.5 };

// 把 AI 回复拆成 正文 / 围栏代码块 段落，代码块单独成框展示
const helpSegments = (text) => {
  const raw = String(text ?? "");
  const out = [];
  const re = /```([a-zA-Z0-9+#_]*)\r?\n?([\s\S]*?)```/g;
  let last = 0, m;
  while ((m = re.exec(raw))) {
    if (m.index > last) out.push({ type: "text", content: raw.slice(last, m.index) });
    out.push({ type: "code", lang: m[1] || "", content: m[2].replace(/\r/g, "").replace(/\n$/, "") });
    last = re.lastIndex;
  }
  if (last < raw.length) out.push({ type: "text", content: raw.slice(last) });
  if (!out.length) out.push({ type: "text", content: raw });
  return out;
};

// 正文行内 `代码` 高亮
const helpInline = (line) => {
  const parts = String(line).split(/(`[^`\n]+`)/g).filter(Boolean);
  return parts.map((p, i) => (p.length > 2 && p.startsWith("`") && p.endsWith("`")
    ? h("code", { key: i, className: "dq-help-inline" }, p.slice(1, -1))
    : p));
};

// 渲染一条 AI 回复：正文（markdown 标题加粗 + 行内代码高亮）+ 独立代码框（带复制）
function HelpMessageBody({ text }) {
  const segs = helpSegments(text);
  return segs.map((seg, j) => seg.type === "code"
    ? h("div", { key: j, className: "dq-help-codebox" },
        h("div", { className: "dq-help-codehead" },
          h("span", { className: "dq-help-codelang" }, seg.lang || "代码"),
          h("span", { className: "dq-spacer" }),
          h(QuestionCopyButton, { text: seg.content, label: "复制" })),
        h("pre", { className: "dq-help-code" }, seg.content))
    : h("pre", { key: j, style: bankPre },
        String(seg.content).split("\n").map((line, k) => {
          const hm = line.match(/^\s*#{1,6}\s+(.*)/);
          return h("div", {
            key: k,
            style: hm ? { fontWeight: 700, color: "var(--dq-text)", marginTop: k ? 6 : 0 } : undefined,
          }, helpInline(hm ? hm[1] : (line || "\u00a0")));
        })));
}
const bankSamplePre = {
  whiteSpace: "pre-wrap", wordBreak: "break-all", margin: 0, fontSize: 12, lineHeight: 1.55,
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  background: "rgba(127,127,127,.08)", border: "1px solid var(--dsw-alias-border-l2)", borderRadius: 8, padding: "7px 10px",
};
const bankCasePass = { color: "var(--dsw-alias-state-success-primary,#2ea121)", borderColor: "rgba(46,161,33,.45)" };
const bankCaseFail = { color: "var(--dsw-alias-state-error-primary,#dc5050)", borderColor: "rgba(220,80,80,.45)" };

/* ── 刷题编译器：轻量语法高亮 + 行号 + 快捷键 ──────────────────────── */
const IDE_LANGUAGES = ["C++17", "C++20", "Python 3", "Java"];
const IDE_KEYWORDS = {
  cpp: new Set("auto break case catch char class const constexpr continue default delete do double else enum false float for friend if inline int long namespace new nullptr operator private protected public return short signed sizeof static struct switch template this throw true try typedef typename union unsigned using virtual void volatile while".split(" ")),
  java: new Set("abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient true false try void volatile while".split(" ")),
  python: new Set("and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield match case".split(" ")),
};
const IDE_TYPES = new Set("bool string string_view vector map set unordered_map unordered_set pair tuple stack queue deque list dict self String System Integer Boolean Object Scanner PrintWriter ArrayList HashMap".split(" "));

/** 逐行分词：注释 / 字符串 / 数字 / 关键字 / 类型 / 运算符，块注释跨行保持状态。 */
function ideTokenize(code, language) {
  const lang = language === "Java" ? "java" : language === "Python 3" ? "python" : "cpp";
  const keywords = IDE_KEYWORDS[lang] || IDE_KEYWORDS.cpp;
  const state = { block: false };
  return String(code ?? "").split(/\r\n|\r|\n/).map((line) => {
const out = [];
const push = (k, t) => { if (t) out.push({ k, t }); };
let i = 0;
while (i < line.length) {
  if (state.block) {
    const end = line.indexOf("*/", i);
    if (end < 0) { push("com", line.slice(i)); i = line.length; }
    else { push("com", line.slice(i, end + 2)); i = end + 2; state.block = false; }
    continue;
  }
  const ch = line[i];
  if (ch === "/" && line[i + 1] === "/") { push("com", line.slice(i)); break; }
  if (ch === "/" && line[i + 1] === "*") {
    const end = line.indexOf("*/", i + 2);
    if (end < 0) { push("com", line.slice(i)); i = line.length; state.block = true; }
    else { push("com", line.slice(i, end + 2)); i = end + 2; }
    continue;
  }
  if (ch === '"' || ch === "'" || ch === "`") {
    let j = i + 1;
    while (j < line.length) {
      if (line[j] === "\\") { j += 2; continue; }
      if (line[j] === ch) { j += 1; break; }
      j += 1;
    }
    push("str", line.slice(i, j)); i = j; continue;
  }
  if (/\d/.test(ch)) {
    let j = i + 1;
    while (j < line.length && /[\w.]/.test(line[j])) j += 1;
    push("num", line.slice(i, j)); i = j; continue;
  }
  if (/[A-Za-z_$]/.test(ch)) {
    let j = i + 1;
    while (j < line.length && /[\w$]/.test(line[j])) j += 1;
    const word = line.slice(i, j);
    push(keywords.has(word) ? "kw" : IDE_TYPES.has(word) ? "type" : "txt", word);
    i = j; continue;
  }
  push("op", ch); i += 1;
}
return out;
  });
}

const IDE_TEMPLATES = {
  "C++17": '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n  int a, b;\n  cin >> a >> b;\n  cout << a + b << "\\n";\n  return 0;\n}\n',
  "Python 3": 'import sys\n\ndef main():\n    a, b = map(int, sys.stdin.read().split()[:2])\n    print(a + b)\n\nif __name__ == "__main__":\n    main()\n',
  Java: 'import java.util.*;\n\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int a = sc.nextInt(), b = sc.nextInt();\n    System.out.println(a + b);\n  }\n}\n',
};

// 竞赛代码基本框架：一键填入干净的起手模板（区别于上面带 a+b 演示的 IDE_TEMPLATES）。
const IDE_FRAMEWORKS = {
  // C++ 竞赛框架：Allman 风格（大括号独占一行），{ 后空一行留给代码
  // 空行带 4 格缩进空格：textarea 光标无法停在真空行的非 0 列，带空格才能与 return 对齐
  "C++17": '#include<bits/stdc++.h>\nusing namespace std;\n\nint main()\n{\n    \n    return 0;\n}\n',
  "C++20": '#include<bits/stdc++.h>\nusing namespace std;\n\nint main()\n{\n    \n    return 0;\n}\n',
  "Python 3": 'import sys\n\ndef main():\n    pass\n\nif __name__ == "__main__":\n    main()\n',
  Java: 'import java.util.*;\n\npublic class Main {\n  public static void main(String[] args) {\n    \n  }\n}\n',
};

const codeFramework = (language) => IDE_FRAMEWORKS[language] || IDE_FRAMEWORKS["C++17"];

const IDE_FONT_KEY = "dsh-question:ide:fontsize";
const clampIdeFont = (n) => Math.max(11, Math.min(24, n));

/** 代码编辑器撤销/重做栈（纯逻辑，便于测试）：commit 记录新状态，undo/redo 移动游标，sync 吸收外部值变化。 */
function createCodeHistory(initial) {
  let stack = [String(initial ?? "")];
  let idx = 0;
  const trim = () => { if (stack.length > 600) { stack = stack.slice(stack.length - 600); idx = stack.length - 1; } };
  return {
    get value() { return stack[idx]; },
    get canUndo() { return idx > 0; },
    get canRedo() { return idx < stack.length - 1; },
    commit(text) {
      text = String(text ?? "");
      if (stack[idx] === text) return false;
      if (idx < stack.length - 1) stack = stack.slice(0, idx + 1);
      stack.push(text); idx = stack.length - 1; trim();
      return true;
    },
    undo() { if (idx > 0) idx -= 1; return stack[idx]; },
    redo() { if (idx < stack.length - 1) idx += 1; return stack[idx]; },
    sync(text) {
      text = String(text ?? "");
      if (stack[idx] === text) return false;
      if (idx < stack.length - 1) stack = stack.slice(0, idx + 1);
      stack.push(text); idx = stack.length - 1; trim();
      return true;
    },
  };
}

// 点击空白行（含缩进空格、无实际字符）时，光标应对齐到的位置：该行缩进末尾
// 真空行返回 null（textarea 光标在真空行只能停 0 列，无法对齐）
const blankLineCaretCol = (value, pos) => {
  const s = String(value ?? "");
  if (pos < 0 || pos > s.length) return null;
  const lineStart = s.lastIndexOf("\n", pos - 1) + 1;
  let lineEnd = s.indexOf("\n", lineStart);
  if (lineEnd < 0) lineEnd = s.length;
  const line = s.slice(lineStart, lineEnd);
  if (!/^[ \t]+$/.test(line)) return null;
  return lineStart + line.length;
};

function CodeEditor({ value, onChange, language, onRun, onSave, height = 360, grow = false }) {
  const taRef = useRef(null);
  const preRef = useRef(null);
  const gutterRef = useRef(null);
  const lines = useMemo(() => ideTokenize(value, language), [value, language]);

  // 撤销/重做：程序化编辑（括号补齐 / Tab / Enter）不走浏览器原生撤销栈，自建历史
  const histRef = useRef(null);
  if (!histRef.current) histRef.current = createCodeHistory(value);
  const commit = (text) => {
    // 统一换行符为 \n，避免 \r\n 混入导致行号与显示错位
    const norm = String(text ?? "").replace(/\r\n?/g, "\n");
    histRef.current.commit(norm);
    onChange(norm);
  };
  const undo = () => { onChange(histRef.current.undo()); };
  const redo = () => { onChange(histRef.current.redo()); };
  useEffect(() => {
    histRef.current.sync(value);
    // 值变化后重新同步高亮层/行号栏滚动，防止与输入层短暂错位
    if (taRef.current) {
      const ta = taRef.current;
      if (preRef.current) { preRef.current.scrollTop = ta.scrollTop; preRef.current.scrollLeft = ta.scrollLeft; }
      if (gutterRef.current) gutterRef.current.scrollTop = ta.scrollTop;
    }
  }, [value]);

  // Ctrl + 滚轮调整代码字号（行号栏 / 高亮层 / 输入框三层同步）
  const [fontSize, setFontSize] = useState(() => {
try { return clampIdeFont(parseInt(localStorage.getItem(IDE_FONT_KEY), 10) || 13); }
catch { return 13; }
  });
  useEffect(() => {
const ta = taRef.current;
if (!ta) return undefined;
const onWheel = (e) => {
  if (!e.ctrlKey && !e.metaKey) return;
  e.preventDefault();
  setFontSize((f) => {
    const next = clampIdeFont(f + (e.deltaY < 0 ? 1 : -1));
    try { localStorage.setItem(IDE_FONT_KEY, String(next)); } catch {}
    return next;
  });
};
ta.addEventListener("wheel", onWheel, { passive: false });
return () => ta.removeEventListener("wheel", onWheel);
  }, []);
  const lineHeight = Math.max(16, Math.round(fontSize * 21 / 13));
  // 行号栏宽度随字号放大（容纳更大的行号数字），代码层左内边距 = 宽度 + 12px 间距
  const gutterW = Math.max(44, Math.min(64, Math.round(fontSize * 2.2) + 12));
  const ideVars = {
"--dq-ide-fs": `${fontSize}px`,
"--dq-ide-lh": `${lineHeight}px`,
"--dq-ide-gutter-fs": `${Math.max(10, fontSize - 1)}px`,
"--dq-ide-gw": `${gutterW}px`,
  };

  const syncScroll = () => {
const ta = taRef.current;
if (!ta) return;
if (preRef.current) { preRef.current.scrollTop = ta.scrollTop; preRef.current.scrollLeft = ta.scrollLeft; }
if (gutterRef.current) gutterRef.current.scrollTop = ta.scrollTop;
  };

  // 点击空白行 → 光标自动对齐到该行缩进末尾（与相邻代码行对齐）
  const onEditorClick = () => {
const ta = taRef.current;
if (!ta || ta.selectionStart !== ta.selectionEnd) return;
const target = blankLineCaretCol(ta.value, ta.selectionStart);
if (target != null && target !== ta.selectionStart) {
  try { ta.setSelectionRange(target, target); } catch {}
}
  };

  const applyEdit = (text, caret, caretEnd = caret) => {
commit(text);
const focus = () => {
  const ta = taRef.current;
  if (!ta) return;
  ta.focus();
  try { ta.setSelectionRange(caret, caretEnd); } catch {}
};
if (typeof requestAnimationFrame === "function") requestAnimationFrame(focus);
else setTimeout(focus, 0);
  };

  // 括号 / 引号配对表：输入开启符自动补齐，输入闭合符右侧已有同字符则跨过
  const PAIRS = { "(": ")", "[": "]", "{": "}", "<": ">", '"': '"', "'": "'", "`": "`" };
  const CLOSERS = { ")": "(", "]": "[", "}": "{", ">": "<", '"': '"', "'": "'", "`": "`" };

  const handleKey = (e) => {
const mod = e.ctrlKey || e.metaKey;
if (mod && e.key === "Enter") { e.preventDefault(); onRun && onRun(); return; }
if (mod && String(e.key).toLowerCase() === "s") { e.preventDefault(); onSave && onSave(); return; }
// Ctrl+Z 撤销 / Ctrl+Y 或 Ctrl+Shift+Z 重做
if (mod && String(e.key).toLowerCase() === "z") {
  e.preventDefault();
  if (e.shiftKey) redo(); else undo();
  return;
}
if (mod && String(e.key).toLowerCase() === "y") { e.preventDefault(); redo(); return; }
const ta = e.target;
// 从 textarea 取实时值，避免连续快速输入时读到过期的 props.value
const cur = typeof ta.value === "string" ? ta.value : value;
const { selectionStart: start, selectionEnd: end } = ta;

// Tab：有选中 → 整块缩进 / Shift+Tab 整块取消缩进；无选中 → 插入两个空格
if (e.key === "Tab" && start !== end) {
  e.preventDefault();
  const lineStart = cur.lastIndexOf("\n", start - 1) + 1;
  const rows = cur.slice(lineStart, end).split("\n");
  if (e.shiftKey) {
    let removedFirst = 0;
    const dedented = rows.map((row, i) => {
      const m = row.match(/^[ \t]{1,2}/);
      if (i === 0) removedFirst = m ? m[0].length : 0;
      return m ? row.slice(m[0].length) : row;
    }).join("\n");
    const removed = (end - lineStart) - dedented.length;
    applyEdit(cur.slice(0, lineStart) + dedented + cur.slice(end), Math.max(lineStart, start - removedFirst), end - removed);
  } else {
    const indented = rows.map((row) => "  " + row).join("\n");
    applyEdit(cur.slice(0, lineStart) + indented + cur.slice(end), start + 2, end + 2 * rows.length);
  }
  return;
}
if (e.key === "Tab" && e.shiftKey) {
  e.preventDefault();
  const lineStart = cur.lastIndexOf("\n", start - 1) + 1;
  const m = cur.slice(lineStart, start).match(/^[ \t]{1,2}/);
  if (m) applyEdit(cur.slice(0, lineStart) + cur.slice(lineStart + m[0].length), Math.max(lineStart, start - m[0].length));
  return;
}
if (e.key === "Tab") {
  e.preventDefault();
  applyEdit(cur.slice(0, start) + "  " + cur.slice(end), start + 2);
  return;
}
if (e.key === "Enter") {
  e.preventDefault();
  const lineStart = cur.lastIndexOf("\n", start - 1) + 1;
  const indent = (cur.slice(lineStart, start).match(/^[ \t]*/) || [""])[0];
  const prev = cur.slice(0, start).trimEnd().slice(-1);
  const nextCh = cur.slice(end, end + 1);
  const opener = PAIRS[prev];
  if (opener && (prev === "{" || prev === "(" || prev === "[") && nextCh === opener) {
    // 在一对空括号里回车 → 展开成缩进代码块，光标落中间行
    const inner = indent + "  ";
    applyEdit(cur.slice(0, end) + "\n" + inner + "\n" + indent + cur.slice(end), end + 1 + inner.length);
  } else {
    const more = prev === "{" || prev === ":" || prev === "(" || prev === "[";
    const next = indent + (more ? "  " : "");
    applyEdit(cur.slice(0, start) + "\n" + next + cur.slice(end), start + 1 + next.length);
  }
  return;
}
if (mod || e.altKey) return;

// 右侧已是同字符的闭合符 → 只跨过，不重复输入（须先于补齐判断）
if (start === end && CLOSERS[e.key] && cur.slice(start, start + 1) === e.key) {
  e.preventDefault();
  applyEdit(cur, start + 1);
  return;
}

// 输入开启括号 / 引号 → 自动补齐另一半；有选中内容则包裹选中
const closer = PAIRS[e.key];
if (closer && e.key.length === 1) {
  if (e.key === "<") {
    // < 只在 #include / #import 场景补齐；比较运算、移位、模板一律不拦截（写 < 就是 <）
    const lineStart = cur.lastIndexOf("\n", start - 1) + 1;
    const isInclude = /^\s*#\s*(?:include|import)\s*$/.test(cur.slice(lineStart, start));
    if (!isInclude) return;
  }
  if (closer === e.key) {
    // 引号：右侧是字母数字时不拦截（比如 it's 里的撇号）
    const after = cur.slice(end, end + 1);
    if (start !== end ? /[\w"'`]/.test(cur.slice(start, start + 1)) : /[\w]/.test(after)) return;
  }
  e.preventDefault();
  if (start !== end) {
    const sel = cur.slice(start, end);
    applyEdit(cur.slice(0, start) + e.key + sel + closer + cur.slice(end), end + 2);
  } else {
    applyEdit(cur.slice(0, start) + e.key + closer + cur.slice(end), start + 1);
  }
  return;
}
// 整行只有缩进时输入 } → 对齐到匹配 { 的缩进，并跨过补齐的 }
if (e.key === "}" && start === end && cur.slice(start, start + 1) === "}") {
  const lineStart = cur.lastIndexOf("\n", start - 1) + 1;
  if (start > lineStart && /^[ \t]*$/.test(cur.slice(lineStart, start))) {
    let depth = 0, found = -1;
    for (let i = start - 1; i >= 0; i--) {
      const ch = cur[i];
      if (ch === "{") { if (depth === 0) { found = i; break; } depth--; }
      else if (ch === "}") depth++;
    }
    if (found >= 0) {
      const openLineStart = cur.lastIndexOf("\n", found - 1) + 1;
      const openIndent = (cur.slice(openLineStart, found + 1).match(/^[ \t]*/) || [""])[0];
      applyEdit(cur.slice(0, lineStart) + openIndent + cur.slice(start), lineStart + openIndent.length);
      return;
    }
  }
}
// 删除键统一走 applyEdit：显式设置光标 + 统一提交撤销，不依赖原生编辑与受控渲染的时序
// Shift+Delete 是系统剪切，保持原生；Ctrl/Alt 组合已在上方放行原生
if (e.key === "Delete" && !e.shiftKey) {
  if (start !== end) {
    // 有选中 → 删除选中块
    e.preventDefault();
    applyEdit(cur.slice(0, start) + cur.slice(end), start);
  } else if (start < cur.length) {
    // 删除光标后的一个字符；若是换行符则与下一行合并（与原生语义一致）
    e.preventDefault();
    applyEdit(cur.slice(0, start) + cur.slice(start + 1), start);
  }
  return;
}
if (e.key === "Backspace") {
  if (start !== end) {
    // 有选中 → 删除选中块
    e.preventDefault();
    applyEdit(cur.slice(0, start) + cur.slice(end), start);
    return;
  }
  if (start === 0) return;
  if (PAIRS[cur.slice(start - 1, start)] === cur.slice(start, start + 1)) {
    // 光标在空括号 / 空引号内退格 → 成对删除
    e.preventDefault();
    applyEdit(cur.slice(0, start - 1) + cur.slice(start + 1), start - 1);
    return;
  }
  // 删除光标前的一个字符；若是换行符则与上一行合并（与原生语义一致）
  e.preventDefault();
  applyEdit(cur.slice(0, start - 1) + cur.slice(start), start - 1);
}
  };

  // grow 模式：在 flex 容器里撑满剩余高度（height 作为最小高度兜底）
  // 字号通过 CSS 变量注入，行号栏 / 高亮层 / 输入框三层同步缩放。
  const wrapStyle = { ...ideVars, ...(grow ? { flex: "1 1 auto", minHeight: height } : { height }) };
  return h("div", { className: "dq-ide-wrap", style: wrapStyle },
h("div", { className: "dq-ide-gutter", ref: gutterRef, "aria-hidden": "true" },
  lines.map((_, i) => h("div", { key: i }, String(i + 1)))),
h("pre", { className: "dq-ide-hl", ref: preRef, "aria-hidden": "true" },
  lines.map((line, i) => h("div", { key: i },
    line.length
      ? line.map((t, j) => h("span", { key: j, className: t.k === "txt" ? "" : "tok-" + t.k }, t.t))
      : h("span", null, "\u200b")))),
h("textarea", {
  className: "dq-ide-code",
  ref: taRef,
  value,
  spellCheck: false,
  autoCapitalize: "off",
  autoCorrect: "off",
  placeholder: "在这里写代码… Ctrl+Enter 运行 · Ctrl+S 保存 · Ctrl+滚轮调字号",
  onChange: (e) => commit(e.target.value),
  onClick: onEditorClick,
  onScroll: syncScroll,
  onKeyDown: handleKey,
}));
}

/** 独立代码编译器：不选题也能写代码、设 stdin、运行。 */
function CodePlayground({ onBack }) {
  useQuestionStyleOnce();
  const [language, setLanguage] = useState(() => {
try {
  const saved = localStorage.getItem("dsh-question:ide:lang");
  return IDE_LANGUAGES.includes(saved) ? saved : "C++17";
} catch { return "C++17"; }
  });
  const [code, setCode] = useState(() => {
try { return localStorage.getItem("dsh-question:ide:code") || IDE_TEMPLATES["C++17"]; }
catch { return IDE_TEMPLATES["C++17"]; }
  });
  const [input, setInput] = useState("1 2\n");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState(null);

  const changeLanguage = (next) => {
setLanguage(next);
try { localStorage.setItem("dsh-question:ide:lang", next); } catch {}
const old = IDE_TEMPLATES[language];
if (code.trim() === old || !code.trim()) {
  setCode(IDE_TEMPLATES[next] || "");
  try { localStorage.setItem("dsh-question:ide:code", IDE_TEMPLATES[next] || ""); } catch {}
}
  };
  const changeCode = (next) => {
setCode(next);
try { localStorage.setItem("dsh-question:ide:code", next); } catch {}
  };
  const generateFramework = () => {
const fw = codeFramework(language);
changeCode(fw);
setErr("");
  };
  const run = async () => {
if (busy) return;
setBusy(true); setErr(""); setResult(null);
try {
  const r = await slowFetch(`${QAPI}/bank/run`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
    body: JSON.stringify({ code, language, input }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
  setResult(j);
} catch (e) {
  setErr(`运行失败：${e.message}`);
} finally { setBusy(false); }
  };

  return h("div", { className: "dq", style: { maxWidth: 1180 } },
h("div", { className: "dq-row", style: { alignItems: "center" } },
  h("button", { className: "dq-btn dq-btn2", onClick: onBack }, "← 返回题库"),
  h("h2", { className: "dq-title", style: { fontSize: 17, margin: 0 } }, "代码编译器"),
  h("span", { className: "dq-spacer" }),
  h("span", { className: "dq-hint" }, "本地编译运行 · 代码只存在浏览器本地")),
err ? h("div", { className: "dq-err" }, err) : null,
h("div", { className: "dq-card", style: { gap: 10 } },
  h("div", { className: "dq-ide-bar" },
    h("span", { className: "dq-label" }, "语言"),
    IDE_LANGUAGES.map((item) => h("button", {
      key: item,
      className: `dq-chip${language === item ? " dq-on" : ""}`,
      onClick: () => changeLanguage(item),
    }, item)),
    h("span", { className: "dq-spacer" }),
    h("button", { className: "dq-btn dq-btn2", onClick: generateFramework, disabled: busy, title: "填入当前语言的竞赛代码基本框架" }, "框架生成"),
    h("button", { className: "dq-btn", onClick: run, disabled: busy }, busy ? "运行中…" : "运行  Ctrl+Enter")),
  h(CodeEditor, { value: code, onChange: changeCode, language, onRun: run, height: 420 })),
h("div", { className: "dq-card", style: { gap: 8 } },
  h("div", { className: "dq-row" },
    h("span", { className: "dq-label" }, "标准输入（stdin）"),
    h("span", { className: "dq-spacer" }),
    h("button", { className: "dq-btn3", onClick: () => setInput("") }, "清空")),
  h("textarea", {
    className: "dq-textarea",
    style: { minHeight: 72, fontFamily: "ui-monospace,Consolas,monospace", fontSize: 12.5, whiteSpace: "pre" },
    value: input,
    spellCheck: false,
    placeholder: "程序从这里读输入，例如：1 2",
    onChange: (e) => setInput(e.target.value),
  }),
  result
    ? (() => {
        const cm = String(result.compileMessage || "").trim();
        return h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } },
        h("div", { className: "dq-row" },
          h("span", { className: `dq-ide-verdict is-${String(result.verdict || "").toLowerCase()}` }, result.verdict || "-"),
          cm && !cm.includes("\n") ? h("span", { className: "dq-hint" }, cm) : null,
          h("span", { className: "dq-spacer" }),
          h("span", { className: "dq-sub" }, `${result.timeMs || 0} ms · ${result.tool || "-"}`)),
        // 多行编译错误单独成块，按原始换行逐条展示
        cm.includes("\n") ? h("pre", { className: "dq-ide-err" }, cm) : null,
        result.note ? h("div", { className: "dq-hint" }, result.note) : null,
        h("div", { className: "dq-label" }, "程序输出"),
        h("pre", { className: "dq-ide-out" }, result.stdout || "（无输出）"));
      })()
    : h("div", { className: "dq-empty" }, "写好代码后点「运行」，输出会显示在这里。")));
}

function BankPage() {
  useQuestionStyleOnce();
  const [meta, setMeta] = useState(null);
  const [site, setSite] = useState(() => { try { return localStorage.getItem(BANK_SITE_KEY) || "luogu"; } catch { return "luogu"; } });
  const [diff, setDiff] = useState("");
  const [kw, setKw] = useState("");
  const [kwInput, setKwInput] = useState("");
  // 蓝桥云课：官方分类（一级.二级）与知识点标签筛选
  const [cat, setCat] = useState("");
  const [tag, setTag] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [page, setPage] = useState(1);
  const [list, setList] = useState(null);
  // 列表排序：null = 按接口原始顺序；key/dir 由表头点击切换
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  // 打开的题目：pid 非空 = 工作台视图
  const [pid, setPid] = useState(() => { try { return localStorage.getItem(BANK_PID_KEY) || ""; } catch { return ""; } });
  const [problem, setProblem] = useState(null);
  const [code, setCode] = useState("");
  const [report, setReport] = useState(null);
  const [chat, setChat] = useState([]);
  const [ask, setAsk] = useState("");
  // AI 提示面板：点击后立刻展开，加载中 / 回复 / 失败都留在面板内可见。
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpErr, setHelpErr] = useState("");
  // 退出（返回题库 / 切题 / 卸载）时自动保存服务端草稿的引用，避免闭包读到旧值。
  const draftRef = useRef({ pid: "", site: "", code: "" });
  const [language, setLanguage] = useState(() => {
try {
  const saved = localStorage.getItem("dsh-question:ide:lang");
  return IDE_LANGUAGES.includes(saved) ? saved : "C++17";
} catch { return "C++17"; }
  });
  const [customInput, setCustomInput] = useState("");
  const [runResult, setRunResult] = useState(null);
  const [ideTab, setIdeTab] = useState("run");
  const [submissions, setSubmissions] = useState([]);
  const [openSubmission, setOpenSubmission] = useState(null);
  const [solved, setSolved] = useState(null);
  const [best, setBest] = useState(null);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [playground, setPlayground] = useState(false);
  const listReqRef = useRef(0);

  useEffect(() => {
const timer = setInterval(() => setNow(Date.now()), 1000);
// Node 测试桩不会调用 effect 清理函数，unref 避免计时器拖住测试进程
if (timer && typeof timer.unref === "function") timer.unref();
return () => clearInterval(timer);
  }, []);
  const elapsed = Math.max(0, Math.floor((now - startedAt) / 1000));
  const elapsedText = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;

  const loadSubmissions = async (targetPid = pid) => {
const id = String(targetPid || "").trim();
if (!id) return;
try {
  const r = await apiFetch(
    `${QAPI}/bank/submissions?site=${encodeURIComponent(site)}&pid=${encodeURIComponent(id)}&limit=20`,
    { headers: { accept: "application/json" } },
  );
  const j = await r.json();
  if (r.ok && j.ok) setSubmissions(j.submissions || []);
} catch {}
  };

  const changeLanguage = (next) => {
setLanguage(next);
try { localStorage.setItem("dsh-question:ide:lang", next); } catch {}
  };

  useEffect(() => {
apiFetch(`${QAPI}/bank/meta`, { headers: { accept: "application/json" } })
  .then((r) => r.json())
  .then((j) => { if (j.ok) setMeta(j); })
  .catch(() => {});
  }, []);

  // 切题库：清掉筛选条件，列表由下面的自动加载逻辑重新拉
  useEffect(() => {
try { localStorage.setItem(BANK_SITE_KEY, site); } catch {}
setDiff("");
setKw("");
setKwInput("");
setCat("");
setTag("");
setTagInput("");
setPage(1);
setList(null);
  }, [site]);

  useEffect(() => {
try {
  if (pid) localStorage.setItem(BANK_PID_KEY, pid);
  else localStorage.removeItem(BANK_PID_KEY);
} catch {}
  }, [pid]);

  // 按 pid 取题目详情。silent 用于刷新后恢复工作台：拉不到就清掉 pid，
  // 避免 localStorage 里的旧 pid 把页面卡在「既不是列表也不是工作台」的空白态。
  async function loadProblem(id, silent = false) {
const target = String(id || "").trim();
if (!target) return false;
if (!silent) { setBusy("open"); setErr(""); setMsg(""); setReport(null); setChat([]); setAsk(""); setRunResult(null); setOpenSubmission(null); setIdeTab("run"); }
try {
  const r = await apiFetch(
    `${QAPI}/bank/problem?site=${encodeURIComponent(site)}&pid=${encodeURIComponent(target)}`,
    { headers: { accept: "application/json" } },
  );
  const j = await r.json();
  if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
  const data = j.problem || {};
  setProblem(data);
  setPid(data.pid || target);
  setBest(j.best || null);
  setStartedAt(Date.now());
  setNow(Date.now());
  let local = "";
  try { local = localStorage.getItem(bankCodeKey(site, data.pid || target)) || ""; } catch {}
  setCode(local || data.draft || "");
  loadSubmissions(data.pid || target);
  return true;
} catch (e) {
  if (silent) setPid("");
  else setErr(`打开题目失败：${e.message}`);
  return false;
} finally {
  if (!silent) setBusy("");
}
  }

  const loadList = useCallback(async (over = {}) => {
const seq = ++listReqRef.current;
const params = new URLSearchParams({
  site,
  page: String(over.page ?? page),
  difficulty: over.diff ?? diff,
  keyword: over.kw ?? kw,
  tag: over.tag ?? tag,
  category: over.cat ?? cat,
});
setBusy("list");
try {
  // 洛谷远程拉取最多 3 跳 × 15s，沿用全局 20s 超时会误判为失败。
  const r = await apiFetch(`${QAPI}/bank/list?${params.toString()}`, {
    headers: { accept: "application/json" },
    signal: timeoutSignal(60_000),
  });
  const j = await r.json();
  if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
  if (seq !== listReqRef.current) return;
  // 无限滚动：翻页时把新题目追加到已有列表后面（按 pid 去重）；第一页则整体替换
  const nextPage = Number(j.page) || 1;
  setList((prev) => {
    if (nextPage <= 1 || !prev || prev.site !== j.site) return j;
    const seen = new Set(prev.problems.map((p) => p.pid));
    const fresh = (j.problems || []).filter((p) => !seen.has(p.pid));
    return { ...j, problems: [...prev.problems, ...fresh] };
  });
  if (j.solved) setSolved(j.solved);
  setErr(j.warning || "");
} catch (e) {
  if (seq !== listReqRef.current) return;
  setErr(`加载题库失败：${e.message}`);
} finally {
  if (seq === listReqRef.current) setBusy("");
}
  }, [site, page, diff, kw, tag, cat]);

  // 刷新 / 重进插件：pid 会被记住，但题面状态不会，先恢复题目。
  useEffect(() => {
if (pid && !problem) loadProblem(pid, true);
  }, []);

  // 题库页随筛选变化自动刷新；工作台打开时暂停。
  // 注意不能只看 pid：pid 有残留但题目没加载成功时，也必须拉列表。
  useEffect(() => {
if (!pid || !problem) loadList();
  }, [loadList, pid, problem]);

  const onCodeChange = (value) => {
setCode(value);
try { localStorage.setItem(bankCodeKey(site, pid), value); } catch {}
  };

  const generateFramework = () => {
onCodeChange(codeFramework(language));
setErr("");
  };

  // AI 补样例：本地没有样例时，让 AI 抄录页面全部样例并按题意推演补充多组不同情况的案例
  const fillSamples = async () => {
if (!pid || busy) return;
setBusy("samples");
setErr("");
setMsg("");
try {
  const r = await slowFetch(`${QAPI}/bank/samples`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
    body: JSON.stringify({ site, pid }),
  });
  const j = await r.json();
  if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
  setProblem((p) => (p && String(p.pid) === String(pid) ? { ...p, samples: j.samples || [] } : p));
  setMsg(j.message || "样例已补充");
} catch (e) {
  setErr(`AI 补样例失败：${e.message}`);
} finally {
  setBusy("");
}
  };

  const openProblem = async (p) => {
if (!p?.pid || busy) return;
// 切题前先保存当前草稿，避免丢失未交卷的代码。
if (draftRef.current.pid && draftRef.current.pid !== String(p.pid)) void saveDraftSilent(draftRef.current);
setHelpOpen(false);
setHelpErr("");
await loadProblem(p.pid);
  };

  const backToList = () => {
if (draftRef.current.pid) void saveDraftSilent(draftRef.current);
setHelpOpen(false);
setHelpErr("");
setProblem(null);
setPid("");
setReport(null);
setChat([]);
setMsg("");
setRunResult(null);
setOpenSubmission(null);
setSubmissions([]);
setIdeTab("run");
  };

  // 自测：给一段 stdin 跑一次程序，只看输出，不判对错。
  const runCustom = async () => {
if (busy) return;
setBusy("run");
setErr("");
setRunResult(null);
setIdeTab("run");
try {
  const r = await slowFetch(`${QAPI}/bank/run`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
    body: JSON.stringify({ code, language, input: customInput }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
  setRunResult(j);
} catch (e) {
  setErr(`运行失败：${e.message}`);
} finally { setBusy(""); }
  };

  // 交卷：用本地缓存的测试数据判分，并写入提交历史。
  const submitAnswer = async () => {
if (!pid || busy) return;
setBusy("submit");
setErr("");
setMsg("");
setReport(null);
setIdeTab("submit");
try {
  const r = await slowFetch(`${QAPI}/bank/submit`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
    body: JSON.stringify({ site, pid, code, language, durationMs: Date.now() - startedAt }),
  });
  const j = await r.json();
  if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
  setReport(j.report);
  setBest(j.best || null);
  setSolved((prev) => ({ ...(prev || {}), [pid]: { accepted: j.score === 100, bestScore: Math.max(Number(prev?.[pid]?.bestScore) || 0, j.score), count: (Number(prev?.[pid]?.count) || 0) + 1 } }));
  setMsg(j.score === 100 ? `🎉 交卷通过！${j.score} 分，已记录本次提交` : `已交卷：${j.score} 分（${j.report?.passed || 0}/${j.report?.total || 0}），提交记录已保存`);
  loadSubmissions(pid);
} catch (e) {
  setErr(`交卷失败：${e.message}`);
} finally { setBusy(""); }
  };

  const openSubmissionRecord = async (id) => {
if (!id || busy) return;
setBusy("detail");
setErr("");
try {
  const r = await apiFetch(
    `${QAPI}/bank/submission?site=${encodeURIComponent(site)}&pid=${encodeURIComponent(pid)}&id=${encodeURIComponent(id)}`,
    { headers: { accept: "application/json" } },
  );
  const j = await r.json();
  if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
  setOpenSubmission(j.submission);
} catch (e) {
  setErr(`读取提交记录失败：${e.message}`);
} finally { setBusy(""); }
  };

  // 服务端草稿自动保存：退出题目时静默写入，不打断用户、不弹提示。
  // 本地 localStorage 在每次输入时已写入，这里额外同步一份到服务端。
  const saveDraftSilent = async (target) => {
const src = target || { pid, site, code };
if (!src.pid) return;
try {
  await apiFetch(`${QAPI}/bank/draft`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
    body: JSON.stringify({ site: src.site, pid: src.pid, code: src.code }),
  });
} catch {}
  };

  // 保持最新题目/代码引用，供退出、切题、卸载时保存。
  draftRef.current = { pid, site, code };

  useEffect(() => () => {
const d = draftRef.current;
if (d.pid) void saveDraftSilent(d);
  }, []);

  // mode: hint = 只给思路提示；solution = 完整题解。带追问与历史对话，支持连续追问。
  const requestHelp = async (mode, question = "") => {
if (!pid || busy) return;
setHelpOpen(true);
setBusy(mode);
setHelpErr("");
try {
  const r = await slowFetch(`${QAPI}/bank/assist`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
    body: JSON.stringify({ site, pid, mode, question, code, history: chat.slice(-6) }),
  });
  const j = await r.json();
  if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
  const next = [...chat];
  if (question.trim()) next.push({ role: "me", text: question.trim() });
  next.push({ role: "ai", text: String(j.text || "") });
  setChat(next);
  setAsk("");
  setMsg("");
} catch (e) {
  setHelpErr(`AI 求助失败：${e.message}`);
} finally {
  setBusy("");
}
  };

  // 蓝桥云课：让 AI 按难度抓几道题进本地题库
  const runIngest = async () => {
if (busy) return;
setBusy("ingest");
setErr("");
setMsg("");
try {
  const r = await slowFetch(`${QAPI}/bank/ingest`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
    body: JSON.stringify({ site, difficulty: diff, count: 3 }),
  });
  const j = await r.json();
  if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
  setMsg(j.message || "题目已入库");
} catch (e) {
  setErr(`AI 抓题失败：${e.message}`);
} finally {
  setBusy("");
}
  };

  const sites = meta?.sites || [
{ id: "luogu", name: "洛谷" },
{ id: "lanqiao", name: "蓝桥云课" },
  ];
  const diffs = site === "luogu" ? (meta?.luoguDifficulty || LUOGU_DIFFS) : LANQIAO_LEVELS.map((label) => ({ id: label, label }));
  const totalPages = list ? Math.max(1, Math.ceil((Number(list.total) || 0) / Math.max(1, Number(list.pageSize) || 50))) : 1;

  // 列标题排序：仅对已加载的题目排序（无限滚动会持续追加）
  const lvNum = (d) => { const m = /LV(\d+)/i.exec(String(d || "")); return m ? Number(m[1]) : -1; };
  const SORTERS = {
pid: (p) => { const n = Number(p.pid); return Number.isFinite(n) && String(n) === String(p.pid).trim() ? n : Number.POSITIVE_INFINITY; },
title: (p) => String(p.title || ""),
difficulty: (p) => lvNum(p.difficulty),
tags: (p) => String((p.tags || [])[0] || ""),
passRate: (p) => (p.passRate == null ? Number.NEGATIVE_INFINITY : p.passRate),
solved: (p) => {
  const s = solved?.[String(p.pid)];
  return s?.accepted ? 2 : (s?.count ? 1 : 0); // 满分 > 做过未满分 > 未做
},
  };
  const sortedProblems = (() => {
if (!list?.problems?.length || !sortKey || !SORTERS[sortKey]) return list?.problems || [];
const get = SORTERS[sortKey];
const arr = [...list.problems];
arr.sort((a, b) => {
  const va = get(a); const vb = get(b);
  let c = 0;
  if (typeof va === "string" || typeof vb === "string") c = String(va).localeCompare(String(vb), "zh-Hans-CN");
  else c = va === vb ? 0 : (va < vb ? -1 : 1);
  return sortDir === "asc" ? c : -c;
});
return arr;
  })();
  const toggleSort = (key) => {
if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
else { setSortKey(key); setSortDir(key === "solved" ? "desc" : "asc"); } // 通过状态默认降序：满分优先
  };
  const sortArrow = (key) => (sortKey === key ? h("span", { className: "dq-arrow" }, sortDir === "asc" ? "▲" : "▼") : null);

  // 无限滚动：哨兵进入视口且还有下一页时自动追加
  const sentinelRef = useRef(null);
  const listRef = useRef(null); listRef.current = list;
  const busyRef = useRef(""); busyRef.current = busy;
  const totalPagesRef = useRef(1); totalPagesRef.current = totalPages;
  useEffect(() => {
const el = sentinelRef.current;
if (!el || typeof IntersectionObserver !== "function") return;
const io = new IntersectionObserver((entries) => {
  if (!entries.some((en) => en.isIntersecting)) return;
  setPage((p) => {
    const cur = listRef.current;
    if (!cur || busyRef.current || (Number(cur.page) || 1) >= totalPagesRef.current) return p;
    return p + 1;
  });
}, { rootMargin: "400px 0px" });
io.observe(el);
return () => io.disconnect();
  }, [list]);

  /* ── 工作台：左题面 / 右编辑器（全宽 + 按视口高度撑满） ── */
  if (pid && problem) {
// 面板以上（全局页签 + 面包屑 + 刷题页签 + 工作台标题行）约占 250px，
// 两栏统一取「视口剩余高度」，小窗口兜底 560px。
const workH = "max(560px, calc(100vh - 250px))";
return h("div", { className: "dq" },
  h("div", { className: "dq-row", style: { alignItems: "center" } },
    h("button", { className: "dq-btn dq-btn2", onClick: backToList }, "← 返回题库"),
    h("h2", { className: "dq-title", style: { fontSize: 17, margin: 0 } }, `${problem.pid} ${problem.title || ""}`),
    problem.difficulty ? h("span", { className: "dq-badge" }, problem.difficulty) : null,
    best?.accepted
      ? h("span", { className: "dq-ide-verdict is-ac" }, "✓ 已通过")
      : best?.bestScore
        ? h("span", { className: "dq-badge" }, `最佳 ${best.bestScore} 分`)
        : null,
    h("span", { className: "dq-spacer" }),
    h("span", { className: "dq-badge" }, `⏱ ${elapsedText}`),
    h("span", { className: "dq-hint" }, "代码本地编译运行，不上传"),
    h("button", { className: "dq-btn dq-btn2", onClick: generateFramework, disabled: !!busy, title: "填入当前语言的竞赛代码基本框架" }, "框架生成")),
  err ? h("div", { className: "dq-err" }, err) : null,
  msg ? h("div", { className: "dq-msg" }, msg) : null,
  // 本地没有样例 → 提示并用 AI 补样例（隐藏测试点不公开，本地评测以页面样例为准）
  problem && !(problem.samples || []).length
    ? h("div", { className: "dq-row dq-err", style: { flexWrap: "wrap", alignItems: "center", gap: 10 } },
        h("span", null, "这道题本地还没有样例数据，交卷评测需要至少一组样例（蓝桥的隐藏测试点不公开，本地评测以补充后的样例为准）。"),
        h("button", { className: "dq-btn dq-btn2", onClick: fillSamples, disabled: !!busy, title: "让 AI 抄录题目页全部样例，并按题意推演补充多组覆盖不同情况的案例" },
          busy === "samples" ? "AI 补样例中…（约 1–2 分钟）" : "AI 补样例"))
    : null,
  h("div", { style: { display: "flex", gap: 12, alignItems: "stretch", flexWrap: "wrap" } },
    h("div", { className: "dq-card", style: { flex: "1 1 380px", minWidth: 300, gap: 8, height: workH, display: "flex", flexDirection: "column" } },
      h("div", { className: "dq-label" }, "题目"),
      h("div", { className: "dq-col", style: { overflow: "auto", flex: 1, minHeight: 0, gap: 10 } },
        h(BankStatementView, { statement: problem.statement }),
        h("div", { className: "dq-col", style: { gap: 8 } },
          h("div", { className: "dq-label", style: { fontSize: 12, color: "var(--dq-text-2)" } }, "样例"),
          (problem.samples || []).length
            ? problem.samples.map((s, i) => h("div", { key: i, style: { display: "flex", gap: 8, flexWrap: "wrap" } },
                h("div", { style: { flex: "1 1 220px" } },
                  h("div", { className: "dq-hint", style: { marginBottom: 4 } }, `${s.name || `样例 ${i + 1}`} · 输入`),
                  h("pre", { style: bankSamplePre }, s.input)),
                h("div", { style: { flex: "1 1 220px" } },
                  h("div", { className: "dq-hint", style: { marginBottom: 4 } }, `${s.name || `样例 ${i + 1}`} · 期望输出`),
                  h("pre", { style: bankSamplePre }, s.output))))
            : h("div", { className: "dq-hint" }, "本题没有缓存样例，评测会提示无法判题")))),
    h("div", { style: { flex: "1 1 520px", minWidth: 340, height: workH, display: "flex", flexDirection: "column", gap: 8, overflow: "auto" } },
      h("div", { className: "dq-ide-bar" },
        IDE_LANGUAGES.map((item) => h("button", {
          key: item,
          className: `dq-chip${language === item ? " dq-on" : ""}`,
          onClick: () => changeLanguage(item),
          disabled: !!busy,
        }, item)),
        h("span", { className: "dq-spacer" }),
        best ? h("span", { className: "dq-badge", style: best.accepted ? bankCasePass : null }, `最佳 ${best.bestScore} 分`) : null),
      h(CodeEditor, { value: code, onChange: onCodeChange, language, onRun: runCustom, onSave: () => saveDraftSilent(), height: 300, grow: true }),
      h("div", { className: "dq-row" },
        h("button", { className: "dq-btn", onClick: runCustom, disabled: !!busy }, busy === "run" ? "运行中…" : "运行自测"),
        h("button", { className: "dq-btn", onClick: submitAnswer, disabled: !!busy }, busy === "submit" ? "交卷中…" : "交卷"),
        h("button", {
          className: "dq-btn dq-btn2",
          onClick: () => { setHelpOpen(true); setHelpErr(""); requestHelp("hint"); },
          disabled: !!busy,
        }, busy === "hint" ? "AI 思考中…" : "AI 提示"),
        h("a", {
          className: "dq-btn dq-btn2 dq-soln-link",
          href: `https://www.lanqiao.cn/problems/${encodeURIComponent(String(problem.pid || ""))}/learning/`,
          target: "_blank",
          rel: "noopener noreferrer",
          title: "在蓝桥云课查看官方题解与社区题解",
        }, "看题解")),
      h("div", { className: "dq-card", style: { gap: 8, padding: "12px 14px", flexShrink: 0 } },
        h("div", { className: "dq-ide-tabs" },
          h("button", { className: `dq-chip${ideTab === "run" ? " dq-on" : ""}`, onClick: () => setIdeTab("run") }, "自测输出"),
          h("button", { className: `dq-chip${ideTab === "judge" ? " dq-on" : ""}`, onClick: () => setIdeTab("judge") }, "评测报告"),
          h("button", { className: `dq-chip${ideTab === "submit" ? " dq-on" : ""}`, onClick: () => setIdeTab("submit") }, `提交记录${submissions.length ? ` (${submissions.length})` : ""}`)),
        ideTab === "run"
          ? h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } },
              h("textarea", {
                className: "dq-textarea",
                style: { minHeight: 68, fontFamily: "ui-monospace,Consolas,monospace", fontSize: 12.5, whiteSpace: "pre" },
                value: customInput,
                spellCheck: false,
                placeholder: "自定义测试输入（stdin），留空表示无输入",
                onChange: (e) => setCustomInput(e.target.value),
              }),
              runResult
                ? (() => {
                    const cm = String(runResult.compileMessage || "").trim();
                    return h("div", { style: { display: "flex", flexDirection: "column", gap: 6 } },
                    h("div", { className: "dq-ide-row" },
                      h("span", { className: `dq-ide-verdict is-${String(runResult.verdict || "").toLowerCase()}` }, runResult.verdict || "-"),
                      cm && !cm.includes("\n") ? h("span", { className: "dq-hint" }, cm) : null,
                      h("span", { className: "dq-spacer" }),
                      h("span", { className: "dq-sub" }, `${runResult.timeMs || 0} ms · ${runResult.tool || "-"}`)),
                    // 多行编译错误单独成块，按原始换行逐条展示
                    cm.includes("\n") ? h("pre", { className: "dq-ide-err" }, cm) : null,
                    h("div", { className: "dq-label" }, "程序输出"),
                    h("pre", { className: "dq-ide-out" }, runResult.stdout || "（无输出）"));
                  })()
                : h("div", { className: "dq-empty" }, "点「运行自测」用上面的输入跑一次程序，结果会显示在这里。"))
          : ideTab === "judge"
            ? (report
                ? h("div", { className: "dq-ide-row" },
                    h("span", { className: `dq-ide-verdict is-${String(report.verdict || "").toLowerCase()}` }, report.verdict || "-"),
                    h("span", { className: "dq-ide-score" }, `${report.passed || 0}/${report.total || 0}`),
                    h("span", { className: "dq-hint" }, "详细逐点报告见下方卡片"))
                : h("div", { className: "dq-empty" }, "交卷后这里会显示逐点评测报告。"))
            : h("div", { style: { display: "flex", flexDirection: "column", gap: 6 } },
                submissions.length
                  ? submissions.map((s) => h("button", {
                      key: s.id,
                      className: "dq-entry",
                      onClick: () => openSubmissionRecord(s.id),
                    },
                      h("span", { className: "dq-entry-title" }, String(s.at || "").replace("T", " ").slice(0, 19)),
                      h("span", { className: `dq-ide-verdict is-${String(s.verdict || "").toLowerCase()}` }, s.verdict),
                      h("span", { className: "dq-badge" }, `${s.score} 分`),
                      h("span", { className: "dq-entry-meta" }, `${s.language || "-"} · ${s.passed}/${s.total}`)))
                  : h("div", { className: "dq-empty" }, "还没有提交记录，点「交卷」后这里会记下代码和得分。"),
                openSubmission
                  ? h("div", { style: { display: "flex", flexDirection: "column", gap: 6, marginTop: 6 } },
                      h("div", { className: "dq-ide-row" },
                        h("span", { className: "dq-label" }, "第 " + openSubmission.id.slice(0, 8) + " 次提交"),
                        h("span", { className: "dq-spacer" }),
                        h("button", { className: "dq-btn3", onClick: () => onCodeChange(openSubmission.code || "") }, "恢复这段代码"),
                        h("button", { className: "dq-btn3", onClick: () => setOpenSubmission(null) }, "收起")),
                      h("pre", { style: { ...bankSamplePre, maxHeight: 260 } }, openSubmission.code || "（空）"))
                  : null)),
      h("div", { className: "dq-row" },
        h("span", { className: "dq-hint" }, "Ctrl+Enter 运行自测 · Ctrl+S 保存 · 交卷不变更多代码")))),
  report && report.compileOk === false
    ? h("div", { className: "dq-card", style: { gap: 6 } },
        h("div", { className: "dq-label" }, "编译未通过"),
        h("pre", { style: bankSamplePre }, report.compileMessage || ""))
    : null,
  report && report.compileOk
    ? h("div", { className: "dq-card", style: { gap: 8 } },
        h("div", { className: "dq-row" },
          h("span", { className: "dq-label" }, "评测报告"),
          h("span", {
            className: "dq-badge",
            style: report.ok ? bankCasePass : bankCaseFail,
          }, report.ok ? `满分 ${report.passed}/${report.total}` : `${report.passed}/${report.total} 通过`),
          h("span", { className: "dq-hint" }, `工具：${report.tool || "-"} · ${report.compileMessage || ""}`)),
        report.results.map((r) => h("div", {
          key: r.idx,
          className: "dq-card",
          style: { gap: 6, padding: "12px 14px", borderLeft: `3px solid ${r.pass ? bankCasePass.color : bankCaseFail.color}` },
        },
          h("div", { className: "dq-row" },
            h("span", { className: "dq-badge", style: r.pass ? bankCasePass : bankCaseFail }, r.pass ? "✓ 通过" : "✗ 错误"),
            h("span", { className: "dq-label" }, `测试点 ${r.idx}`),
            h("span", { className: "dq-spacer" }),
            h("span", { className: "dq-hint" }, `${r.timeMs}ms${r.timeout ? " · 超时" : ""}`)),
          r.note ? h("div", { className: "dq-hint" }, r.note) : null,
          h("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" } },
            h("div", { style: { flex: "1 1 220px" } },
              h("div", { className: "dq-hint", style: { marginBottom: 4 } }, "检测的数据输入"),
              h("pre", { style: bankSamplePre }, r.input || "（空）")),
            h("div", { style: { flex: "1 1 220px" } },
              h("div", { className: "dq-hint", style: { marginBottom: 4 } }, "期望输出"),
              h("pre", { style: bankSamplePre }, r.expected || "（空）")),
            h("div", { style: { flex: "1 1 220px" } },
              h("div", { className: "dq-hint", style: { marginBottom: 4 } }, "你的输出"),
              h("pre", { style: bankSamplePre }, r.actual || "（空）"))))))
    : null,
  helpOpen
    ? h("div", { className: "dq-help-mask", onClick: () => setHelpOpen(false) },
        h("div", { className: "dq-help-drawer", onClick: (e) => e.stopPropagation() },
          h("div", { className: "dq-help-head" },
            h("span", { className: "dq-help-title" }, "AI 思路提示"),
            h("span", { className: "dq-spacer" }),
            h("button", {
              className: "dq-btn3",
              onClick: () => setHelpOpen(false),
              title: "关闭提示面板",
            }, "✕ 关闭")),
          h("div", { className: "dq-hint" }, "只给方向，不直接贴完整代码；看懂思路后自己动手写完。"),
          busy === "hint"
            ? h("div", { className: "dq-help-card" },
                h("div", { className: "dq-help-role" }, "AI"),
                h("div", { className: "dq-hint" }, "AI 正在思考，生成思路通常要 30 秒–2 分钟，请稍候…"))
            : null,
          helpErr ? h("div", { className: "dq-err" }, helpErr) : null,
          chat.length
            ? h("div", { className: "dq-col", style: { gap: 10 } },
                chat.map((m, i) => h("div", {
                  key: i,
                  className: "dq-help-card" + (m.role === "me" ? " is-me" : ""),
                },
                  h("div", { className: "dq-help-role" }, m.role === "me" ? "我" : "AI"),
                  h(HelpMessageBody, { text: m.text }))))
            : (busy === "hint" || helpErr) ? null
              : h("div", { className: "dq-empty" }, "还没有提示。点右上角「AI 提示」开始。"),
          h("div", { className: "dq-row", style: { marginTop: "auto" } },
            h("input", {
              className: "dq-input dq-wide",
              placeholder: "哪里还没想明白？追问一句…",
              value: ask,
              onChange: (e) => setAsk(e.target.value),
              onKeyDown: (e) => { if (e.key === "Enter" && !busy && ask.trim()) requestHelp("hint", ask.trim()); },
            }),
            h("button", {
              className: "dq-btn dq-btn2",
              disabled: !!busy || !ask.trim(),
              onClick: () => requestHelp("hint", ask.trim()),
            }, busy === "hint" ? "思考中…" : "追问"))))
    : null);
  }

  if (playground) return h(CodePlayground, { onBack: () => setPlayground(false) });

  /* ── 题库列表（紧凑筛选 + 无限滚动表格） ── */
  return h("div", { className: "dq" },
h("div", { className: "dq-row" },
  h("h2", { className: "dq-title", style: { margin: 0, fontSize: 16 } }, "刷题"),
  sites.map((s) => h("button", {
    key: s.id,
    className: `dq-chip dq-mini${site === s.id ? " dq-on" : ""}`,
    onClick: () => { if (!busy) setSite(s.id); },
  }, s.name)),
  list?.mode === "cache" ? h("span", { className: "dq-badge" }, "缓存") : null,
  list?.mode === "remote" ? h("span", { className: "dq-badge" }, "在线") : null,
  h("span", { className: "dq-spacer" }),
  site === "lanqiao"
    ? h("button", {
        className: "dq-btn dq-btn2 dq-mini",
        onClick: runIngest,
        disabled: !!busy || !diff,
      }, busy === "ingest" ? "AI 抓题中…" : "AI 抓题")
    : null,
  h("button", {
    className: "dq-btn dq-mini",
    onClick: () => setPlayground(true),
  }, "代码编译器")),

err ? h("div", { className: "dq-err" }, err) : null,
msg ? h("div", { className: "dq-msg" }, msg) : null,

h("div", { className: "dq-filter" },
  h("span", { className: "dq-label dq-mini" }, "难度"),
  h("div", { className: "dq-chips", style: { gap: 4 } },
    h("button", {
      className: `dq-chip dq-mini${diff === "" ? " dq-on" : ""}`,
      onClick: () => { setDiff(""); setPage(1); },
    }, "全部"),
    diffs.map((d) => h("button", {
      key: String(d.id),
      className: `dq-chip dq-mini${diff === String(d.id) ? " dq-on" : ""}`,
      onClick: () => { setDiff(String(d.id)); setPage(1); },
    }, d.label)))),
h("form", {
  className: "dq-filter",
  onSubmit: (e) => { e.preventDefault(); setTag(tagInput.trim()); setKw(kwInput.trim()); setPage(1); },
},
  site === "lanqiao" && (meta?.lanqiaoMeta?.categories?.length)
    ? h("select", {
        className: "dq-input dq-mini",
        style: { maxWidth: 170 },
        value: cat,
        onChange: (e) => { setCat(e.target.value); setPage(1); },
      },
        h("option", { value: "" }, "全部分类"),
        meta.lanqiaoMeta.categories.flatMap((c) => [
          h("option", { key: String(c.id), value: String(c.id) }, `${c.name}（全部）`),
          ...c.subs.map((s) => h("option", { key: `${c.id}.${s.id}`, value: `${c.id}.${s.id}` }, `${c.name} · ${s.name}`)),
        ]))
    : null,
  site === "lanqiao"
    ? h("input", {
        className: "dq-input dq-mini",
        list: "dsh-lanqiao-tags",
        style: { width: 150 },
        placeholder: "知识点，如 动态规划",
        value: tagInput,
        onChange: (e) => setTagInput(e.target.value),
      })
    : null,
  site === "lanqiao"
    ? h("datalist", { id: "dsh-lanqiao-tags" },
        (meta?.lanqiaoMeta?.tags || []).map((t) => h("option", { key: t, value: t })))
    : null,
  h("input", {
    className: "dq-input dq-mini",
    style: { width: 170 },
    placeholder: "标题 / 题号搜索…",
    value: kwInput,
    onChange: (e) => setKwInput(e.target.value),
  }),
  h("button", { className: "dq-btn dq-btn2 dq-mini", type: "submit", disabled: !!busy }, "筛选"),
  (tag || kw || cat)
    ? h("button", { className: "dq-btn3 dq-mini", type: "button", onClick: () => { setTag(""); setTagInput(""); setKw(""); setKwInput(""); setCat(""); setPage(1); } }, "清除")
    : null,
  h("button", { className: "dq-btn3 dq-mini", type: "button", onClick: () => loadList(), disabled: !!busy }, busy === "list" ? "刷新中…" : "刷新")),

list?.mode === "cache" && site === "luogu"
  ? h("div", { className: "dq-err" },
      "洛谷在线列表获取失败，当前显示的是本地缓存题目（具体原因见上方提示），稍后重试即可恢复在线浏览。")
  : list?.mode === "cache" && site === "lanqiao"
    ? h("div", { className: "dq-err" },
        "蓝桥在线列表获取失败，当前显示的是本地缓存题目（具体原因见上方提示），点「刷新」可重试。")
    : null,

busy === "list" && !list
  ? h("div", { className: "dq-empty" }, "题库加载中…")
  : null,

list && list.problems.length
  ? h("div", { className: "dq-card", style: { gap: 4 } },
      h("div", { className: "dq-row" },
        h("span", { className: "dq-label dq-mini" }, `题目（${list.total}）`),
        h("span", { className: "dq-spacer" }),
        h("span", { className: "dq-hint" }, `已加载 ${sortedProblems.length} 题${busy === "list" ? " · 加载中…" : ""}`)),
      h("div", { style: { overflowX: "auto" } },
        h("table", { className: "dq-table" },
          h("thead", null, h("tr", null,
            ["pid", "title", "difficulty", "tags", "passRate", "solved"].map((key, i) => h("th", {
              key,
              className: "dq-sort",
              onClick: () => toggleSort(key),
              title: "点击排序",
            }, ["编号", "题目", "难度", "标签", "通过率", "已通过"][i], sortArrow(key))))),
          h("tbody", null, sortedProblems.map((p) => h("tr", {
            key: p.pid,
            onClick: () => openProblem(p),
            style: { cursor: busy ? "default" : "pointer" },
          },
            h("td", { style: { fontFamily: "ui-monospace,Consolas,monospace", color: "var(--dq-text-2)", whiteSpace: "nowrap" } }, p.pid),
            h("td", null,
              h("span", { style: { display: "inline-flex", alignItems: "center", gap: 6 } },
                h("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 480 } }, p.title || "（未命名）"))),
            h("td", null, h("span", { className: "dq-badge" }, bankLevelOf(p))),
            h("td", { style: { color: "var(--dq-text-3)", fontSize: 12 } }, (p.tags || []).slice(0, 3).join(" / ") || "—"),
            h("td", { style: { whiteSpace: "nowrap", color: "var(--dq-text-2)" } }, p.passRate != null ? `${p.passRate}%` : "—"),
            h("td", { style: { whiteSpace: "nowrap" } },
              solved?.[String(p.pid)]?.accepted
                ? h("span", { className: "dq-ide-verdict is-ac", title: "曾经交卷满分通过" }, "✓ 已通过")
                : solved?.[String(p.pid)]?.count
                  ? h("span", { className: "dq-badge", style: { fontSize: 11 }, title: `已提交 ${solved[String(p.pid)].count} 次，最高 ${solved[String(p.pid)].bestScore} 分` }, `最佳 ${solved[String(p.pid)].bestScore} 分`)
                  : h("span", { style: { color: "var(--dq-text-3)" } }, "—"))))))),
      h("div", { ref: sentinelRef, style: { height: 1 } }),
      list.page < totalPages
        ? h("button", {
            className: "dq-load-more",
            disabled: !!busy,
            onClick: () => setPage((p) => p + 1),
          }, busy === "list" ? "加载中…" : "加载更多 ↓")
        : h("div", { className: "dq-load-more", style: { cursor: "default" } }, `已全部加载 ${sortedProblems.length} 题`))
  : list && !busy
    ? h("div", { className: "dq-empty-state" },
        site === "lanqiao"
          ? "蓝桥云课题库为空：检查网络后点「刷新」拉取在线列表，或用「AI 抓题」把题目和样例抓进本地缓存。"
          : "这个题库还没有缓存题目：配置洛谷 Cookie 后可以在线浏览完整题库。")
    : null);
}

/* ── 错题本：评测失败自动收录，复习标记 + 一键回题 ── */
function WrongBookPage({ onOpenProblem }) {
  useQuestionStyleOnce();
  const [rows, setRows] = useState(null);
  const [stats, setStats] = useState({ open: 0, resolved: 0 });
  const [status, setStatus] = useState("open");
  const [siteFilter, setSiteFilter] = useState("");
  const [kw, setKw] = useState("");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
setBusy("list");
setErr("");
try {
  const params = new URLSearchParams({ status, keyword: kw.trim() });
  if (siteFilter) params.set("site", siteFilter);
  const r = await apiFetch(`${QAPI}/bank/wrongbook?${params.toString()}`, {
    headers: { accept: "application/json" },
  });
  const j = await r.json();
  if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
  setRows(j.problems || []);
  if (j.stats) setStats(j.stats);
} catch (e) {
  setErr(`加载错题本失败：${e.message}`);
} finally {
  setBusy("");
}
  }, [status, kw, siteFilter]);

  useEffect(() => { load(); }, [load]);

  const mark = async (row, action) => {
setBusy(`mark:${row.site}:${row.pid}`);
try {
  const r = await apiFetch(`${QAPI}/bank/wrongbook/mark`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ site: row.site, pid: row.pid, action }),
  });
  const j = await r.json();
  if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
  if (j.stats) setStats(j.stats);
  await load();
} catch (e) {
  setErr(`操作失败：${e.message}`);
} finally {
  setBusy("");
}
  };

  const openRow = (row) => {
try {
  localStorage.setItem(BANK_SITE_KEY, row.site);
  localStorage.setItem(BANK_PID_KEY, row.pid);
} catch {}
onOpenProblem && onOpenProblem(row);
  };

  const verdictCls = (v) => {
const s = String(v || "").toUpperCase();
if (s === "AC") return "is-ac";
if (s === "TLE") return "is-tle";
return "is-wa";
  };

  const statusChip = (st) => st === "resolved"
? h("span", { className: "dq-ide-verdict is-ac" }, "已解决")
: h("span", { className: "dq-ide-verdict is-tle" }, "待复习");

  return h("div", { className: "dq" },
h("div", { className: "dq-row" },
  h("h2", { className: "dq-title", style: { margin: 0, fontSize: 16 } }, "错题本"),
  h("span", { className: "dq-ide-verdict is-tle" }, `待复习 ${stats.open}`),
  h("span", { className: "dq-ide-verdict is-ac" }, `已解决 ${stats.resolved}`),
  h("span", { className: "dq-spacer" }),
  h("span", { className: "dq-hint" }, "提交未通过自动收录；评测通过自动标记已解决")),

err ? h("div", { className: "dq-err" }, err) : null,

h("div", { className: "dq-filter" },
  h("div", { className: "dq-chips", style: { gap: 4 } },
    [["open", "待复习"], ["resolved", "已解决"], ["all", "全部"]].map(([key, label]) =>
      h("button", {
        key,
        className: `dq-chip dq-mini${status === key ? " dq-on" : ""}`,
        onClick: () => setStatus(key),
      }, label))),
  h("select", {
    className: "dq-input dq-mini",
    style: { maxWidth: 120 },
    value: siteFilter,
    onChange: (e) => setSiteFilter(e.target.value),
  },
    h("option", { value: "" }, "全部站点"),
    h("option", { value: "luogu" }, "洛谷"),
    h("option", { value: "lanqiao" }, "蓝桥云课")),
  h("input", {
    className: "dq-input dq-mini",
    style: { width: 180 },
    placeholder: "标题 / 题号搜索…",
    value: kw,
    onChange: (e) => setKw(e.target.value),
  })),

busy === "list" && !rows
  ? h("div", { className: "dq-empty" }, "错题本加载中…")
  : null,

rows && rows.length
  ? h("div", { className: "dq-card", style: { gap: 4 } },
      h("div", { style: { overflowX: "auto" } },
        h("table", { className: "dq-table" },
          h("thead", null, h("tr", null,
            h("th", null, "编号"), h("th", null, "题目"), h("th", null, "站点"),
            h("th", null, "错误次数"), h("th", null, "最近评测"), h("th", null, "最近时间"), h("th", null, "状态"), h("th", null, "操作"))),
          h("tbody", null, rows.map((r) => h("tr", { key: `${r.site}:${r.pid}` },
            h("td", { style: { fontFamily: "ui-monospace,Consolas,monospace", color: "var(--dq-text-2)", whiteSpace: "nowrap" } }, r.pid),
            h("td", null,
              h("span", { className: "dq-entry-title", style: { cursor: "pointer", maxWidth: 360, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, onClick: () => openRow(r) },
                r.title || "（未命名）"),
              (r.tags || []).length
                ? h("div", { style: { color: "var(--dq-text-3)", fontSize: 11.5, marginTop: 2 } }, r.tags.slice(0, 3).join(" / "))
                : null),
            h("td", { style: { color: "var(--dq-text-2)" } }, r.site === "lanqiao" ? "蓝桥云课" : "洛谷"),
            h("td", null, h("span", { className: "dq-badge" }, `×${r.failCount}`)),
            h("td", null, h("span", { className: `dq-ide-verdict ${verdictCls(r.lastVerdict)}` }, r.lastVerdict || "-")),
            h("td", { style: { color: "var(--dq-text-3)", fontSize: 12, whiteSpace: "nowrap" } },
              new Date(Number(r.lastAt) || Date.now()).toLocaleString("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })),
            h("td", null, statusChip(r.status)),
            h("td", { style: { whiteSpace: "nowrap" } },
              h("span", { style: { display: "inline-flex", gap: 6 } },
                h("button", { className: "dq-btn3 dq-mini", onClick: () => openRow(r), disabled: !!busy }, "重做"),
                r.status !== "resolved"
                  ? h("button", { className: "dq-btn3 dq-mini", onClick: () => mark(r, "resolved"), disabled: !!busy }, "标记解决")
                  : h("button", { className: "dq-btn3 dq-mini", onClick: () => mark(r, "open"), disabled: !!busy }, "重新打开"),
                h("button", { className: "dq-btn3 dq-mini", onClick: () => mark(r, "delete"), disabled: !!busy, style: { color: "var(--dq-text-3)" } }, "移除")))))))))
  : rows && !rows.length
    ? h("div", { className: "dq-empty-state" },
        status === "open"
          ? "错题本是空的：提交评测未通过的题目会自动收录到这里，方便针对性复习。"
          : "这个筛选条件下没有错题记录。")
    : null);
}

/* 一个侧边栏入口，页面内部用按钮切换「刷题 / AI刷题 / 学习笔记 / 自刷笔记 / 错题本」五个界面。 */
const TAB_KEY = "dsh-question:panel:tab";
const tabBtn = (active) => ({
  padding: "6px 16px",
  borderRadius: "999px",
  border: `1px solid ${active ? "transparent" : NB_C.border}`,
  background: active ? "linear-gradient(135deg, #6d7cff 0%, #9b6bff 100%)" : NB_C.card,
  color: active ? "var(--dsw-alias-label-primary-foreground, #fff)" : NB_C.muted,
  fontSize: "13px",
  fontWeight: active ? 600 : 400,
  cursor: "pointer",
  whiteSpace: "nowrap",
  boxShadow: active ? "0 8px 18px -12px rgba(109, 124, 255, 0.85)" : "none",
});

function QuestionPanel() {
  useQuestionStyleOnce();
  const [tab, setTab] = useState(() => {
try {
  const saved = localStorage.getItem(TAB_KEY);
  if (saved === "notebook") return "luogu";   // 旧版 tab 名兼容
  return saved || "bank";
} catch { return "bank"; }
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
    className: "dshq-tab", role: "tab", "aria-selected": tab === "bank",
    style: tabBtn(tab === "bank"), onClick: () => setTab("bank"),
  }, "刷题"),
  h("button", {
    className: "dshq-tab", role: "tab", "aria-selected": tab === "solve",
    style: tabBtn(tab === "solve"), onClick: () => setTab("solve"),
  }, "AI刷题"),
  h("button", {
    className: "dshq-tab", role: "tab", "aria-selected": tab === "luogu",
    style: tabBtn(tab === "luogu"), onClick: () => setTab("luogu"),
  }, "学习笔记"),
  h("button", {
    className: "dshq-tab", role: "tab", "aria-selected": tab === "self",
    style: tabBtn(tab === "self"), onClick: () => setTab("self"),
  }, "自刷笔记"),
  h("button", {
    className: "dshq-tab", role: "tab", "aria-selected": tab === "wrong",
    style: tabBtn(tab === "wrong"), onClick: () => setTab("wrong"),
  }, "错题本")),
tab === "luogu"
  ? h("div", { style: { flex: 1, minHeight: 0 } }, h(NotebookPage))
  : tab === "self"
    ? h("div", { style: { flex: 1, minHeight: 0 } }, h(SelfNotePage))
    : tab === "wrong"
      ? h("div", { style: { flex: 1, minHeight: 0, overflow: "auto" } },
          h("div", { style: { padding: "8px 24px 20px" } },
            h(WrongBookPage, { onOpenProblem: () => setTab("bank") })))
    : tab === "bank"
      ? h("div", { style: { flex: 1, minHeight: 0, overflow: "auto" } },
          h("div", { style: { padding: "8px 24px 20px" } }, h(BankPage)))
      : h("div", { style: { flex: 1, minHeight: 0, overflow: "auto" } },
          h("div", { style: { padding: "8px 24px 20px" } }, h(QuestionSection))));
}

export {
  ACTIVE_STATUSES,
  BANK_PID_KEY,
  BANK_SITE_KEY,
  BankPage,
  CPP_EXTS,
  CodeEditor,
  CodePlayground,
  IDE_FRAMEWORKS,
  IDE_KEYWORDS,
  IDE_LANGUAGES,
  IDE_TEMPLATES,
  IDE_TYPES,
  codeFramework,
  JOB_KEY,
  LANGUAGE_OPTIONS,
  LANQIAO_LEVELS,
  LUOGU_DIFFS,
  NBS,
  NB_C,
  NB_DIFFICULTY_KEY,
  NB_GROUP_KEY,
  NB_JAVA_KEYWORDS,
  NB_KEYWORDS,
  NB_PY_BUILTINS,
  NB_PY_KEYWORDS,
  NB_SELECTED_KEY,
  NB_SITE,
  NB_SITE_KEY,
  NB_TAG_CATEGORIES,
  NB_TOKEN_COLOR,
  NbCodeViewer,
  NotebookPage,
  QAPI,
  QCSS,
  QCSS_TAG,
  QuestionCopyButton,
  QuestionPanel,
  QuestionSection,
  SELF_DIFFICULTY_KEY,
  SELF_FILE_URL,
  SELF_LIST_URL,
  SELF_SELECTED_KEY,
  SelfNotePage,
  TAB_KEY,
  WrongBookPage,
  _QuestionIcon,
  bankCaseFail,
  bankCasePass,
  bankCodeKey,
  bankLevelOf,
  bankPre,
  bankSamplePre,
  bankStatementClean,
  bankStatementSegments,
  createCodeHistory,
  blankLineCaretCol,
  helpSegments,
  latexToPlain,
  copyQuestionText,
  fmtJobTime,
  ideTokenize,
  jobDoneOf,
  jobStatusClass,
  jobStatusLabel,
  jobTotalOf,
  nbCatOfTag,
  nbFilterProblems,
  nbHighlight,
  nbHighlightJava,
  nbHighlightPython,
  nbPrimaryTag,
  nbTokenizeLine,
  nbTokenizePythonLine,
  slowFetch,
  splitTiers,
  tabBtn,
  useQuestionStyleOnce,
}
