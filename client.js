/**
 * dsh-study —— 客户端构建产物（宿主加载入口）
 *
 * 源码在 client/ 目录，修改源码后运行 npm run build 重新生成此文件，不要手改。
 */
window.__ModuleLoader__.load({
  id: 'dsh-study',
  factory: (require) => {
    const module = { exports: {} }
    Object.defineProperty(module.exports, Symbol.toStringTag, { value: 'Module' })
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// client/index.js
var index_exports = {};
__export(index_exports, {
  BankPage: () => BankPage,
  CLanguagePanel: () => CLanguagePanel,
  CppLanguagePanel: () => CppLanguagePanel,
  CssLanguagePanel: () => CssLanguagePanel,
  Exam408Panel: () => Exam408Panel,
  GoLanguagePanel: () => GoLanguagePanel,
  GrammarPanel: () => GrammarPanel,
  HtmlLanguagePanel: () => HtmlLanguagePanel,
  IDE_FRAMEWORKS: () => IDE_FRAMEWORKS,
  JavaLanguagePanel: () => JavaLanguagePanel,
  LinearAlgebraPanel: () => LinearAlgebraPanel,
  ListeningPanel: () => ListeningPanel,
  MathPanel: () => MathPanel,
  MysqlLanguagePanel: () => MysqlLanguagePanel,
  NotebookPage: () => NotebookPage,
  PapersPanel: () => PapersPanel,
  PyLanguagePanel: () => PyLanguagePanel,
  QuestionSection: () => QuestionSection,
  ReadingPanel: () => ReadingPanel,
  SpeakingPanel: () => SpeakingPanel,
  StudyIcon: () => StudyIcon,
  StudyPanel: () => StudyPanel,
  StudySettings: () => StudySettings,
  TranslationPanel: () => TranslationPanel,
  VocabularyPanel: () => VocabularyPanel,
  WritingPanel: () => WritingPanel,
  XiGaiPanel: () => XiGaiPanel,
  __test: () => __test,
  apply: () => apply,
  bankStatementClean: () => bankStatementClean,
  bankStatementSegments: () => bankStatementSegments,
  blankLineCaretCol: () => blankLineCaretCol,
  codeFramework: () => codeFramework,
  createCodeHistory: () => createCodeHistory,
  helpSegments: () => helpSegments,
  inject: () => inject,
  latexToPlain: () => latexToPlain
});
module.exports = __toCommonJS(index_exports);

// client/react.js
var import_react = __toESM(require("react"), 1);
var h = import_react.default.createElement;
var useCallback = import_react.default.useCallback;
var useEffect = import_react.default.useEffect;
var useMemo = import_react.default.useMemo;
var useRef = import_react.default.useRef;
var useState = import_react.default.useState;

// client/shared.js
var API = "/dsh-study/api";
var CSS_TAG = "dsh-study/section.css";
var VOCAB_BOOK_KEY = "dsh-study:vocab:book";
var VOCAB_LAST_KEY = "dsh-study:vocab:last";
var LAST_ID_KEY = "dsh-study:last-id:";
function useLastId(scope) {
  const [id, setId] = useState(() => {
    try {
      return localStorage.getItem(LAST_ID_KEY + scope) || "";
    } catch {
      return "";
    }
  });
  useEffect(() => {
    try {
      if (id) localStorage.setItem(LAST_ID_KEY + scope, id);
      else localStorage.removeItem(LAST_ID_KEY + scope);
    } catch {
    }
  }, [id, scope]);
  return [id, setId];
}
var STATUS_FILTERS = [
  { id: "", label: "全部" },
  { id: "new", label: "未学" },
  { id: "learning", label: "学习中" },
  { id: "mastered", label: "已掌握" },
  { id: "starred", label: "收藏" }
];
var STATUS_ACTIONS = [
  { id: "new", label: "未学" },
  { id: "learning", label: "学习中" },
  { id: "mastered", label: "已掌握" }
];
var useListShortcuts = ({ items, selectedId, onSelect, disabled = false, onTogglePlay, onStopPlay }) => {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || disabled) return;
      const target = event.target;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        const index = items.findIndex((item) => item.id === selectedId);
        const next = index + (event.key === "ArrowRight" ? 1 : -1);
        if (next >= 0 && next < items.length) onSelect(items[next].id);
      } else if (event.key === "ArrowUp" && onTogglePlay) {
        event.preventDefault();
        onTogglePlay();
      } else if (event.key === "ArrowDown" && onStopPlay) {
        event.preventDefault();
        onStopPlay();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [items, selectedId, onSelect, disabled, onTogglePlay, onStopPlay]);
};
var ACCENTS = [
  ["#5b8cff", "rgba(91,140,255,.14)"],
  ["#10b981", "rgba(16,185,129,.14)"],
  ["#8b5cf6", "rgba(139,92,246,.14)"],
  ["#f59e0b", "rgba(245,158,11,.16)"],
  ["#ec4899", "rgba(236,72,153,.14)"]
];
var MODULE_ACCENTS = {
  vocabulary: ACCENTS[0],
  grammar: ACCENTS[2],
  listening: ["#0ea5e9", "rgba(14,165,233,.14)"],
  speaking: ACCENTS[3],
  reading: ACCENTS[1],
  writing: ACCENTS[4],
  translation: ["#6366f1", "rgba(99,102,241,.14)"],
  programming: ["#0891b2", "rgba(8,145,178,.14)"],
  competition: ["#ef4444", "rgba(239,68,68,.14)"]
};
var accentStyle = (id, index = 0) => {
  const pair = MODULE_ACCENTS[id] || ACCENTS[index % ACCENTS.length];
  return { "--ds-accent": pair[0], "--ds-accent-soft": pair[1] };
};
var CSS = [
  ".ds,.ds-panel{color-scheme:light dark;--ds-surface:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.06));--ds-surface-2:var(--dsw-alias-bg-layer-3,rgba(127,127,127,.1));--ds-line:var(--dsw-alias-border-l2,rgba(127,127,127,.2));--ds-line-strong:var(--dsw-alias-border-l3,rgba(127,127,127,.34));--ds-brand:var(--dsw-alias-brand-primary,#5b8cff);--ds-brand-soft:var(--dsw-alias-brand-primary-soft,rgba(91,140,255,.12));--ds-text:var(--dsw-alias-label-primary,#1f2329);--ds-text-2:var(--dsw-alias-label-secondary,#4e5969);--ds-text-3:var(--dsw-alias-label-tertiary,#86909c);--ds-success:var(--dsw-alias-state-success-primary,#2ea121);--ds-warn:var(--dsw-alias-state-warn-primary,#d97706);--ds-error:var(--dsw-alias-state-error-primary,#dc5050);--ds-shadow:0 1px 2px rgba(15,23,42,.04);--ds-shadow-hover:0 18px 40px -28px rgba(15,23,42,.5)}",
  ".ds{width:100%;max-width:1200px;margin:0 auto;color:var(--ds-text);display:flex;flex-direction:column;gap:10px;padding-bottom:8px}",
  ".ds *{box-sizing:border-box}",
  ".ds-panel{height:100%;min-height:0;overflow:auto;color:var(--dsw-alias-label-primary)}",
  ".ds-panel-inner{width:100%;max-width:none;margin:0 auto;padding:20px 24px 30px;display:flex;flex-direction:column;gap:12px}",
  // 面板内嵌页（学习记录 / 全局设置）跟随面板宽度，不再被 .ds 的 1200px 上限收窄
  ".ds-panel .ds{max-width:none}",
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
  ".ds-vocab{display:grid;grid-template-columns:minmax(0,0.82fr) minmax(0,1fr);gap:12px;align-items:start}",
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
  ".ds-vocab{grid-template-columns:minmax(0,0.85fr) minmax(0,1fr);gap:14px}",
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
  ".ds-vocab{grid-template-columns:minmax(0,0.82fr) minmax(0,1fr);gap:12px;align-items:stretch}",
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
  ".ds-grammar-summary{padding:11px 13px;border-radius:9px;background:var(--ds-brand-soft);font-size:14px;line-height:22px;color:var(--ds-text-2)}",
  ".ds-grammar-section{display:flex;flex-direction:column;gap:7px}",
  ".ds-grammar-label{font-size:10.5px;font-weight:600;letter-spacing:.16em;color:var(--ds-text-3)}",
  ".ds-grammar-rules{display:flex;flex-direction:column;gap:6px;counter-reset:grule}",
  ".ds-grammar-rule{position:relative;padding-left:25px;font-size:14px;line-height:22px;color:var(--ds-text-2)}",
  ".ds-grammar-rule::before{counter-increment:grule;content:counter(grule);position:absolute;left:0;top:2px;width:16px;height:16px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--ds-brand-soft);color:var(--ds-brand);font-size:9.5px;font-weight:700;line-height:1}",
  ".ds-grammar-examples{display:flex;flex-direction:column;gap:6px}",
  ".ds-grammar-pitfalls{display:flex;flex-direction:column;gap:5px}",
  ".ds-grammar-pitfall{position:relative;padding:8px 11px 8px 26px;border-radius:8px;background:rgba(217,119,6,.1);font-size:13.5px;line-height:21px;color:var(--ds-text-2)}",
  ".ds-grammar-pitfall::before{content:'!';position:absolute;left:8px;top:8px;width:11px;height:11px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--ds-warn);color:#fff;font-size:8px;font-weight:700;line-height:1}",
  ".ds-knowledge-list{display:flex;flex-direction:column;gap:5px}",
  ".ds-knowledge-item{position:relative;padding:8px 11px 8px 25px;border-radius:8px;background:var(--ds-surface-2);font-size:14px;line-height:22px;color:var(--ds-text-2)}",
  ".ds-knowledge-item::before{content:'';position:absolute;left:10px;top:13px;width:5px;height:5px;border-radius:50%;background:var(--ds-brand)}",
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
  ".ds-read{display:grid;grid-template-columns:minmax(0,290px) minmax(0,1fr);gap:14px;align-items:stretch;height:clamp(520px,calc(100vh - 300px),860px);min-height:0}",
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
  ".ds-paper{display:grid;grid-template-columns:minmax(0,290px) minmax(0,1fr);gap:14px;align-items:stretch;height:clamp(560px,calc(100vh - 300px),900px);min-height:0}",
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
  /* ── 写作 / 翻译练习 ───────────────────────────────────────── */
  ".ds-write-outline{display:flex;flex-direction:column;gap:5px;counter-reset:wo}",
  ".ds-write-outline>div{position:relative;padding-left:24px;font-size:12.5px;line-height:19px;color:var(--ds-text-2);counter-increment:wo}",
  ".ds-write-outline>div::before{content:counter(wo);position:absolute;left:0;top:2px;width:16px;height:16px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--ds-brand-soft);color:var(--ds-brand);font-size:9px;font-weight:700;line-height:1}",
  ".ds-write-editor{display:flex;flex-direction:column;gap:8px}",
  ".ds-write-textarea{width:100%;min-height:190px;resize:vertical;padding:12px 14px;border:1px solid var(--ds-line);border-radius:12px;background:var(--ds-surface);color:var(--ds-text);font-family:Georgia,'Times New Roman',ui-serif,serif;font-size:14px;line-height:1.8;outline:none;transition:border-color .15s ease,box-shadow .15s ease}",
  ".ds-write-textarea::placeholder{color:var(--ds-text-3);font-family:var(--ds-font,inherit);font-size:12.5px}",
  ".ds-write-textarea:focus{border-color:var(--ds-brand);box-shadow:0 0 0 3px var(--ds-brand-soft)}",
  ".ds-write-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
  ".ds-write-count{font-size:11px;line-height:16px;color:var(--ds-text-3);font-variant-numeric:tabular-nums}",
  ".ds-write-count.is-over{color:var(--ds-error);font-weight:600}",
  ".ds-write-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px}",
  ".ds-write-card{padding:10px 12px;border:1px solid var(--ds-line);border-radius:11px;background:var(--ds-surface-2);display:flex;flex-direction:column;gap:4px}",
  ".ds-write-card b{font-size:12px;line-height:18px;color:var(--ds-text)}",
  ".ds-write-card code{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11.5px;line-height:18px;color:var(--ds-brand);white-space:pre-wrap;word-break:break-word}",
  ".ds-write-card span{font-size:11px;line-height:17px;color:var(--ds-text-3)}",
  ".ds-write-samples{display:flex;flex-direction:column;gap:7px}",
  ".ds-write-sample-text{white-space:pre-wrap;font-family:Georgia,'Times New Roman',ui-serif,serif;font-size:13px;line-height:1.85;color:var(--ds-text-2)}",
  ".ds-write-row{display:flex;align-items:flex-start;gap:8px;padding:8px 10px;border:1px solid var(--ds-line);border-radius:9px;background:var(--ds-surface-2);font-size:12px;line-height:18px}",
  ".ds-write-row b{flex-shrink:0;font-weight:600;color:var(--ds-text)}",
  ".ds-write-row span{color:var(--ds-text-3)}",
  ".ds-write-score{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
  ".ds-write-score input{width:72px;height:32px;padding:0 9px;border:1px solid var(--ds-line);border-radius:8px;background:var(--ds-surface);color:var(--ds-text);font-size:13px;font-variant-numeric:tabular-nums;outline:none}",
  ".ds-write-score input:focus{border-color:var(--ds-brand);box-shadow:0 0 0 3px var(--ds-brand-soft)}",
  ".ds-trans-src{display:flex;flex-direction:column;gap:10px;padding:15px 17px;border:1px solid var(--ds-line);border-radius:14px;background:linear-gradient(180deg,var(--ds-surface),color-mix(in srgb,var(--ds-surface-2) 55%,transparent));font-family:'Songti SC','Noto Serif CJK SC',serif;font-size:14.5px;line-height:2;color:var(--ds-text)}",
  ".ds-trans-src p{margin:0;text-indent:2em}",
  ".ds-trans-ref{white-space:pre-wrap;padding:13px 15px;border-left:2px solid var(--read-accent,var(--ds-brand));border-radius:0 10px 10px 0;background:var(--ds-brand-soft);font-family:Georgia,'Times New Roman',ui-serif,serif;font-size:13.2px;line-height:1.88;color:var(--ds-text-2)}",
  ".ds-trans-seg{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border:1px solid var(--ds-line);border-radius:10px;background:var(--ds-surface-2)}",
  ".ds-trans-seg-zh{font-size:12.5px;line-height:19px;font-weight:600;color:var(--ds-text)}",
  ".ds-trans-seg-en{font-family:Georgia,'Times New Roman',ui-serif,serif;font-size:12.5px;line-height:19px;color:var(--ds-text-2)}",
  ".ds-trans-seg-note{font-size:11px;line-height:17px;color:var(--ds-text-3)}",
  ".ds-trans-phrase{display:flex;align-items:baseline;gap:7px;padding:6px 9px;border:1px solid var(--ds-line);border-radius:9px;background:var(--ds-surface-2);font-size:12px;line-height:18px}",
  ".ds-trans-phrase b{font-weight:600;color:var(--ds-text)}",
  ".ds-trans-phrase span{color:var(--ds-text-3)}",
  ".ds-trans-check{display:flex;flex-direction:column;gap:4px}",
  ".ds-trans-check>div{position:relative;padding-left:16px;font-size:11.8px;line-height:18px;color:var(--ds-text-2)}",
  ".ds-trans-check>div::before{content:'✓';position:absolute;left:0;top:0;font-size:10px;font-weight:700;color:var(--ds-success)}",
  "@media (max-width:900px){.ds-write-grid{grid-template-columns:minmax(0,1fr)}.ds-write-textarea{min-height:150px}.ds-trans-src{font-size:14px;line-height:1.9}}",
  /* ── C 语言数据库 ─────────────────────────────────────────── */
  ".ds-cdb{display:grid;grid-template-columns:minmax(0,228px) minmax(0,1fr);gap:12px;align-items:stretch;height:clamp(420px,calc(100vh - 320px),820px);min-height:0}",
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
  ".ds-cdb-dir-head{display:flex;align-items:center;gap:8px;width:100%;padding:4px 8px;margin:0;background:none;border:0;border-radius:8px;font:inherit;text-align:left;cursor:pointer}",
  ".ds-cdb-dir-head:hover{background:var(--ds-surface-2)}",
  ".ds-cdb-dir-head.is-open{background:var(--ds-surface-2)}",
  ".ds-cdb-dir-head.is-open .ds-cdb-group-name{color:var(--ds-accent-ink,var(--ds-accent,var(--ds-brand)))}",
  ".ds-cdb-group-name{font-family:ui-monospace,Consolas,monospace;font-size:11.5px;font-weight:700;line-height:17px;color:var(--ds-text-2)}",
  ".ds-cdb-group-line{flex:1;height:1px;background:var(--ds-line)}",
  ".ds-cdb-group-count{font-size:10.5px;line-height:16px;color:var(--ds-text-3);white-space:nowrap}",
  ".ds-cdb-body{display:flex;flex-direction:column;gap:10px;min-width:0;min-height:0;overflow:auto;overscroll-behavior:contain;padding-right:12px}",
  ".ds-cdb-body>*{flex:0 0 auto}",
  ".ds-cdb-overview{display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:7px}",
  ".ds-cdb-stat{display:flex;flex-direction:column;gap:1px;padding:8px 10px;border:1px solid var(--ds-line);border-radius:10px;background:var(--ds-surface-2);min-width:0}",
  ".ds-cdb-stat b{font-size:17px;line-height:22px;font-weight:700;color:var(--ds-text)}",
  ".ds-cdb-stat span{font-size:10.5px;line-height:15px;color:var(--ds-text-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".ds-cdb-stat.is-brand{background:var(--ds-brand-soft);border-color:color-mix(in srgb,var(--ds-brand) 28%,var(--ds-line))}",
  ".ds-cdb-stat.is-brand b{color:var(--ds-brand)}",
  ".ds-cdb-h4row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}",
  ".ds-cdb-h4row .ds-cdb-h4{min-width:0}",
  ".ds-cdb-chips{display:flex;flex-wrap:wrap;gap:5px}",
  ".ds-cdb-chip{display:inline-flex;align-items:center;gap:3px;padding:1px 7px;border-radius:999px;background:var(--ds-surface-2);border:1px solid var(--ds-line);font-size:10.5px;line-height:15px;color:var(--ds-text-3);white-space:nowrap}",
  ".ds-cdb-chip b{font-weight:600;color:var(--ds-text-2)}",
  /* ── 数学：左侧任务栏 + 章节知识库 ───────────────────────── */
  ".ds-math-layout{display:grid;grid-template-columns:212px minmax(0,1fr);gap:10px;align-items:stretch;min-height:0}",
  ".ds-math-main{min-width:0;min-height:0}",
  ".ds-math-layout .ds-cdb{grid-template-columns:minmax(0,208px) minmax(0,1fr)}",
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
  ".ds-math-prob-item .ds-cdb-item-meta{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere}",
  ".ds-math-prob-detail{gap:12px}",
  ".ds-math-prob-source{flex:1 1 220px;overflow:visible;text-overflow:clip;white-space:normal;overflow-wrap:anywhere;min-width:0}",
  ".ds-math-prob-question{margin:0;min-width:0;font-size:14px;line-height:23px;color:var(--ds-text);font-weight:600;padding:12px 14px;border-radius:10px;background:var(--ds-surface-2);border:1px solid var(--ds-line);white-space:normal;overflow-wrap:anywhere}",
  ".ds-math-answer{display:flex;flex-direction:column;gap:5px;padding:11px 13px;border-radius:10px;background:var(--ds-brand-soft);border:1px solid var(--ds-brand);overflow-wrap:anywhere}",
  ".ds-math-analysis{display:flex;flex-direction:column;gap:7px;padding:11px 13px;border-radius:10px;background:var(--ds-surface-2);border:1px solid var(--ds-line)}",
  ".ds-math-step{display:flex;align-items:flex-start;gap:8px;font-size:14px;line-height:22px;color:var(--ds-text-2);min-width:0}",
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
  ".ds-math-lines{display:flex;flex-direction:column;gap:5px;padding:10px 12px;border-radius:9px;background:var(--ds-surface-2);border:1px solid var(--ds-line);font-size:14px;line-height:23px}",
  ".ds-math-line{min-width:0;overflow-wrap:anywhere;font-family:ui-monospace,Consolas,monospace}",
  "@media (max-width:1024px){.ds-math-layout{grid-template-columns:minmax(0,1fr)}.ds-math-tasks{max-height:none}.ds-math-task-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));max-height:26vh}.ds-math-layout .ds-cdb{grid-template-columns:minmax(0,280px) minmax(0,1fr)}}",
  "@media (max-width:900px){.ds-math-layout .ds-cdb{grid-template-columns:minmax(0,1fr)}}",
  ".ds-cdb-body .ds-pre{max-height:none;overflow:visible}",
  ".ds-cdb-section{display:flex;flex-direction:column;gap:6px;padding-top:10px;border-top:1px dashed var(--ds-line)}",
  ".ds-cdb-section:first-child{padding-top:0;border-top:none}",
  ".ds-cdb-h4{margin:0;font-size:15.5px;font-weight:700;line-height:23px}",
  ".ds-cdb-p{margin:0;font-size:14.5px;line-height:24px;color:var(--ds-text-2)}",
  ".ds-cdb-proto{font-family:ui-monospace,Consolas,monospace;font-size:13.5px;line-height:21px;padding:9px 11px;border-radius:8px;background:var(--ds-surface-2);border:1px solid var(--ds-line);word-break:break-word}",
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
  ".ds-vocab{grid-template-columns:minmax(0,0.8fr) minmax(0,1fr);gap:16px}",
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
  ".ds-activity{position:relative;overflow:hidden;gap:14px;background:radial-gradient(420px 180px at 108% -30%,var(--ds-accent-soft,var(--ds-brand-soft)),transparent 66%),linear-gradient(160deg,color-mix(in srgb,var(--ds-surface-2) 86%,transparent),var(--ds-surface))}",
  ".ds-activity::before{content:'';position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,var(--ds-accent,var(--ds-brand)),color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 30%,transparent) 62%,transparent);opacity:.85;pointer-events:none}",
  ".ds-activity-top{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}",
  ".ds-activity-kicker{font-size:11px;line-height:16px;letter-spacing:.14em;text-transform:uppercase;color:var(--ds-text-3)}",
  ".ds-activity-num{display:flex;align-items:baseline;gap:6px;margin-top:2px}",
  ".ds-activity-num b{font-size:30px;line-height:1;letter-spacing:-.03em;font-variant-numeric:tabular-nums}",
  ".ds-activity-num>span{font-size:12px;color:var(--ds-text-2)}",
  ".ds-activity-num .ds-activity-goal{margin-left:8px;padding:2px 9px;border-radius:999px;background:color-mix(in srgb,var(--ds-surface) 78%,transparent);border:1px solid var(--ds-line);font-size:11px;color:var(--ds-text-3)}",
  ".ds-activity-streak{display:flex;flex-direction:column;align-items:flex-end;gap:2px;padding:8px 13px;border-radius:12px;border:1px solid var(--ds-line);background:color-mix(in srgb,var(--ds-surface) 72%,transparent);flex-shrink:0}",
  ".ds-activity-streak b{font-size:22px;line-height:1;letter-spacing:-.02em;font-variant-numeric:tabular-nums}",
  ".ds-activity-streak span{font-size:11px;color:var(--ds-text-3)}",
  ".ds-activity-streak.is-on{border-color:color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 45%,var(--ds-line));background:var(--ds-accent-soft,var(--ds-brand-soft));color:var(--ds-accent-ink,var(--ds-accent,var(--ds-brand)))}",
  ".ds-activity-bar{height:8px;border-radius:999px;background:color-mix(in srgb,var(--ds-text) 9%,transparent);overflow:hidden;box-shadow:inset 0 1px 2px rgba(15,23,42,.08)}",
  ".ds-activity-fill{height:100%;border-radius:999px;background:var(--ds-accent-grad,var(--ds-brand));transition:width .45s cubic-bezier(.2,.7,.3,1)}",
  ".ds-activity-fill.is-done{background:linear-gradient(90deg,color-mix(in srgb,#fff 18%,var(--ds-success)),var(--ds-success))}",
  ".ds-activity-week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;align-items:end}",
  ".ds-activity-day{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0}",
  ".ds-activity-col{display:flex;align-items:flex-end;width:100%;height:52px;border-radius:8px;background:color-mix(in srgb,var(--ds-text) 6%,transparent);overflow:hidden}",
  ".ds-activity-col span{display:block;width:100%;min-height:4px;border-radius:6px;background:color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 60%,var(--ds-surface));transition:height .4s cubic-bezier(.2,.7,.3,1)}",
  ".ds-activity-day.is-today .ds-activity-col{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 40%,var(--ds-line))}",
  ".ds-activity-day.is-today .ds-activity-col span{background:var(--ds-accent-grad,var(--ds-brand))}",
  ".ds-activity-day.is-empty .ds-activity-col span{opacity:.3}",
  ".ds-activity-label{font-size:10.5px;line-height:14px;color:var(--ds-text-3);white-space:nowrap}",
  ".ds-activity-day.is-today .ds-activity-label{color:var(--ds-accent-ink,var(--ds-accent,var(--ds-brand)));font-weight:600}",
  ".ds-activity-last{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:12px;border-top:1px solid var(--ds-line)}",
  ".ds-activity-last-title{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}",
  ".ds-activity-last-title b{font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}",
  ".ds-activity-foot{font-size:11px;color:var(--ds-text-3)}",
  "@media (max-width:760px){.ds-activity-top{gap:10px}.ds-activity-num b{font-size:26px}.ds-activity-week{gap:5px}.ds-activity-streak{padding:7px 10px}}",
  "@keyframes ds-v4-in{from{opacity:0;transform:translateY(8px) scale(.995)}to{opacity:1;transform:none}}",
  ".ds-subjects>.ds-subject,.ds-grid>.ds-module{animation:ds-v4-in .36s cubic-bezier(.2,.7,.3,1) backwards}",
  ".ds-subjects>.ds-subject:nth-child(2),.ds-grid>.ds-module:nth-child(2){animation-delay:.04s}",
  ".ds-subjects>.ds-subject:nth-child(3),.ds-grid>.ds-module:nth-child(3){animation-delay:.08s}",
  ".ds-subjects>.ds-subject:nth-child(4),.ds-grid>.ds-module:nth-child(4){animation-delay:.12s}",
  ".ds-subjects>.ds-subject:nth-child(5),.ds-grid>.ds-module:nth-child(5){animation-delay:.16s}",
  ".ds-subjects>.ds-subject:nth-child(6),.ds-grid>.ds-module:nth-child(6){animation-delay:.2s}",
  "@media (max-width:900px){.ds-vocab{grid-template-columns:minmax(0,1fr);gap:12px}.ds-detail-card::before{display:none}}",
  "@media (max-width:760px){.ds-panel-inner{padding:16px 14px 28px;gap:12px}.ds-hero{padding:18px 16px 16px;border-radius:18px}.ds-title{font-size:21px;line-height:28px}.ds-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.ds-card{padding:16px 15px;border-radius:16px}.ds-subject{padding:17px 17px 15px;border-radius:18px}.ds-subject-name{font-size:17px}.ds-module{padding:15px;border-radius:16px}.ds-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.ds-stat:nth-child(2n){border-right:none}.ds-word-main{width:118px}.ds-hero-mark{font-size:104px;right:10px}.ds-word-list{max-height:56vh}}",
  // ── 主面板顶部页签 + 学习记录仪表盘 + 全局设置 ─────────────────
  ".ds-tabs{display:flex;gap:8px;flex-wrap:wrap;align-items:center}",
  ".ds-tab{background:rgba(127,127,127,.08);border:1px solid var(--ds-line);border-radius:999px;color:var(--ds-text-2);font-size:13px;line-height:20px;height:32px;padding:0 18px;cursor:pointer;transition:background .15s ease,color .15s ease,border-color .15s ease,box-shadow .15s ease;font-family:inherit}",
  ".ds-tab:hover{background:rgba(127,127,127,.14);color:var(--ds-text)}",
  ".ds-tab.is-active{background:var(--ds-accent-grad,var(--ds-brand));border-color:transparent;color:var(--dsw-alias-label-primary-foreground,#fff);font-weight:600;box-shadow:0 10px 22px -14px color-mix(in srgb,var(--ds-brand) 80%,transparent)}",
  ".ds-range{display:flex;gap:6px;flex-wrap:wrap}",
  ".ds-range .ds-tab{height:28px;padding:0 14px;font-size:12px}",
  ".ds-stat-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(148px,1fr));gap:10px}",
  ".ds-stat-card{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:4px;padding:14px 16px 12px;border-radius:14px;border:1px solid var(--ds-line);background:linear-gradient(160deg,color-mix(in srgb,var(--ds-surface-2) 88%,transparent),var(--ds-surface));min-width:0}",
  ".ds-stat-card::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--ds-accent,var(--ds-brand));opacity:.85}",
  ".ds-stat-card b{font-size:22px;line-height:1.1;letter-spacing:-.02em;font-variant-numeric:tabular-nums}",
  ".ds-stat-card b small{font-size:12px;font-weight:500;color:var(--ds-text-3);margin-left:2px}",
  ".ds-stat-card span{font-size:11.5px;line-height:16px;color:var(--ds-text-3)}",
  ".ds-stat-card em{font-style:normal;font-size:10.5px;color:var(--ds-text-3);opacity:.8}",
  ".ds-rec-row{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:12px;align-items:stretch}",
  ".ds-rec-row>.ds-card{min-width:0}",
  ".ds-rec-row-eq{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}",
  ".ds-trend-wrap{position:relative;min-width:0;flex:1}",
  ".ds-trend{width:100%;height:auto;display:block}",
  ".ds-trend text{font-size:10px;fill:var(--ds-text-3);font-variant-numeric:tabular-nums}",
  ".ds-trend-foot{display:flex;align-items:center;gap:14px;flex-wrap:wrap;font-size:11px;color:var(--ds-text-3)}",
  ".ds-trend-avg{display:inline-flex;align-items:center;gap:6px}",
  ".ds-trend-avg i{display:inline-block;width:16px;height:0;border-top:2px dashed color-mix(in srgb,var(--ds-warn,#d97706) 80%,transparent)}",
  ".ds-dist{display:flex;flex-direction:column;gap:10px}",
  ".ds-dist-row{display:grid;grid-template-columns:96px minmax(0,1fr) 84px;gap:10px;align-items:center;font-size:12.5px}",
  ".ds-dist-name{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".ds-dist-track{height:10px;border-radius:999px;background:color-mix(in srgb,var(--ds-text) 9%,transparent);overflow:hidden}",
  ".ds-dist-fill{height:100%;border-radius:999px;background:var(--ds-accent-grad,var(--ds-brand));transition:width .4s cubic-bezier(.2,.7,.3,1)}",
  ".ds-dist-num{color:var(--ds-text-3);text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}",
  ".ds-donuts{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:10px}",
  ".ds-donut{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 10px 12px;border-radius:14px;border:1px solid var(--ds-line);background:linear-gradient(160deg,color-mix(in srgb,var(--ds-surface-2) 88%,transparent),var(--ds-surface));min-width:0;text-align:center}",
  ".ds-donut-name{font-size:12.5px;font-weight:700;line-height:17px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".ds-donut-sub{font-size:11px;color:var(--ds-text-3);line-height:16px}",
  ".ds-rank{display:flex;flex-direction:column;gap:10px}",
  ".ds-rank-row{display:grid;grid-template-columns:minmax(130px,1.3fr) minmax(0,2fr) 88px;gap:10px;align-items:center;font-size:12.5px}",
  ".ds-rank-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}",
  ".ds-rank-name small{color:var(--ds-text-3);font-weight:400}",
  ".ds-rank-track{height:10px;border-radius:999px;background:color-mix(in srgb,var(--ds-text) 9%,transparent);overflow:hidden}",
  ".ds-rank-fill{height:100%;border-radius:999px;background:var(--ds-accent-grad,var(--ds-brand));transition:width .4s cubic-bezier(.2,.7,.3,1)}",
  ".ds-rank-fill.is-done{background:linear-gradient(90deg,color-mix(in srgb,#fff 18%,var(--ds-success)),var(--ds-success))}",
  ".ds-rank-num{color:var(--ds-text-3);text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;font-size:11.5px}",
  ".ds-heat{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,16px);gap:4px;justify-content:start;overflow-x:auto;padding:6px 2px 4px}",
  ".ds-heat-cell{width:16px;height:16px;border-radius:4px;background:color-mix(in srgb,var(--ds-text) 7%,transparent);flex-shrink:0}",
  ".ds-heat-cell.l1{background:color-mix(in srgb,var(--ds-brand) 30%,transparent)}",
  ".ds-heat-cell.l2{background:color-mix(in srgb,var(--ds-brand) 55%,transparent)}",
  ".ds-heat-cell.l3{background:color-mix(in srgb,var(--ds-brand) 78%,transparent)}",
  ".ds-heat-cell.l4{background:var(--ds-brand)}",
  ".ds-heat-foot{display:flex;align-items:center;gap:6px;justify-content:flex-end;font-size:11px;color:var(--ds-text-3)}",
  ".ds-heat-foot .ds-heat-cell{width:12px;height:12px}",
  ".ds-feed{display:flex;flex-direction:column}",
  ".ds-feed-item{display:flex;align-items:center;gap:10px;padding:8px 2px;border-bottom:1px dashed var(--ds-line);font-size:12.5px;line-height:18px;min-width:0}",
  ".ds-feed-item:last-child{border-bottom:none}",
  ".ds-feed-type{flex-shrink:0;min-width:44px;text-align:center;font-size:11px;line-height:18px;padding:1px 9px;border-radius:999px;background:color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 14%,transparent);color:var(--ds-accent-ink,var(--ds-accent,var(--ds-brand)))}",
  ".ds-feed-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ds-text-2)}",
  ".ds-feed-time{flex-shrink:0;color:var(--ds-text-3);font-size:11px;font-variant-numeric:tabular-nums}",
  // ── 全局设置页（左侧分组导航 + 右侧分行设置） ──────────────────
  ".ds-set-layout{display:grid;grid-template-columns:188px minmax(0,1fr);gap:14px;align-items:start}",
  ".ds-set-nav{position:sticky;top:12px;display:flex;flex-direction:column;gap:3px;padding:10px;border:1px solid var(--ds-line);border-radius:14px;background:linear-gradient(160deg,color-mix(in srgb,var(--ds-surface-2) 88%,transparent),var(--ds-surface))}",
  ".ds-set-nav-title{font-size:10.5px;line-height:16px;letter-spacing:.14em;color:var(--ds-text-3);padding:2px 10px 6px}",
  ".ds-set-nav-item{display:flex;align-items:center;gap:10px;width:100%;padding:9px 10px;border:none;border-radius:10px;background:transparent;color:var(--ds-text-2);font-size:13.5px;line-height:18px;cursor:pointer;text-align:left;font-family:inherit}",
  ".ds-set-nav-item:hover{background:rgba(127,127,127,.1);color:var(--ds-text)}",
  ".ds-set-nav-item.is-active{background:color-mix(in srgb,var(--ds-accent,var(--ds-brand)) 14%,transparent);color:var(--ds-accent-ink,var(--ds-accent,var(--ds-brand)));font-weight:600}",
  ".ds-set-nav-item i{width:8px;height:8px;border-radius:50%;background:currentColor;opacity:.75;flex-shrink:0}",
  ".ds-set-nav-item.tone-green i{background:#22c55e}.ds-set-nav-item.tone-blue i{background:#3b82f6}.ds-set-nav-item.tone-purple i{background:#8b5cf6}.ds-set-nav-item.tone-teal i{background:#14b8a6}.ds-set-nav-item.tone-orange i{background:#f59e0b}",
  ".ds-set-nav-main{display:flex;flex-direction:column;gap:1px;min-width:0}",
  ".ds-set-nav-label{font-size:13.5px;line-height:18px}",
  ".ds-set-nav-desc{font-size:10.5px;line-height:14px;letter-spacing:.02em;color:var(--ds-text-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".ds-set-nav-item.is-active .ds-set-nav-desc{color:inherit;opacity:.72}",
  ".ds-set-section{display:flex;flex-direction:column;gap:8px;scroll-margin-top:12px}",
  ".ds-set-sec-head{display:flex;align-items:center;gap:10px}",
  ".ds-set-sec-title{margin:0;font-size:15px;font-weight:700;line-height:22px}",
  ".ds-set-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:12px;align-items:start}",
  ".ds-set-card{padding:16px 18px;gap:2px}",
  ".ds-set-card .ds-card-title{display:flex;align-items:center;gap:8px;font-size:14px;padding-bottom:8px;margin-bottom:4px;border-bottom:1px solid var(--ds-line)}",
  ".ds-set-card .ds-card-title::before{content:'';width:3px;height:14px;border-radius:2px;background:var(--ds-accent,var(--ds-brand))}",
  ".ds-set-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:10px 0;border-bottom:1px dashed var(--ds-line)}",
  ".ds-set-row:last-child{border-bottom:none;padding-bottom:2px}",
  ".ds-set-row:first-of-type{padding-top:6px}",
  ".ds-set-label{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}",
  ".ds-set-label b{font-size:13px;font-weight:600;line-height:19px}",
  ".ds-set-label span{font-size:11px;line-height:16px;color:var(--ds-text-3)}",
  ".ds-set-control{flex-shrink:0;display:flex;align-items:center;gap:8px}",
  ".ds-set-control .ds-input,.ds-set-control .ds-select{min-width:170px}",
  ".ds-set-control .ds-input.ds-narrow{min-width:96px;width:96px}",
  "@media (max-width:860px){.ds-rec-row,.ds-rec-row-eq{grid-template-columns:minmax(0,1fr)}.ds-stat-cards{grid-template-columns:repeat(2,minmax(0,1fr))}.ds-set-layout{grid-template-columns:minmax(0,1fr)}.ds-set-nav{position:static;flex-direction:row;flex-wrap:wrap;align-items:center}.ds-set-nav-title{width:100%}.ds-set-nav-item{width:auto}}",
  // ── 今日学习：统一队列会话 ─────────────────────────────────────────
  ".ds-today-entry{position:relative;display:flex;align-items:center;gap:16px;overflow:hidden;padding:16px 18px;border:1px solid color-mix(in srgb,var(--ds-brand) 32%,var(--ds-line));border-radius:16px;background:linear-gradient(120deg,var(--ds-brand-soft),var(--ds-surface) 62%)}",
  ".ds-today-entry::before{content:'';position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--ds-brand)}",
  ".ds-today-entry-main{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}",
  ".ds-today-entry-kicker{font-size:10.5px;line-height:16px;letter-spacing:.14em;color:var(--ds-text-3)}",
  ".ds-today-entry-title{font-size:16px;font-weight:700;line-height:23px;color:var(--ds-text)}",
  ".ds-today-entry-meta{font-size:11.5px;line-height:18px;color:var(--ds-text-2)}",
  ".ds-today-pips{display:flex;gap:5px;flex-wrap:wrap;margin-top:4px}",
  ".ds-today-pip{width:22px;height:5px;border-radius:999px;background:color-mix(in srgb,var(--ds-text) 12%,transparent)}",
  ".ds-today-pip.is-on{background:var(--ds-brand)}",
  ".ds-session{width:100%;max-width:920px;margin:0 auto;display:flex;flex-direction:column;gap:12px}",
  ".ds-session-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap}",
  ".ds-session-track{height:6px;border-radius:999px;background:color-mix(in srgb,var(--ds-text) 10%,transparent);overflow:hidden;flex:1;min-width:120px}",
  ".ds-session-track i{display:block;height:100%;border-radius:999px;background:var(--ds-brand);transition:width .25s ease}",
  ".ds-session-body{padding:22px 24px;display:flex;flex-direction:column;gap:14px;min-height:260px}",
  ".ds-session-tag{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;border:1px solid var(--ds-line);background:var(--ds-surface-2);font-size:11px;line-height:17px;color:var(--ds-text-2)}",
  ".ds-session-tag.is-review{color:var(--ds-brand);border-color:color-mix(in srgb,var(--ds-brand) 40%,var(--ds-line))}",
  ".ds-session-word{font-size:34px;line-height:1.2;font-weight:700;letter-spacing:-.02em;color:var(--ds-text)}",
  ".ds-session-phonetic{font-size:13px;color:var(--ds-text-3);font-family:ui-monospace,SFMono-Regular,Consolas,monospace}",
  ".ds-session-blur{filter:blur(6px);user-select:none;opacity:.55}",
  ".ds-session-meanings{display:flex;flex-direction:column;gap:5px;font-size:13.5px;line-height:20px;color:var(--ds-text-2)}",
  ".ds-session-example{padding:11px 13px;border-left:2px solid var(--ds-brand);border-radius:0 10px 10px 0;background:var(--ds-surface-2);font-size:12.5px;line-height:19px;display:flex;flex-direction:column;gap:3px}",
  ".ds-session-context{white-space:pre-wrap;max-height:180px;overflow:auto;padding:12px 14px;border-radius:10px;background:var(--ds-surface-2);font-family:Georgia,'Times New Roman',serif;font-size:12.5px;line-height:1.8;color:var(--ds-text-2)}",
  ".ds-session-stem{font-size:13.5px;line-height:21px;color:var(--ds-text)}",
  ".ds-session-options{display:flex;flex-direction:column;gap:7px}",
  ".ds-session-feedback{padding:10px 13px;border-radius:10px;background:var(--ds-surface-2);font-size:12.5px;line-height:19px;color:var(--ds-text-2)}",
  ".ds-session-feedback b{color:var(--ds-text)}",
  ".ds-session-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding-top:4px}",
  ".ds-session-done{display:flex;flex-direction:column;gap:10px;align-items:center;text-align:center;padding:36px 24px}",
  ".ds-session-done-num{font-size:38px;line-height:1;font-weight:700;color:var(--ds-brand);font-variant-numeric:tabular-nums}",
  ".ds-session-tag.is-mistake{color:var(--ds-warn);border-color:color-mix(in srgb,var(--ds-warn) 45%,var(--ds-line))}",
  ".ds-type-pick{display:flex;gap:7px;flex-wrap:wrap;align-items:center;padding:10px 13px;border-radius:10px;border:1px dashed color-mix(in srgb,var(--ds-warn) 45%,var(--ds-line));background:color-mix(in srgb,var(--ds-warn) 7%,transparent)}",
  ".ds-type-pick-label{font-size:12px;color:var(--ds-text-2)}",
  ".ds-type-chip{padding:4px 11px;border-radius:999px;border:1px solid var(--ds-line);background:var(--ds-surface);font-size:12px;line-height:18px;color:var(--ds-text-2);cursor:pointer}",
  ".ds-type-chip:hover{border-color:var(--ds-warn);color:var(--ds-text)}",
  ".ds-type-chip.is-on{color:var(--ds-warn);border-color:var(--ds-warn);background:color-mix(in srgb,var(--ds-warn) 12%,transparent);font-weight:600}",
  ".ds-rev-row{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}",
  ".ds-rev-num{font-size:26px;line-height:1;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ds-text)}",
  ".ds-rev-num small{font-size:12px;font-weight:500;color:var(--ds-text-3)}",
  ".ds-trend{display:flex;align-items:flex-end;gap:8px;margin-top:8px}",
  ".ds-trend-label{font-size:11px;color:var(--ds-text-3);white-space:nowrap;align-self:center}",
  ".ds-trend-bars{display:flex;align-items:flex-end;gap:3px;height:36px;flex:1;max-width:220px}",
  ".ds-trend-bar{flex:1;min-width:6px;border-radius:3px 3px 0 0;background:var(--ds-brand);opacity:.75}",
  ".ds-mistake-entry{margin-top:14px;padding-top:12px;border-top:1px dashed color-mix(in srgb,var(--ds-text) 14%,transparent)}",
  ".ds-mistake-head{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}",
  ".ds-mistake-q{margin-top:10px;padding:10px 12px;border-radius:10px;background:var(--ds-surface-2)}",
  ".ds-mistake-stem{margin:0 0 8px;font-size:13px;line-height:20px;color:var(--ds-text)}",
  ".ds-mistake-opts{display:grid;gap:4px}",
  ".ds-mistake-opt{font-size:12px;line-height:19px;color:var(--ds-text-2);padding:3px 8px;border-radius:6px}",
  ".ds-mistake-opt.is-answer{color:var(--ds-ok,#2e7d32);background:color-mix(in srgb,var(--ds-ok,#2e7d32) 10%,transparent);font-weight:600}",
  ".ds-mistake-opt.is-wrong{color:var(--ds-err,#c62828);background:color-mix(in srgb,var(--ds-err,#c62828) 10%,transparent)}",
  ".ds-rev-types{display:flex;gap:6px;flex-wrap:wrap}",
  ".ds-rev-chip{padding:3px 9px;border-radius:999px;background:var(--ds-surface-2);font-size:11px;line-height:17px;color:var(--ds-text-2)}",
  ".ds-rev-chip.is-warn{color:var(--ds-warn);background:color-mix(in srgb,var(--ds-warn) 10%,transparent)}",
  ".ds-rev-bar{height:7px;border-radius:999px;background:color-mix(in srgb,var(--ds-text) 8%,transparent);overflow:hidden}",
  ".ds-rev-bar i{display:block;height:100%;border-radius:999px;background:var(--ds-brand);transition:width .25s ease}",
  ".ds-rev-trend{display:flex;gap:6px}",
  ".ds-rev-trend-col{flex:1;display:flex;flex-direction:column;gap:3px;min-width:0}",
  ".ds-rev-trend-bar{height:40px;display:flex;align-items:flex-end}",
  ".ds-rev-trend-bar i{display:block;width:100%;border-radius:4px 4px 0 0;background:var(--ds-brand);opacity:.7}",
  ".ds-rev-trend-col.is-today .ds-rev-trend-bar i{opacity:1}",
  ".ds-rev-trend-col span{font-size:10px;color:var(--ds-text-3);text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".ds-lesson-strip{display:flex;align-items:center;gap:10px;flex-wrap:wrap}",
  ".ds-lesson-days{display:flex;gap:6px;flex-wrap:wrap}",
  ".ds-lesson-day{padding:6px 10px;border-radius:10px;border:1px solid var(--ds-line);background:var(--ds-surface-2);font-size:11px;line-height:16px;color:var(--ds-text-2);cursor:pointer;display:flex;flex-direction:column;gap:2px;min-width:62px}",
  ".ds-lesson-day b{font-size:13px;color:var(--ds-text)}",
  ".ds-lesson-day.is-today{border-color:var(--ds-brand);color:var(--ds-brand);background:color-mix(in srgb,var(--ds-brand) 8%,transparent)}",
  ".ds-lesson-day.is-past{opacity:.72}",
  ".ds-lesson-list{display:flex;flex-direction:column;gap:7px}",
  ".ds-lesson-row{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:9px 12px;border-radius:10px;border:1px solid var(--ds-line);background:var(--ds-surface);cursor:pointer}",
  ".ds-lesson-row:hover{border-color:var(--ds-brand)}",
  ".ds-lesson-row.is-done{opacity:.7}",
  ".ds-lesson-dot{width:9px;height:9px;border-radius:999px;background:color-mix(in srgb,var(--ds-text) 25%,transparent);flex:0 0 auto}",
  ".ds-lesson-row.is-done .ds-lesson-dot{background:var(--ds-success)}",
  ".ds-lesson-title{flex:1 1 auto;min-width:0;font-size:13px;color:var(--ds-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".ds-lesson-meta{font-size:11px;color:var(--ds-text-3);flex:0 0 auto}",
  ".ds-lesson-quiz{display:flex;flex-direction:column;gap:8px;padding:11px 13px;border-radius:10px;border:1px solid var(--ds-line);background:var(--ds-surface-2)}",
  "@media (max-width:700px){.ds-today-entry{align-items:flex-start;flex-direction:column}.ds-session-body{padding:18px 16px}.ds-session-word{font-size:30px}}",
  // ── 学习任务中心（学习记录页） ─────────────────────────────────
  ".ds-task-hub{padding:15px 17px}",
  ".ds-task-subjects{display:flex;gap:7px;flex-wrap:wrap}",
  ".ds-task-subject{display:inline-flex;align-items:center;gap:7px;padding:6px 13px;border:1px solid var(--ds-line);border-radius:999px;background:var(--ds-surface-2);color:var(--ds-text-2);font:inherit;font-size:12.5px;line-height:18px;cursor:pointer;transition:border-color .15s ease,background .15s ease,color .15s ease}",
  ".ds-task-subject:hover{border-color:var(--ds-line-strong)}",
  ".ds-task-subject.is-active{border-color:var(--ds-brand);background:var(--ds-brand-soft);color:var(--ds-brand);font-weight:600}",
  ".ds-task-subject small{font-variant-numeric:tabular-nums;opacity:.75}",
  ".ds-task-modules{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px}",
  ".ds-task-module{display:flex;flex-direction:column;gap:7px;padding:12px 14px;border:1px solid var(--ds-line);border-radius:12px;background:var(--ds-surface-2);min-width:0}",
  ".ds-task-module-head{display:flex;align-items:center;gap:8px}",
  ".ds-task-module-name{font-size:13.5px;font-weight:700;color:var(--ds-text)}",
  ".ds-task-module-num{font-size:11.5px;color:var(--ds-text-3);font-variant-numeric:tabular-nums;white-space:nowrap}",
  ".ds-task-list{display:flex;flex-direction:column;gap:1px}",
  ".ds-task-item{font-size:13px;line-height:20px;padding:6px 8px}",
  ".ds-task-item input{width:15px;height:15px;accent-color:var(--ds-brand);cursor:pointer}",
  "@media (max-width:760px){.ds-task-modules{grid-template-columns:minmax(0,1fr)}}",
  // ── 词汇模块：右栏详情加宽 + 单词/释义字号放大（利用详情区留白） ──────
  ".ds-vocab{grid-template-columns:minmax(0,0.6fr) minmax(0,1fr);gap:16px}",
  "@media (max-width:900px){.ds-vocab{grid-template-columns:minmax(0,1fr)}}",
  ".ds-word-main{width:126px}",
  ".ds-word-name{font-size:14.5px;line-height:20px}",
  ".ds-word-phone{font-size:11.5px;line-height:16px}",
  ".ds-word-trans{font-size:12.6px;line-height:18px}",
  ".ds-detail-card>.ds-col{gap:14px}",
  ".ds-detail-kicker{font-size:10.5px}",
  ".ds-word-title h3{font-size:30px;line-height:38px}",
  ".ds-phone{font-size:14px}",
  ".ds-trans-list{gap:8px;font-size:15.5px;line-height:25px}",
  ".ds-trans-list>div{padding:3px 0 3px 12px}",
  ".ds-example{font-size:14px;line-height:22px;padding:12px 14px}",
  ".ds-example .en{margin-bottom:5px}",
  ".ds-phrase{font-size:13.5px;line-height:21px;padding:6px 0}",
  "@media (max-width:760px){.ds-word-main{width:118px}}"
].join("");
function useStyleOnce() {
  useEffect(() => {
    if (typeof document === "undefined") return;
    let el = document.getElementById(CSS_TAG);
    if (!el) {
      el = document.createElement("style");
      el.id = CSS_TAG;
      document.head.appendChild(el);
    }
    if (el.textContent !== CSS) el.textContent = CSS;
  }, []);
}
var CLIENT_TIMEOUT_MS = 2e4;
function timeoutSignal(ms = CLIENT_TIMEOUT_MS) {
  return typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(ms) : void 0;
}
function apiFetch(url, options) {
  const opts = options || {};
  return fetch(url, { ...opts, signal: opts.signal || timeoutSignal() });
}
async function jsonFetch(url, options) {
  const { headers, ...rest } = options || {};
  const res = await apiFetch(url, {
    ...rest,
    headers: { accept: "application/json", "x-dsh-study-client": "1", ...headers || {} }
  });
  let data = {};
  try {
    data = await res.json();
  } catch {
  }
  if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}
async function copyText(text) {
  const value = String(text ?? "");
  if (!value) return false;
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
  }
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
function CopyButton({ text, label = "复制" }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return void 0;
    const timer = setTimeout(() => setDone(false), 1500);
    return () => clearTimeout(timer);
  }, [done]);
  return h("button", {
    type: "button",
    className: "ds-btn3",
    onClick: async () => {
      if (await copyText(text)) setDone(true);
    }
  }, done ? "已复制" : label);
}
var fmtTime = (value) => {
  const s = String(value || "");
  return s ? s.slice(0, 16).replace("T", " ") : "";
};
var statusLabel = (status) => status === "learning" ? "学习中" : status === "mastered" ? "已掌握" : "未学";
var activeAudio = null;
function stopPlayback() {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
    }
    activeAudio = null;
  }
  try {
    if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
  } catch {
  }
}
function getActiveAudio() {
  return activeAudio;
}
function setActiveAudio(value) {
  activeAudio = value;
}
function speakFallback(word, accent, done) {
  try {
    if (typeof window === "undefined" || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") return false;
    window.speechSynthesis.cancel();
    const utter = new window.SpeechSynthesisUtterance(String(word));
    utter.lang = accent === "uk" ? "en-GB" : "en-US";
    utter.rate = 0.85;
    utter.onend = done;
    utter.onerror = done;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

// client/competition.js
var QAPI = "/dsh-question/api";
var JOB_KEY = "dsh-question:panel:job";
var LANGUAGE_OPTIONS = ["C++17", "C++20", "C++23", "Python 3", "Java"];
var ACTIVE_STATUSES = ["queued", "running", "pending"];
var QCSS_TAG = "dsh-question/section.css";
var QCSS = [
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
  ".dq-soln-link{display:inline-flex;align-items:center;justify-content:center;text-decoration:none;height:36px;line-height:34px}"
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
  } catch {
  }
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
    if (!done) return void 0;
    const timer = setTimeout(() => setDone(false), 1500);
    return () => clearTimeout(timer);
  }, [done]);
  return h("button", {
    type: "button",
    className: "dq-btn3",
    onClick: async () => {
      if (await copyQuestionText(text)) setDone(true);
    }
  }, done ? "已复制" : label);
}
var splitTiers = (text) => String(text || "").split(/[,，、;；]/).map((s) => s.trim()).filter(Boolean);
var jobStatusLabel = (status) => status === "done" ? "已完成" : status === "failed" ? "失败" : status === "cancelled" ? "已取消" : status === "running" ? "刷题中" : "排队中";
var jobStatusClass = (status) => status === "done" ? "is-done" : status === "failed" ? "is-failed" : status === "cancelled" ? "is-cancelled" : status === "running" ? "is-running" : "is-queued";
var jobDoneOf = (job) => Math.max(
  Number(job?.done) || 0,
  Array.isArray(job?.entries) ? job.entries.length : 0
);
var jobTotalOf = (job, fallback = 1) => Math.max(1, Number(job?.count) || fallback);
var fmtJobTime = (value) => {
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
          const tiers2 = (last.tiers || []).map((t) => ({ label: String(t), hint: "上次识别结果" }));
          if (tiers2.length) {
            setSite({ url: last.url, name: last.name || last.url, tiers: tiers2, source: "saved" });
            setDiff("");
          }
        }
      } catch (e) {
        if (alive) setErr(`读取配置失败：${e.message}`);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    let alive = true;
    (async () => {
      let id = "";
      try {
        id = localStorage.getItem(JOB_KEY) || "";
      } catch {
      }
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
          try {
            localStorage.removeItem(JOB_KEY);
          } catch {
          }
        }
      } catch {
      }
    })();
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    if (!job?.id) return;
    try {
      localStorage.setItem(JOB_KEY, job.id);
    } catch {
    }
  }, [job?.id]);
  const loadRecent = useCallback(async () => {
    try {
      const r = await apiFetch(`${QAPI}/jobs?limit=8`, { headers: { accept: "application/json" } });
      const j = await r.json();
      if (r.ok && j.ok && Array.isArray(j.jobs)) setRecent(j.jobs);
    } catch {
    }
  }, []);
  useEffect(() => {
    loadRecent();
  }, [loadRecent]);
  useEffect(() => {
    if (job?.status && !ACTIVE_STATUSES.includes(job.status)) loadRecent();
  }, [job?.status, loadRecent]);
  const active = Boolean(job && ACTIVE_STATUSES.includes(job.status));
  const jobTotal = jobTotalOf(job, Number(count) || 1);
  const jobDone = jobDoneOf(job);
  const jobPercent = Math.max(0, Math.min(100, Math.round(jobDone / jobTotal * 100)));
  const canResume = Boolean(job && !ACTIVE_STATUSES.includes(job.status) && jobDone < jobTotal);
  const runDetect = async () => {
    const target = url.trim();
    if (!target) {
      setErr("请先输入刷题网站地址");
      return;
    }
    setBusy("detect");
    setErr("");
    setMsg("");
    setView(null);
    try {
      const customTiers = splitTiers(custom);
      const r = await apiFetch(`${QAPI}/detect`, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
        body: JSON.stringify({ url: target, customTiers: customTiers.length ? customTiers : void 0 })
      });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
      setSite(j.site);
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
    if (active) {
      setErr("已有刷题任务在进行中，请等待完成或先取消");
      return;
    }
    const requirement = req.trim();
    if (!site?.url && !requirement) {
      setErr("请先识别刷题网站，或在需求框里写下你的要求");
      return;
    }
    if (!diff && !requirement) {
      setErr("请选择一个难度，或在需求框里写清楚要求");
      return;
    }
    const n = Math.trunc(Number(count) || 0);
    if (n < 1 || n > 20) {
      setErr("刷题数量请填 1–20");
      return;
    }
    if (n > 10) {
      let ok = true;
      try {
        if (typeof window !== "undefined" && typeof window.confirm === "function") {
          ok = window.confirm(`将连续刷 ${n} 道题，耗时和 token 消耗都比较大，确定继续？`);
        }
      } catch {
        ok = true;
      }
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
          siteName: site?.name || void 0,
          tiers: site ? (site.tiers || []).map((t) => t.label) : void 0,
          difficulty: diff,
          requirement: requirement || void 0,
          count: n
        })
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
        body: JSON.stringify({ id: job.id })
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
  const resumeJobById = async (id) => {
    if (!id || active || busy) return;
    setBusy("resume");
    setErr("");
    setMsg("");
    try {
      const r = await apiFetch(`${QAPI}/job/resume`, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
        body: JSON.stringify({ id })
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
  const openJobById = (item) => {
    if (!item?.id) return;
    setView(null);
    setErr("");
    setMsg("");
    setJob(item);
  };
  useEffect(() => {
    if (!job?.id || !ACTIVE_STATUSES.includes(job.status)) return;
    let alive = true;
    const started = Date.now();
    const timer = setInterval(async () => {
      if (Date.now() - started > 6 * 60 * 60 * 1e3) {
        clearInterval(timer);
        return;
      }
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
      } catch {
      }
    }, 2500);
    return () => {
      alive = false;
      clearInterval(timer);
    };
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
        body: JSON.stringify({ config: cfg })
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
    } catch {
      ok = true;
    }
    if (!ok) return;
    setBusy("reset");
    setErr("");
    setMsg("");
    try {
      const r = await apiFetch(`${QAPI}/settings`, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
        body: JSON.stringify({ reset: true })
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
  const clearLuoguCookie = async () => {
    if (busy) return;
    setBusy("clear");
    setErr("");
    setMsg("");
    try {
      const r = await apiFetch(`${QAPI}/settings`, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
        body: JSON.stringify({ config: cfg, clearLuoguCookie: true })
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
  return h(
    "div",
    { className: "dq" },
    h(
      "div",
      { className: "dq-hero" },
      h(
        "div",
        { className: "dq-hero-head" },
        h("h2", { className: "dq-title" }, "AI刷题"),
        active ? h("span", { className: "dq-status is-running" }, "任务进行中") : null
      ),
      h(
        "p",
        { className: "dq-intro" },
        "输入刷题网站 → 识别该站自己的难度划分 → 点难度按钮、或直接写下你的刷题需求（知识点 / 题型 / 难度范围都行）→ 她自己到网站题库里按难度或需求挑题来刷，代码里写满中文思考注释 → 按「网站 · 难度」自动存进学习笔记本。"
      )
    ),
    h("div", { className: "dq-group" }, "① 刷题网站"),
    h(
      "div",
      { className: "dq-card" },
      h(
        "div",
        { className: "dq-row" },
        h("input", {
          className: "dq-input dq-wide",
          placeholder: "例如 https://leetcode.cn/problems/two-sum/ 或 https://www.luogu.com.cn/",
          value: url,
          onChange: (e) => setUrl(e.target.value),
          onKeyDown: (e) => {
            if (e.key === "Enter") runDetect();
          }
        }),
        h(
          "button",
          { className: "dq-btn", onClick: runDetect, disabled: !!busy },
          busy === "detect" ? "识别中…" : "识别难度"
        )
      ),
      h(
        "div",
        { className: "dq-row" },
        h("input", {
          className: "dq-input dq-wide",
          placeholder: "识别不到？自定义难度（逗号分隔，例如 简单,中等,困难）",
          value: custom,
          onChange: (e) => setCustom(e.target.value)
        }),
        h("button", { className: "dq-btn dq-btn2", onClick: runDetect, disabled: !!busy }, "用自定义")
      ),
      site ? h(
        "div",
        { className: "dq-row" },
        h("span", { className: "dq-badge" }, `${site.name}`),
        h(
          "span",
          { className: "dq-hint" },
          site.source === "adapter" ? "已内置该站难度划分" : site.source === "page" ? "从网页里识别到难度词" : site.source === "custom" ? "使用自定义难度" : site.source === "saved" ? "上次识别的结果（可点「识别难度」刷新）" : "未识别到，先用通用三档；可自定义"
        ),
        site.pageTitle ? h("span", { className: "dq-hint" }, "页面：" + site.pageTitle) : null
      ) : null
    ),
    h("div", { className: "dq-group" }, "② 难度 / 自定义需求"),
    h(
      "div",
      { className: "dq-card" },
      tiers.length ? [
        h("div", { className: "dq-hint", key: "dh" }, `按「${site.name}」的难度划分选一个（可以选「不限难度」，只用需求来刷）：`),
        h(
          "div",
          { className: "dq-chips", key: "dc" },
          h("button", {
            className: "dq-chip" + (!diff ? " dq-on" : ""),
            title: "不按难度筛选，完全按下面的需求挑题",
            onClick: () => setDiff("")
          }, "不限难度"),
          tiers.map((t) => h("button", {
            key: t.label,
            className: "dq-chip" + (diff === t.label ? " dq-on" : ""),
            title: t.hint || "",
            onClick: () => setDiff(diff === t.label ? "" : t.label)
          }, t.label))
        )
      ] : h(
        "div",
        { className: "dq-hint" },
        "还没识别网站的难度划分 —— 不影响，直接在下面的需求框里写要求就行。会用上次的网站；一次都没用过则默认 LeetCode 中国站。"
      ),
      h(
        "div",
        null,
        h("div", { className: "dq-label", style: { marginBottom: "6px" } }, "我的刷题需求（可选，写了就以需求为准）"),
        h("textarea", {
          className: "dq-textarea",
          style: { minHeight: "90px" },
          placeholder: "例如：\n· 专刷二分查找相关的知识点，简单到中等\n· 只刷动态规划 DP 题，每道都要带状态转移方程讲解\n· 刷链表和栈的题，不要出现_hard_结尾的\n· 按 LeetCode Hot 100 顺序刷前 5 题",
          value: req,
          onChange: (e) => setReq(e.target.value)
        }),
        h(
          "div",
          { className: "dq-hint", style: { marginTop: "4px" } },
          "知识点、难度范围、题型、出题方式……都可以写；AI 会按需求挑题，需求里写了数量的话以需求为准。"
        )
      ),
      h(
        "div",
        { className: "dq-row" },
        h("div", { className: "dq-label" }, "刷多少题"),
        h("input", {
          className: "dq-input",
          type: "number",
          min: 1,
          max: 20,
          step: 1,
          style: { width: "110px" },
          value: count,
          onChange: (e) => setCount(e.target.value)
        }),
        h("span", { className: "dq-hint" }, "难度和需求至少给一个：只选难度 = 按难度随机刷；写了需求 = 按需求挑题；超过 10 题会二次确认。")
      ),
      h(
        "div",
        { className: "dq-row" },
        h(
          "button",
          { className: "dq-btn", onClick: startSolve, disabled: !!busy || active },
          busy === "solve" ? "交给 AI…" : active ? "任务进行中…" : "开始刷题"
        ),
        active ? h(
          "button",
          { className: "dq-btn dq-btn2", onClick: cancelJob, disabled: !!busy },
          busy === "cancel" ? "取消中…" : "取消任务"
        ) : null,
        h("span", { className: "dq-hint" }, "每解完一道就自动按「网站 → 难度」写进笔记本，进度实时显示在下面；同一时间只跑一个任务。")
      )
    ),
    msg ? h("div", { className: "dq-msg", role: "status", "aria-live": "polite" }, msg) : null,
    err ? h("div", { className: "dq-err", role: "alert" }, err) : null,
    job ? h(
      "div",
      { className: "dq-card", style: { marginTop: "10px" } },
      h(
        "div",
        { className: "dq-job-head" },
        h("span", { className: "dq-status " + jobStatusClass(job.status) }, jobStatusLabel(job.status)),
        h(
          "span",
          { className: "dq-job-name" },
          (job.siteName || job.site || "未指定网站") + " · " + (job.difficulty || (job.requirement ? "按需求" : "不限难度"))
        ),
        h("span", { className: "dq-spacer" }),
        ACTIVE_STATUSES.includes(job.status) ? h(
          "button",
          { className: "dq-btn3", onClick: cancelJob, disabled: !!busy },
          busy === "cancel" ? "取消中…" : "取消任务"
        ) : null
      ),
      h("div", {
        className: "dq-progress",
        role: "progressbar",
        "aria-label": "刷题进度",
        "aria-valuemin": 0,
        "aria-valuemax": Math.max(jobTotal, jobDone),
        "aria-valuenow": jobDone
      }, h("div", {
        className: "dq-progress-fill " + jobStatusClass(job.status),
        style: { width: jobPercent + "%" }
      })),
      h(
        "div",
        { className: "dq-progress-meta" },
        h("span", null, `已完成 ${jobDone} / ${jobTotal} 题`),
        job.status === "running" && Number(job.slot) >= 1 && Number(job.slot) <= jobTotal ? h(
          "span",
          null,
          `正在解第 ${Number(job.slot)} 题${Number(job.attempt) > 1 ? ` · 第 ${Number(job.attempt)} 次尝试` : ""}`
        ) : h(
          "span",
          null,
          ACTIVE_STATUSES.includes(job.status) ? "每完成一题，笔记本自动更新" : "任务已结束"
        )
      ),
      job.requirement ? h("div", { className: "dq-hint", style: { whiteSpace: "pre-line" } }, `需求：${job.requirement}`) : null,
      job.error && (job.status === "failed" || ACTIVE_STATUSES.includes(job.status)) ? h("div", { className: "dq-err" }, job.error) : null,
      canResume ? h(
        "div",
        { className: "dq-row" },
        h(
          "button",
          { className: "dq-btn", onClick: resumeJob, disabled: !!busy },
          busy === "resume" ? "继续中…" : `继续剩余 ${jobTotal - jobDone} 题`
        ),
        h("span", { className: "dq-hint" }, "已记录的题会保留，从下一题接着刷。")
      ) : null,
      job.entries?.length ? h(
        "div",
        { style: { overflowX: "auto", marginTop: "2px" } },
        h(
          "table",
          { className: "dq-table" },
          h("thead", null, h(
            "tr",
            null,
            h("th", { style: { width: 44 } }, "#"),
            h("th", null, "题目"),
            h("th", { style: { width: 150 } }, "操作")
          )),
          h("tbody", null, job.entries.map((e, i) => h(
            "tr",
            { key: e.relDir || i, onClick: () => openEntry(e.codeRel || `${e.relDir}/solution.cpp`) },
            h("td", { style: { fontFamily: "ui-monospace,Consolas,monospace", color: "var(--dq-text-2)" } }, String(i + 1)),
            h("td", null, e.title || "（未命名）"),
            h(
              "td",
              { style: { whiteSpace: "nowrap" }, onClick: (ev) => ev.stopPropagation() },
              h("button", { className: "dq-btn3", onClick: () => openEntry(e.codeRel || `${e.relDir}/solution.cpp`) }, "看代码"),
              " ",
              h("button", { className: "dq-btn3", onClick: () => openEntry(e.noteRel || `${e.relDir}/note.md`) }, "看笔记")
            )
          )))
        )
      ) : null,
      job.entryRel ? h(
        "div",
        { className: "dq-row" },
        h("button", { className: "dq-btn dq-btn2", onClick: () => openEntry(job.codeRel || `${job.entryRel}/solution.cpp`) }, "打开最后一题的代码"),
        h("button", { className: "dq-btn dq-btn2", onClick: () => openEntry(job.noteRel || `${job.entryRel}/note.md`) }, "打开最后一题的笔记")
      ) : null
    ) : null,
    recent.length ? h(
      "details",
      { className: "dq-card dq-recent" },
      h("summary", null, `最近任务（${recent.length}）`),
      h(
        "div",
        { style: { overflowX: "auto", marginTop: "4px" } },
        h(
          "table",
          { className: "dq-table" },
          h("thead", null, h(
            "tr",
            null,
            h("th", null, "网站 · 难度"),
            h("th", null, "进度"),
            h("th", null, "更新时间"),
            h("th", { style: { width: 130 } }, "操作")
          )),
          h("tbody", null, recent.map((item) => h(
            "tr",
            { key: item.id, onClick: () => openJobById(item) },
            h(
              "td",
              null,
              h("span", { className: "dq-status " + jobStatusClass(item.status), style: { marginRight: 6 } }, jobStatusLabel(item.status)),
              (item.siteName || item.site || "未指定网站") + " · " + (item.difficulty || (item.requirement ? "按需求" : "不限难度")),
              job?.id === item.id ? h("span", { className: "dq-badge", style: { marginLeft: 6 } }, "当前") : null
            ),
            h("td", { style: { whiteSpace: "nowrap", color: "var(--dq-text-2)" } }, `${jobDoneOf(item)} / ${jobTotalOf(item)}`),
            h("td", { style: { whiteSpace: "nowrap", color: "var(--dq-text-2)" } }, fmtJobTime(item.updatedAt || item.at)),
            h(
              "td",
              { style: { whiteSpace: "nowrap" }, onClick: (ev) => ev.stopPropagation() },
              h("button", { className: "dq-btn3", onClick: () => openJobById(item) }, "查看"),
              !ACTIVE_STATUSES.includes(item.status) && jobDoneOf(item) < jobTotalOf(item) ? h("button", {
                className: "dq-btn3",
                style: { marginLeft: 6 },
                onClick: () => resumeJobById(item.id),
                disabled: !!busy
              }, "继续") : null
            )
          )))
        )
      )
    ) : null,
    view ? h(
      "div",
      { className: "dq-card" },
      h(
        "div",
        { className: "dq-view-head" },
        h("span", { className: "dq-entry-title" }, view.rel || "文件"),
        h("span", { className: "dq-badge" }, `${view.size ?? 0} 字节`),
        h("span", { className: "dq-spacer" }),
        h(QuestionCopyButton, { text: view.content || "", label: "复制内容" }),
        h("button", { className: "dq-btn3", onClick: () => setView(null) }, "关闭")
      ),
      h("pre", { className: "dq-code" }, view.content || "")
    ) : null,
    h(
      "details",
      { className: "dq-advanced" },
      h("summary", null, "高级设置（笔记本目录 / 语言 / 模型）"),
      cfg ? h(
        "div",
        { className: "dq-card", style: { marginTop: "10px" } },
        h(
          "div",
          { className: "dq-row" },
          h("div", { className: "dq-label" }, "笔记本根目录"),
          h("input", {
            className: "dq-input dq-wide",
            placeholder: "留空 = ~/.dsh/question-notebooks",
            value: cfg.notebookDir || "",
            onChange: (e) => setCfg({ ...cfg, notebookDir: e.target.value })
          })
        ),
        h(
          "div",
          { className: "dq-row" },
          h("div", { className: "dq-label" }, "自刷笔记目录"),
          h("input", {
            className: "dq-input dq-wide",
            placeholder: "留空 = 未配置（本地 C++ 刷题文件夹）",
            value: cfg.selfNotesDir || "",
            onChange: (e) => setCfg({ ...cfg, selfNotesDir: e.target.value })
          })
        ),
        h(
          "div",
          { className: "dq-row" },
          h("div", { className: "dq-label" }, "解题语言"),
          h("select", {
            className: "dq-input",
            value: cfg.language || "C++17",
            onChange: (e) => setCfg({ ...cfg, language: e.target.value })
          }, [.../* @__PURE__ */ new Set([...LANGUAGE_OPTIONS, cfg.language || "C++17"])].map((name) => h("option", { key: name, value: name }, name))),
          h("div", { className: "dq-label" }, "单题超时（分钟）"),
          h("input", {
            className: "dq-input",
            type: "number",
            min: 1,
            max: 120,
            step: 1,
            style: { width: "110px" },
            value: cfg.problemTimeoutMin ?? 15,
            onChange: (e) => setCfg({ ...cfg, problemTimeoutMin: e.target.value })
          })
        ),
        h(
          "div",
          { className: "dq-row" },
          h("div", { className: "dq-label" }, "模型 provider"),
          h("input", {
            className: "dq-input dq-wide",
            value: cfg.model?.provider || "",
            onChange: (e) => setCfg({ ...cfg, model: { ...cfg.model || {}, provider: e.target.value } })
          }),
          h("div", { className: "dq-label" }, "模型"),
          h("input", {
            className: "dq-input",
            value: cfg.model?.model || "",
            onChange: (e) => setCfg({ ...cfg, model: { ...cfg.model || {}, model: e.target.value } })
          })
        ),
        h(
          "div",
          { className: "dq-row" },
          h("div", { className: "dq-label" }, "洛谷 Cookie"),
          h("input", {
            className: "dq-input dq-wide",
            type: "password",
            placeholder: cfg.hasLuoguCookie ? "已配置（不回显；输入新值可更新）" : "粘贴浏览器里洛谷站点的 Cookie（含 __client_id），刷题工作台直连题库用",
            value: cfg.luoguCookie || "",
            onChange: (e) => setCfg({ ...cfg, luoguCookie: e.target.value })
          }),
          cfg.hasLuoguCookie ? h("button", { className: "dq-btn3", onClick: clearLuoguCookie, disabled: !!busy }, "清除") : null,
          h("span", { className: "dq-hint" }, "只保存在本机服务端，不会回传显示")
        ),
        h(
          "div",
          { className: "dq-row" },
          h(
            "label",
            { className: "dq-row", style: { cursor: "pointer" } },
            h("input", {
              type: "checkbox",
              checked: cfg.compileCheck !== false,
              onChange: (e) => setCfg({ ...cfg, compileCheck: e.target.checked })
            }),
            h("span", { className: "dq-label" }, "尽量用本地编译器验证（记录时也会做一次编译检查）")
          ),
          h("span", { style: { flex: 1 } }),
          h(
            "button",
            { className: "dq-btn dq-btn2", onClick: resetConfig, disabled: !!busy },
            busy === "reset" ? "恢复中…" : "恢复默认"
          ),
          h("button", { className: "dq-btn", onClick: saveAdvanced, disabled: !!busy }, busy === "save" ? "保存中…" : "保存设置")
        )
      ) : h("div", { className: "dq-empty" }, "读取中…")
    ),
    h(
      "div",
      { className: "dq-hint", style: { marginTop: "12px" } },
      "笔记本位置：",
      h("code", null, "~/.dsh/question-notebooks/<网站>/<难度>/"),
      "；每个题目一个文件夹（solution.<语言扩展名> / note.md / problem.md），每个网站有一份 00-索引.md。",
      "所有网站的笔记都汇总在侧边栏「学习笔记」页里，可按网站切换并导出 Markdown。"
    )
  );
}
var NB_SITE = "luogu";
var NB_SITE_KEY = "dsh-question:notebook:site";
var NB_SELECTED_KEY = "dsh-question:notebook:selected";
var NB_DIFFICULTY_KEY = "dsh-question:notebook:difficulty";
var NB_GROUP_KEY = "dsh-question:notebook:group";
var NB_TAG_CATEGORIES = [
  { name: "图", keys: ["图", "最短路", "生成树", "拓扑", "网络流", "二分图", "欧拉", "割点", "lca", "最近公共祖先", "强连通"] },
  { name: "搜索", keys: ["搜索", "dfs", "bfs", "回溯", "剪枝", "记忆化", "连通块", "floodfill", "八皇后", "n皇后"] },
  { name: "动态规划", keys: ["动态规划", "dp", "背包", "路径计数", "状态压缩", "树形dp", "区间dp", "数位dp", "斜率优化", "最长", "子序列", "lis", "lcs"] },
  { name: "排序", keys: ["排序", "逆序对", "topk", "第k大", "第k小"] },
  { name: "算法数学", keys: ["模拟", "枚举", "递推", "递归", "分治", "贪心", "二分", "查找", "双指针", "尺取", "滑动窗口", "前缀和", "差分", "区间", "数学", "数论", "组合", "概率", "构造", "位运算", "逆元", "素数", "约数", "高精度", "进制", "快速幂", "规律", "日期"] },
  { name: "数据结构", keys: ["栈", "队列", "堆", "链表", "哈希", "字符串", "字典树", "trie", "并查集", "线段树", "树状数组", "单调栈", "单调队列", "二叉树", "映射"] }
];
function nbCatOfTag(tag) {
  const t = String(tag || "").toLowerCase();
  for (const c of NB_TAG_CATEGORIES) {
    if (c.keys.some((k) => t.includes(k))) return c.name;
  }
  return "其他";
}
function nbPrimaryTag(p) {
  return Array.isArray(p.tags) && p.tags.length ? p.tags[0] : "未标注";
}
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
  return list.filter((item) => String(item.title || "").toLowerCase().includes(q) || (Array.isArray(item.tags) ? item.tags : []).some((tag) => String(tag).toLowerCase().includes(q)) || String(item.difficulty || "").toLowerCase().includes(q));
}
var NB_C = {
  text: "var(--dsw-alias-label-primary)",
  muted: "var(--dsw-alias-label-secondary)",
  border: "var(--dsw-alias-border-l1)",
  card: "var(--dsw-alias-bg-layer-1)",
  inner: "var(--dsw-alias-bg-layer-2)",
  accent: "var(--dsw-alias-brand-primary)",
  err: "var(--dsw-alias-state-error-primary)"
};
var NB_TOKEN_COLOR = {
  comment: "#6a9955",
  string: "#c47a53",
  preprocessor: "#a862c4",
  keyword: "#4d84d2",
  builtin: "#3f9c8f",
  number: "#a3861d",
  text: NB_C.text
};
var NB_KEYWORDS = new Set(
  "alignas alignof and and_eq asm auto bitand bitor bool break case catch char char8_t char16_t char32_t class compl concept const consteval constexpr constinit const_cast continue co_await co_return co_yield decltype default delete do double dynamic_cast else enum explicit export extern false float for friend goto if inline int long mutable namespace new noexcept not not_eq nullptr operator or or_eq private protected public register reinterpret_cast requires return short signed sizeof static static_assert static_cast struct switch template this thread_local throw true try typedef typeid typename union unsigned using virtual void volatile wchar_t while xor xor_eq std cin cout cerr endl string vector pair map set unordered_map unordered_set queue stack deque priority_queue sort min max swap abs scanf printf memset".split(/\s+/)
);
function nbTokenizeLine(line, blockComment, keywords = NB_KEYWORDS) {
  const tokens = [];
  let i = 0;
  let plain = "";
  const push = (type, text) => {
    if (text) tokens.push({ type, text });
  };
  const flush = () => {
    push("text", plain);
    plain = "";
  };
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
        if (line[j] === "\\") {
          j += 2;
          continue;
        }
        if (line[j] === ch) {
          j += 1;
          break;
        }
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
var NB_JAVA_KEYWORDS = new Set(
  "abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while var record sealed permits yield true false null".split(/\s+/)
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
var NB_PY_KEYWORDS = new Set(
  "and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield match case self".split(/\s+/)
);
var NB_PY_BUILTINS = new Set(
  "print len range int str float bool list dict set tuple sum min max sorted enumerate zip map filter input open type isinstance abs pow round divmod reversed any all chr ord hex oct bin".split(/\s+/)
);
function nbTokenizePythonLine(line, state) {
  const tokens = [];
  let i = 0;
  let plain = "";
  let triple = state && state.triple || "";
  const push = (type, text) => {
    if (text) tokens.push({ type, text });
  };
  const flush = () => {
    push("text", plain);
    plain = "";
  };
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
        if (line[j] === "\\") {
          j += 2;
          continue;
        }
        if (line[j] === ch) {
          j += 1;
          break;
        }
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
var NBS = {
  page: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    height: "100%",
    minHeight: 0,
    padding: "20px 24px 24px",
    boxSizing: "border-box",
    color: NB_C.text,
    font: "inherit"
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
    boxSizing: "border-box"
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
    cursor: "pointer"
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
    whiteSpace: "nowrap"
  },
  seg: {
    display: "inline-flex",
    alignItems: "center",
    padding: "2px",
    gap: "2px",
    borderRadius: "999px",
    border: `1px solid ${NB_C.border}`,
    background: NB_C.card,
    flexShrink: 0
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
    transition: "background 0.15s ease, color 0.15s ease"
  },
  segBtnOn: {
    background: "var(--dsw-alias-brand-primary-soft, rgba(90, 140, 255, 0.15))",
    color: NB_C.accent,
    fontWeight: 600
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
    userSelect: "none"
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
    transition: "background 0.15s ease, border-color 0.15s ease"
  },
  chipActive: {
    background: "var(--dsw-alias-brand-primary-soft, rgba(90, 140, 255, 0.15))",
    borderColor: NB_C.accent,
    color: NB_C.accent,
    fontWeight: 600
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
    whiteSpace: "nowrap"
  },
  diffChipActive: {
    color: NB_C.accent,
    borderColor: NB_C.accent,
    background: "var(--dsw-alias-brand-primary-soft, rgba(90, 140, 255, 0.15))",
    fontWeight: 600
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
    fontWeight: 600
  },
  catArrow: { marginLeft: "4px", opacity: 0.5, fontSize: "10px" },
  viewerWrap: { flex: 1, minHeight: 0, display: "flex", flexDirection: "column", gap: "6px" },
  codebar: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexShrink: 0,
    padding: "0 2px"
  },
  codeLang: {
    fontSize: "11px",
    lineHeight: "18px",
    padding: "1px 8px",
    borderRadius: "999px",
    background: NB_C.card,
    border: `1px solid ${NB_C.border}`,
    color: NB_C.muted,
    whiteSpace: "nowrap"
  },
  codeSize: { fontSize: "11.5px", color: NB_C.muted },
  viewer: {
    flex: 1,
    minHeight: 0,
    display: "flex",
    borderRadius: "12px",
    border: `1px solid ${NB_C.border}`,
    background: NB_C.inner,
    overflow: "auto"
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
    opacity: 0.7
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
    tabSize: 4
  },
  notice: { padding: "40px 20px", textAlign: "center", color: NB_C.muted, fontSize: "14px", alignSelf: "center", margin: "0 auto" },
  noticeError: { color: NB_C.err }
};
var CPP_EXTS = /* @__PURE__ */ new Set([".cpp", ".cc", ".cxx", ".c", ".h", ".hpp"]);
function NbCodeViewer({ code, ext }) {
  const highlighted = useMemo(() => {
    const e = String(ext || "").toLowerCase();
    if (CPP_EXTS.has(e)) return nbHighlight(code);
    if (e === ".java") return nbHighlightJava(code);
    if (e === ".py") return nbHighlightPython(code);
    return String(code || "").split(/\r\n|\r|\n/).map((line) => line ? [{ type: "text", text: line }] : []);
  }, [code, ext]);
  const extKey = String(ext || "").toLowerCase();
  const langLabel = CPP_EXTS.has(extKey) ? "C++" : extKey === ".java" ? "Java" : extKey === ".py" ? "Python" : extKey.replace(/^\./, "").toUpperCase() || "文本";
  return h(
    "div",
    { style: NBS.viewerWrap },
    h(
      "div",
      { style: NBS.codebar },
      h("span", { style: NBS.codeLang }, langLabel),
      h("span", { style: NBS.codeSize }, `${highlighted.length} 行`),
      h("span", { style: NBS.spacer }),
      h(QuestionCopyButton, { text: code, label: "复制代码" })
    ),
    h(
      "div",
      { style: NBS.viewer },
      h(
        "div",
        { style: NBS.gutter },
        highlighted.map((_, index) => h("div", { key: index }, String(index + 1)))
      ),
      h(
        "pre",
        { style: NBS.code },
        highlighted.map((tokens, index) => h(
          "div",
          { key: index },
          tokens.length === 0 ? " " : tokens.map((token, tokenIndex) => h("span", {
            key: tokenIndex,
            style: { color: NB_TOKEN_COLOR[token.type] || NB_C.text, fontStyle: token.type === "comment" ? "italic" : "normal" }
          }, token.text))
        ))
      )
    )
  );
}
function NotebookPage() {
  const [data, setData] = useState(null);
  const [siteSlug, setSiteSlug] = useState(() => {
    try {
      return localStorage.getItem(NB_SITE_KEY) || NB_SITE;
    } catch {
      return NB_SITE;
    }
  });
  const [sites, setSites] = useState([]);
  const [exporting, setExporting] = useState(false);
  const [selected, setSelected] = useState(() => {
    try {
      return localStorage.getItem(NB_SELECTED_KEY) || "";
    } catch {
      return "";
    }
  });
  const [filter, setFilter] = useState(() => {
    try {
      return localStorage.getItem(NB_DIFFICULTY_KEY) || "全部";
    } catch {
      return "全部";
    }
  });
  const [query, setQuery] = useState("");
  const [groupMode, setGroupMode] = useState(() => {
    try {
      return localStorage.getItem(NB_GROUP_KEY) === "tags" ? "tags" : "difficulty";
    } catch {
      return "difficulty";
    }
  });
  const [cat, setCat] = useState(null);
  const [code, setCode] = useState("");
  const [fileExt, setFileExt] = useState(".cpp");
  const [loadingList, setLoadingList] = useState(true);
  const [loadingFile, setLoadingFile] = useState(false);
  const [error, setError] = useState("");
  const [contentVersion, setContentVersion] = useState(0);
  const selectedRef = useRef("");
  selectedRef.current = selected;
  const metaRef = useRef(/* @__PURE__ */ new Map());
  const problems = useMemo(() => {
    const list = [];
    for (const group of data?.groups || []) {
      for (const entry of group.entries || []) {
        list.push({
          ...entry,
          difficulty: group.difficulty,
          tags: Array.isArray(entry.tags) ? entry.tags : [],
          path: `${entry.dirRel}/${entry.codeFile || "solution.cpp"}`
        });
      }
    }
    return list;
  }, [data]);
  const difficulties = useMemo(
    () => (data?.groups || []).map((g) => ({ name: g.difficulty, count: (g.entries || []).length })),
    [data]
  );
  const groupInfo = useMemo(() => {
    if (groupMode === "difficulty") return difficulties;
    if (!cat) {
      const counts2 = /* @__PURE__ */ new Map();
      for (const p of problems) {
        const c = nbCatOfTag(nbPrimaryTag(p));
        counts2.set(c, (counts2.get(c) || 0) + 1);
      }
      return [...NB_TAG_CATEGORIES.map((c) => c.name), "其他"].filter((name) => counts2.has(name)).map((name) => ({ name, count: counts2.get(name) }));
    }
    const counts = /* @__PURE__ */ new Map();
    for (const p of problems) {
      const pr = nbPrimaryTag(p);
      if (nbCatOfTag(pr) !== cat) continue;
      counts.set(pr, (counts.get(pr) || 0) + 1);
    }
    return [...counts.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "zh-Hans-CN"));
  }, [groupMode, cat, difficulties, problems]);
  const catTotal = useMemo(() => {
    if (groupMode !== "tags" || !cat) return problems.length;
    return problems.filter((p) => nbCatOfTag(nbPrimaryTag(p)) === cat).length;
  }, [groupMode, cat, problems]);
  const visible = useMemo(
    () => nbFilterProblems(problems, { filter, groupMode, cat, query }),
    [problems, filter, groupMode, cat, query]
  );
  useEffect(() => {
    try {
      localStorage.setItem(NB_DIFFICULTY_KEY, filter);
    } catch {
    }
  }, [filter]);
  useEffect(() => {
    try {
      localStorage.setItem(NB_GROUP_KEY, groupMode);
    } catch {
    }
  }, [groupMode]);
  const firstGroupRun = useRef(true);
  useEffect(() => {
    if (firstGroupRun.current) {
      firstGroupRun.current = false;
      return;
    }
    setFilter("全部");
    setCat(null);
  }, [groupMode]);
  const firstCatRun = useRef(true);
  useEffect(() => {
    if (firstCatRun.current) {
      firstCatRun.current = false;
      return;
    }
    setFilter("全部");
  }, [cat]);
  useEffect(() => {
    if (selected) {
      try {
        localStorage.setItem(NB_SELECTED_KEY, selected);
      } catch {
      }
    }
  }, [selected]);
  const loadSites = useCallback(async () => {
    try {
      const res = await apiFetch(`${QAPI}/sites`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) return;
      const list = Array.isArray(json.sites) ? json.sites : [];
      setSites(list);
      if (list.length) {
        setSiteSlug((current) => list.some((s) => s.slug === current) ? current : list[0].slug);
      }
    } catch {
    }
  }, []);
  useEffect(() => {
    loadSites();
  }, [loadSites]);
  const firstSiteRun = useRef(true);
  useEffect(() => {
    try {
      localStorage.setItem(NB_SITE_KEY, siteSlug);
    } catch {
    }
    if (firstSiteRun.current) {
      firstSiteRun.current = false;
      return;
    }
    setSelected("");
    setFilter("全部");
    setCat(null);
    setQuery("");
    metaRef.current = /* @__PURE__ */ new Map();
  }, [siteSlug]);
  const loadList = useCallback(async (keepSelection, silent) => {
    if (!silent) {
      setLoadingList(true);
      setError("");
    }
    try {
      const res = await apiFetch(`${QAPI}/notebook?site=${encodeURIComponent(siteSlug)}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || `笔记加载失败（${res.status}）。`);
      setData(json);
      const meta = /* @__PURE__ */ new Map();
      for (const group of json.groups || []) {
        for (const entry of group.entries || []) meta.set(entry.dirRel, `${entry.at}:${entry.title}`);
      }
      const previous = metaRef.current.get(selectedRef.current);
      if (previous !== void 0 && meta.get(selectedRef.current) !== previous) {
        setContentVersion((version) => version + 1);
      }
      metaRef.current = meta;
      if (!keepSelection) {
        const names = /* @__PURE__ */ new Set();
        for (const group of json.groups || []) {
          for (const entry of group.entries || []) names.add(`${entry.dirRel}/${entry.codeFile || "solution.cpp"}`);
        }
        const remembered = selectedRef.current;
        if (!names.has(remembered)) setSelected([...names][0] || "");
      }
    } catch (err) {
      if (!silent) setError(err instanceof Error ? err.message : String(err));
    } finally {
      if (!silent) setLoadingList(false);
    }
  }, [siteSlug]);
  useEffect(() => {
    loadList(false);
  }, [loadList]);
  useEffect(() => {
    if (!visible.some((item) => item.path === selectedRef.current)) {
      setSelected(visible[0]?.path || "");
    }
  }, [filter, visible]);
  useEffect(() => {
    if (typeof document === "undefined") return void 0;
    const tick = () => {
      if (document.visibilityState !== "visible") return;
      loadList(true, true);
    };
    const timer = setInterval(tick, 1e4);
    const onWake = () => tick();
    document.addEventListener("visibilitychange", onWake);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onWake);
    };
  }, [loadList]);
  useEffect(() => {
    if (!selected) {
      setCode("");
      return void 0;
    }
    let cancelled = false;
    setLoadingFile(true);
    setError("");
    apiFetch(`${QAPI}/entry?path=${encodeURIComponent(selected)}`, { cache: "no-store" }).then(async (res) => {
      const json = await res.json();
      if (cancelled) return;
      if (!res.ok || !json.ok) throw new Error(json.error || `代码加载失败（${res.status}）。`);
      setCode(json.content || "");
      setFileExt(json.ext || ".cpp");
    }).catch((err) => {
      if (!cancelled) {
        setCode("");
        setError(err instanceof Error ? err.message : String(err));
      }
    }).finally(() => {
      if (!cancelled) setLoadingFile(false);
    });
    return () => {
      cancelled = true;
    };
  }, [selected, contentVersion]);
  const onChipClick = (item) => {
    setSelected(item.path);
  };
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
      setTimeout(() => {
        try {
          URL.revokeObjectURL(href);
        } catch {
        }
      }, 1e3);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setExporting(false);
    }
  };
  const total = problems.length;
  return h(
    "div",
    { style: NBS.page },
    h(
      "div",
      { style: NBS.header, className: "dshq-nb-head" },
      h("h1", { style: NBS.title, className: "dshq-nb-title" }, "学习笔记"),
      sites.length ? h("select", {
        style: NBS.siteSelect,
        className: "dshq-nb-select",
        value: siteSlug,
        onChange: (e) => setSiteSlug(e.target.value),
        title: "切换网站笔记本",
        "aria-label": "选择网站笔记本"
      }, sites.map((s) => h("option", { key: s.slug, value: s.slug }, `${s.name}（${s.totals}）`))) : null,
      h(
        "div",
        { style: NBS.meta, className: "dshq-nb-meta" },
        data ? `${visible.length}/${total} 题 · ${data.site?.name ? data.site.name + " · " : ""}${data.rootLabel || "~/.dsh/question-notebooks"}` : "正在读取笔记…"
      ),
      h("div", { style: NBS.spacer }),
      h("input", {
        style: NBS.search,
        className: "dshq-nb-search",
        type: "search",
        placeholder: "搜索题目 / 知识点",
        value: query,
        onChange: (e) => setQuery(e.target.value),
        "aria-label": "搜索题目或知识点"
      }),
      h(
        "div",
        { style: NBS.seg, role: "tablist", "aria-label": "分组方式" },
        h("button", {
          style: { ...NBS.segBtn, ...groupMode === "difficulty" ? NBS.segBtnOn : null },
          className: "dshq-tab",
          onClick: () => setGroupMode("difficulty"),
          title: "按难度分组浏览"
        }, "按难度"),
        h("button", {
          style: { ...NBS.segBtn, ...groupMode === "tags" ? NBS.segBtnOn : null },
          className: "dshq-tab",
          onClick: () => setGroupMode("tags"),
          title: "按知识点分组浏览（每题按主知识点归入一个大类/小类，不会重复出现）"
        }, "按知识点")
      ),
      h("button", {
        style: NBS.refresh,
        onClick: exportNotebook,
        disabled: exporting || !total,
        title: "把当前网站的全部笔记导出为一个 Markdown 文件"
      }, exporting ? "导出中…" : "导出 Markdown"),
      h("button", {
        style: NBS.refresh,
        onClick: () => {
          loadSites();
          loadList(true);
        },
        disabled: loadingList,
        title: "重新扫描笔记本"
      }, loadingList ? "刷新中…" : "↻ 刷新")
    ),
    h(
      "div",
      { style: NBS.chipBar },
      groupMode === "tags" && cat ? h("button", {
        style: NBS.backChip,
        onClick: () => setCat(null),
        title: "返回大类选择"
      }, "← 返回大类") : null,
      h("button", {
        style: { ...NBS.diffChip, ...filter === "全部" ? NBS.diffChipActive : null },
        onClick: () => setFilter("全部"),
        title: groupMode === "tags" && cat ? `「${cat}」下的全部题目` : "全部题目"
      }, "全部", h("span", { style: NBS.diffChipCount }, groupMode === "tags" && cat ? catTotal : total)),
      groupInfo.map(({ name, count }) => h(
        "button",
        {
          key: name,
          style: { ...NBS.diffChip, ...filter === name ? NBS.diffChipActive : null },
          onClick: () => groupMode === "tags" && !cat ? setCat(name) : setFilter(name),
          title: groupMode === "tags" ? cat ? "知识点" : `展开「${name}」大类的小类` : "难度"
        },
        name,
        h("span", { style: NBS.diffChipCount }, count),
        groupMode === "tags" && !cat ? h("span", { style: NBS.catArrow }, "▸") : null
      ))
    ),
    // 题目表格（与刷题页同款）：点行进入题目界面
    h(
      "div",
      { className: "dq-vars" },
      h(
        "div",
        { style: { overflowX: "auto" } },
        h(
          "table",
          { className: "dq-table" },
          h("thead", null, h(
            "tr",
            null,
            h("th", null, "题目"),
            h("th", null, "难度"),
            h("th", null, "标签"),
            h("th", null, "日期"),
            h("th", null, "结果")
          )),
          h("tbody", null, visible.map((item) => h(
            "tr",
            {
              key: item.path,
              className: selected === item.path ? "is-active" : void 0,
              onClick: () => onChipClick(item),
              title: `${item.difficulty}${item.tags.length ? " · " + item.tags.join("、") : ""}${item.passed ? " · " + item.passed : ""}`
            },
            h("td", null, item.title || "（未命名）"),
            h("td", null, h("span", { className: "dq-badge" }, item.difficulty || "—")),
            h("td", { style: { color: "var(--dq-text-3)", fontSize: 12 } }, item.tags.slice(0, 3).join(" / ") || "—"),
            h("td", { style: { whiteSpace: "nowrap", color: "var(--dq-text-2)" } }, item.date || "—"),
            h(
              "td",
              { style: { whiteSpace: "nowrap" } },
              h("span", { className: "dq-badge" }, item.passed || (item.verify && !item.verify.skipped ? item.verify.ok ? "编译通过" : "编译未过" : "—"))
            )
          )))
        )
      ),
      !loadingList && visible.length === 0 && !error ? h(
        "div",
        { style: NBS.meta },
        total === 0 ? "还没有记录" : query.trim() ? "没有匹配的题目" : groupMode === "tags" ? "这个知识点下还没有题目" : "这个难度下还没有题目"
      ) : null
    ),
    error ? h("div", { style: { ...NBS.notice, ...NBS.noticeError } }, error) : loadingFile ? h("div", { style: NBS.notice }, "正在读取代码…") : selected && code ? h(NbCodeViewer, { code, ext: fileExt }) : h(
      "div",
      { className: "dq-empty-state", style: { margin: "auto" } },
      total === 0 ? "笔记本还是空的：在「刷题」里选好网站和难度、点开始刷题，她解完会自动记到这里。" : "选一道题查看代码。"
    )
  );
}
var SELF_LIST_URL = `${QAPI}/self/list`;
var SELF_FILE_URL = `${QAPI}/self/file`;
var SELF_SELECTED_KEY = "cpp-competition:selected";
var SELF_DIFFICULTY_KEY = "cpp-competition:difficulty";
function SelfNotePage() {
  const [problems, setProblems] = useState([]);
  const [rootDir, setRootDir] = useState("");
  const [configured, setConfigured] = useState(true);
  const [rootExists, setRootExists] = useState(true);
  const [difficulties, setDifficulties] = useState([]);
  const [selected, setSelected] = useState(() => {
    try {
      return localStorage.getItem(SELF_SELECTED_KEY) || "";
    } catch {
      return "";
    }
  });
  const [difficulty, setDifficulty] = useState(() => {
    try {
      return localStorage.getItem(SELF_DIFFICULTY_KEY) || "全部";
    } catch {
      return "全部";
    }
  });
  const [code, setCode] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [loadingFile, setLoadingFile] = useState(false);
  const [error, setError] = useState("");
  const [contentVersion, setContentVersion] = useState(0);
  const selectedRef = useRef("");
  selectedRef.current = selected;
  const metaRef = useRef(/* @__PURE__ */ new Map());
  useEffect(() => {
    try {
      localStorage.setItem(SELF_DIFFICULTY_KEY, difficulty);
    } catch {
    }
  }, [difficulty]);
  useEffect(() => {
    if (selected) {
      try {
        localStorage.setItem(SELF_SELECTED_KEY, selected);
      } catch {
      }
    }
  }, [selected]);
  const visible = useMemo(
    () => difficulty === "全部" ? problems : problems.filter((item) => (item.difficulty || "未分类") === difficulty),
    [problems, difficulty]
  );
  useEffect(() => {
    if (!visible.some((item) => item.path === selectedRef.current)) {
      setSelected(visible[0]?.path || "");
    }
  }, [difficulty, visible]);
  const loadList = useCallback(async (keepSelection, silent) => {
    if (!silent) {
      setLoadingList(true);
      setError("");
    }
    try {
      const res = await apiFetch(SELF_LIST_URL, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || `题库加载失败（${res.status}）。`);
      const list = data.problems || [];
      setProblems(list);
      setConfigured(data.configured !== false);
      setRootExists(data.exists !== false);
      setRootDir(data.rootLabel || "");
      setDifficulties((Array.isArray(data.difficulties) ? data.difficulties : []).map((entry) => typeof entry === "string" ? { name: entry, count: 0 } : entry).filter((entry) => entry && typeof entry.name === "string"));
      const names = list.map((item) => item.path);
      let next = keepSelection ? selectedRef.current : selectedRef.current;
      if (!names.includes(next)) next = names[0] || "";
      setSelected(next);
      if (names.length === 0) setCode("");
      const meta = new Map(list.map((item) => [item.path, `${item.size}:${item.modified}`]));
      const previous = metaRef.current.get(selectedRef.current);
      if (previous !== void 0 && meta.get(selectedRef.current) !== previous) {
        setContentVersion((version) => version + 1);
      }
      metaRef.current = meta;
    } catch (err) {
      if (!silent) setError(err instanceof Error ? err.message : String(err));
    } finally {
      if (!silent) setLoadingList(false);
    }
  }, []);
  useEffect(() => {
    loadList(false);
  }, [loadList]);
  useEffect(() => {
    if (typeof document === "undefined") return void 0;
    const tick = () => {
      if (document.visibilityState !== "visible") return;
      loadList(true, true);
    };
    const timer = setInterval(tick, 1e4);
    const onWake = () => tick();
    document.addEventListener("visibilitychange", onWake);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onWake);
    };
  }, [loadList]);
  useEffect(() => {
    if (!selected) {
      setCode("");
      return void 0;
    }
    let cancelled = false;
    setLoadingFile(true);
    setError("");
    apiFetch(`${SELF_FILE_URL}?path=${encodeURIComponent(selected)}`, { cache: "no-store" }).then(async (res) => {
      const data = await res.json();
      if (cancelled) return;
      if (!res.ok || !data.ok) throw new Error(data.error || `代码加载失败（${res.status}）。`);
      setCode(data.content || "");
    }).catch((err) => {
      if (!cancelled) {
        setCode("");
        setError(err instanceof Error ? err.message : String(err));
      }
    }).finally(() => {
      if (!cancelled) setLoadingFile(false);
    });
    return () => {
      cancelled = true;
    };
  }, [selected, contentVersion]);
  const onChipClick = (item) => {
    setSelected(item.path);
  };
  if (!configured) {
    return h(
      "div",
      { style: NBS.page },
      h(
        "div",
        { style: NBS.header, className: "dshq-nb-head" },
        h("h1", { style: NBS.title, className: "dshq-nb-title" }, "自刷笔记"),
        h("div", { style: NBS.meta, className: "dshq-nb-meta" }, "未配置刷题目录"),
        h("div", { style: NBS.spacer }),
        h("button", {
          style: NBS.refresh,
          onClick: () => loadList(true),
          disabled: loadingList
        }, loadingList ? "检查中…" : "重新检查")
      ),
      h(
        "div",
        { className: "dq-empty-state", style: { margin: "auto" } },
        "未配置自刷笔记目录。请到 设置 → 刷题 → 高级设置 填写本地刷题文件夹，或设置环境变量 DSH_CPP_DIR。"
      ),
      error ? h("div", { style: { ...NBS.notice, ...NBS.noticeError } }, error) : null
    );
  }
  return h(
    "div",
    { style: NBS.page },
    h(
      "div",
      { style: NBS.header, className: "dshq-nb-head" },
      h("h1", { style: NBS.title, className: "dshq-nb-title" }, "自刷笔记"),
      h(
        "div",
        { style: NBS.meta, className: "dshq-nb-meta" },
        !rootExists ? `${rootDir || "刷题目录"}不存在，请检查设置` : rootDir ? `${visible.length}/${problems.length} 题 · ${rootDir}` : "正在读取题库…"
      ),
      h("div", { style: NBS.spacer }),
      h("button", {
        style: NBS.refresh,
        onClick: () => loadList(true),
        disabled: loadingList,
        title: "重新扫描刷题文件夹"
      }, loadingList ? "刷新中…" : "↻ 刷新")
    ),
    h(
      "div",
      { style: NBS.chipBar },
      h("button", {
        style: { ...NBS.diffChip, ...difficulty === "全部" ? NBS.diffChipActive : null },
        onClick: () => setDifficulty("全部")
      }, "全部", h("span", { style: NBS.diffChipCount }, problems.length)),
      difficulties.map(({ name, count }) => h("button", {
        key: name,
        style: { ...NBS.diffChip, ...difficulty === name ? NBS.diffChipActive : null },
        onClick: () => setDifficulty(name)
      }, name, h("span", { style: NBS.diffChipCount }, count)))
    ),
    // 题目表格（与刷题页同款）：点行进入题目界面
    h(
      "div",
      { className: "dq-vars" },
      h(
        "div",
        { style: { overflowX: "auto" } },
        h(
          "table",
          { className: "dq-table" },
          h("thead", null, h(
            "tr",
            null,
            h("th", null, "题目"),
            h("th", null, "难度"),
            h("th", null, "修改时间"),
            h("th", null, "大小")
          )),
          h("tbody", null, visible.map((item) => h(
            "tr",
            {
              key: item.path,
              className: selected === item.path ? "is-active" : void 0,
              onClick: () => onChipClick(item),
              title: item.path
            },
            h("td", null, item.name || "（未命名）"),
            h("td", null, h("span", { className: "dq-badge" }, item.difficulty || "未分类")),
            h("td", { style: { whiteSpace: "nowrap", color: "var(--dq-text-2)" } }, String(item.modified || "").slice(0, 10) || "—"),
            h("td", { style: { whiteSpace: "nowrap", color: "var(--dq-text-2)" } }, item.size != null ? `${Math.max(1, Math.round(item.size / 1024))} KB` : "—")
          )))
        )
      ),
      !loadingList && visible.length === 0 && !error ? h("div", { style: NBS.meta }, problems.length === 0 ? "没扫到 C++ 文件" : "这个难度下还没有题目") : null
    ),
    error ? h("div", { style: { ...NBS.notice, ...NBS.noticeError } }, error) : loadingFile ? h("div", { style: NBS.notice }, "正在读取代码…") : selected && code ? h(NbCodeViewer, { code, ext: ".cpp" }) : h(
      "div",
      { className: "dq-empty-state", style: { margin: "auto" } },
      !rootExists ? `目录不存在：${rootDir || "（未设置）"}，请到 设置 → 刷题 → 高级设置 检查。` : problems.length === 0 ? "题库是空的：往刷题文件夹里放 .cpp 文件后点刷新。" : "选一道题查看代码。"
    )
  );
}
var BANK_SITE_KEY = "dsh-question:bank:site";
var BANK_PID_KEY = "dsh-question:bank:pid";
var bankCodeKey = (site, pid) => `dsh-question:bank:code:${site}:${pid}`;
var LUOGU_DIFFS = [
  { id: 0, label: "暂无评定" },
  { id: 1, label: "入门" },
  { id: 2, label: "普及−" },
  { id: 3, label: "普及/提高−" },
  { id: 4, label: "普及+/提高" },
  { id: 5, label: "提高+/省选−" },
  { id: 6, label: "省选/NOI−" },
  { id: 7, label: "NOI/NOI+/CTSC" },
  { id: 8, label: "CTSC/集训队" }
];
var LANQIAO_LEVELS = ["LV0", "LV1", "LV2", "LV3", "LV4", "LV5", "LV6", "LV7", "LV8", "LV9", "LV10", "LV11", "LV12", "LV13", "LV14", "LV15"];
var bankLevelOf = (p) => String(p?.difficulty || "").trim() || "未分难度";
var latexToPlain = (text) => {
  let s = String(text ?? "");
  if (!s) return s;
  const sup = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", n: "ⁿ", i: "ⁱ", "+": "⁺", "-": "⁻" };
  const greek = {
    alpha: "α",
    beta: "β",
    gamma: "γ",
    delta: "δ",
    epsilon: "ε",
    theta: "θ",
    lambda: "λ",
    mu: "μ",
    pi: "π",
    sigma: "σ",
    phi: "φ",
    omega: "ω",
    Alpha: "Α",
    Beta: "Β",
    Gamma: "Γ",
    Delta: "Δ",
    Pi: "Π",
    Sigma: "Σ",
    Omega: "Ω"
  };
  s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2");
  s = s.replace(/\\sqrt\{([^{}]*)\}/g, "√$1");
  s = s.replace(/\\(?:text|mathrm|mathbf|mathbb|operatorname)\{([^{}]*)\}/g, "$1");
  s = s.replace(/\^\{([^{}]*)\}/g, "^$1").replace(/_\{([^{}]*)\}/g, "_$1");
  s = s.replace(/\^([0-9ni+-])(?![0-9a-zA-Z])/g, (m, c) => sup[c] ?? m);
  s = s.replace(/\\leq\b/g, "≤").replace(/\\geq\b/g, "≥").replace(/\\neq\b/g, "≠").replace(/\\ne\b/g, "≠").replace(/\\times\b/g, "×").replace(/\\cdot\b/g, "·").replace(/\\div\b/g, "÷").replace(/\\pm\b/g, "±");
  s = s.replace(/\\([a-zA-Z]+)/g, (m, name) => name in greek ? greek[name] : m);
  s = s.replace(/\\[,;:!]/g, " ").replace(/\\ /g, " ").replace(/\\quad|\\qquad/g, " ").replace(/\\\\/g, "\n");
  s = s.replace(/\\([%&_#$ {}])/g, "$1");
  s = s.replace(/\$\$/g, "").replace(/\$/g, "");
  s = s.replace(/\\(?:left|right|displaystyle|limits|big|Big|bigg)\b/g, "");
  s = s.replace(/\\([a-zA-Z]+)/g, "$1").replace(/[{}]/g, "");
  s = s.replace(/^\s{0,3}#{1,6}\s+/gm, "");
  return s;
};
var bankStatementClean = (text) => {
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
var MARKDOWN_IMAGE_RE = /!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g;
var BARE_IMAGE_RE = /(?:图片链接|配图|题图)[\s:：]*\((https?:\/\/[^)\s]+)\)/g;
var bankStatementSegments = (text) => {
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
var bankImageSrc = (url) => `/dsh-question/api/bank/image?url=${encodeURIComponent(url)}`;
function BankImage({ url, alt }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return h(
      "a",
      { href: url, target: "_blank", rel: "noreferrer", style: { color: "var(--dq-link, #6ea8ff)", fontSize: 13 } },
      `🖼️ 配图加载失败，点此在新标签打开${alt ? `（${alt}）` : ""}`
    );
  }
  return h("img", {
    src: bankImageSrc(url),
    alt,
    title: alt || url,
    onError: () => setFailed(true),
    style: { maxWidth: "100%", maxHeight: 460, borderRadius: 8, background: "rgba(255,255,255,.92)", padding: 6, display: "block", margin: "10px 0" }
  });
}
function BankStatementView({ statement }) {
  const segs = bankStatementSegments(statement);
  if (!segs.length) return h("pre", { style: bankPre }, "（题面缺失）");
  return segs.map((seg, i) => seg.type === "image" ? h(BankImage, { key: i, url: seg.url, alt: seg.alt }) : h("pre", { key: i, style: bankPre }, seg.value || " "));
}
function slowFetch(url, options, ms = 10 * 60 * 1e3) {
  const opts = options || {};
  const signal = opts.signal || (typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(ms) : void 0);
  return fetch(url, { ...opts, signal });
}
var bankPre = { whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "inherit", margin: 0, lineHeight: 1.75, fontSize: 14.5 };
var helpSegments = (text) => {
  const raw = String(text ?? "");
  const out = [];
  const re = /```([a-zA-Z0-9+#_]*)\r?\n?([\s\S]*?)```/g;
  let last = 0, m;
  while (m = re.exec(raw)) {
    if (m.index > last) out.push({ type: "text", content: raw.slice(last, m.index) });
    out.push({ type: "code", lang: m[1] || "", content: m[2].replace(/\r/g, "").replace(/\n$/, "") });
    last = re.lastIndex;
  }
  if (last < raw.length) out.push({ type: "text", content: raw.slice(last) });
  if (!out.length) out.push({ type: "text", content: raw });
  return out;
};
var helpInline = (line) => {
  const parts = String(line).split(/(`[^`\n]+`)/g).filter(Boolean);
  return parts.map((p, i) => p.length > 2 && p.startsWith("`") && p.endsWith("`") ? h("code", { key: i, className: "dq-help-inline" }, p.slice(1, -1)) : p);
};
function HelpMessageBody({ text }) {
  const segs = helpSegments(text);
  return segs.map((seg, j) => seg.type === "code" ? h(
    "div",
    { key: j, className: "dq-help-codebox" },
    h(
      "div",
      { className: "dq-help-codehead" },
      h("span", { className: "dq-help-codelang" }, seg.lang || "代码"),
      h("span", { className: "dq-spacer" }),
      h(QuestionCopyButton, { text: seg.content, label: "复制" })
    ),
    h("pre", { className: "dq-help-code" }, seg.content)
  ) : h(
    "pre",
    { key: j, style: bankPre },
    String(seg.content).split("\n").map((line, k) => {
      const hm = line.match(/^\s*#{1,6}\s+(.*)/);
      return h("div", {
        key: k,
        style: hm ? { fontWeight: 700, color: "var(--dq-text)", marginTop: k ? 6 : 0 } : void 0
      }, helpInline(hm ? hm[1] : line || " "));
    })
  ));
}
var bankSamplePre = {
  whiteSpace: "pre-wrap",
  wordBreak: "break-all",
  margin: 0,
  fontSize: 12,
  lineHeight: 1.55,
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  background: "rgba(127,127,127,.08)",
  border: "1px solid var(--dsw-alias-border-l2)",
  borderRadius: 8,
  padding: "7px 10px"
};
var bankCasePass = { color: "var(--dsw-alias-state-success-primary,#2ea121)", borderColor: "rgba(46,161,33,.45)" };
var bankCaseFail = { color: "var(--dsw-alias-state-error-primary,#dc5050)", borderColor: "rgba(220,80,80,.45)" };
var IDE_LANGUAGES = ["C++17", "C++20", "Python 3", "Java"];
var IDE_KEYWORDS = {
  cpp: new Set("auto break case catch char class const constexpr continue default delete do double else enum false float for friend if inline int long namespace new nullptr operator private protected public return short signed sizeof static struct switch template this throw true try typedef typename union unsigned using virtual void volatile while".split(" ")),
  java: new Set("abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient true false try void volatile while".split(" ")),
  python: new Set("and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield match case".split(" "))
};
var IDE_TYPES = new Set("bool string string_view vector map set unordered_map unordered_set pair tuple stack queue deque list dict self String System Integer Boolean Object Scanner PrintWriter ArrayList HashMap".split(" "));
function ideTokenize(code, language) {
  const lang = language === "Java" ? "java" : language === "Python 3" ? "python" : "cpp";
  const keywords = IDE_KEYWORDS[lang] || IDE_KEYWORDS.cpp;
  const state = { block: false };
  return String(code ?? "").split(/\r\n|\r|\n/).map((line) => {
    const out = [];
    const push = (k, t) => {
      if (t) out.push({ k, t });
    };
    let i = 0;
    while (i < line.length) {
      if (state.block) {
        const end = line.indexOf("*/", i);
        if (end < 0) {
          push("com", line.slice(i));
          i = line.length;
        } else {
          push("com", line.slice(i, end + 2));
          i = end + 2;
          state.block = false;
        }
        continue;
      }
      const ch = line[i];
      if (ch === "/" && line[i + 1] === "/") {
        push("com", line.slice(i));
        break;
      }
      if (ch === "/" && line[i + 1] === "*") {
        const end = line.indexOf("*/", i + 2);
        if (end < 0) {
          push("com", line.slice(i));
          i = line.length;
          state.block = true;
        } else {
          push("com", line.slice(i, end + 2));
          i = end + 2;
        }
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") {
        let j = i + 1;
        while (j < line.length) {
          if (line[j] === "\\") {
            j += 2;
            continue;
          }
          if (line[j] === ch) {
            j += 1;
            break;
          }
          j += 1;
        }
        push("str", line.slice(i, j));
        i = j;
        continue;
      }
      if (/\d/.test(ch)) {
        let j = i + 1;
        while (j < line.length && /[\w.]/.test(line[j])) j += 1;
        push("num", line.slice(i, j));
        i = j;
        continue;
      }
      if (/[A-Za-z_$]/.test(ch)) {
        let j = i + 1;
        while (j < line.length && /[\w$]/.test(line[j])) j += 1;
        const word = line.slice(i, j);
        push(keywords.has(word) ? "kw" : IDE_TYPES.has(word) ? "type" : "txt", word);
        i = j;
        continue;
      }
      push("op", ch);
      i += 1;
    }
    return out;
  });
}
var IDE_TEMPLATES = {
  "C++17": '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n  int a, b;\n  cin >> a >> b;\n  cout << a + b << "\\n";\n  return 0;\n}\n',
  "Python 3": 'import sys\n\ndef main():\n    a, b = map(int, sys.stdin.read().split()[:2])\n    print(a + b)\n\nif __name__ == "__main__":\n    main()\n',
  Java: "import java.util.*;\n\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int a = sc.nextInt(), b = sc.nextInt();\n    System.out.println(a + b);\n  }\n}\n"
};
var IDE_FRAMEWORKS = {
  // C++ 竞赛框架：Allman 风格（大括号独占一行），{ 后空一行留给代码
  // 空行带 4 格缩进空格：textarea 光标无法停在真空行的非 0 列，带空格才能与 return 对齐
  "C++17": "#include<bits/stdc++.h>\nusing namespace std;\n\nint main()\n{\n    \n    return 0;\n}\n",
  "C++20": "#include<bits/stdc++.h>\nusing namespace std;\n\nint main()\n{\n    \n    return 0;\n}\n",
  "Python 3": 'import sys\n\ndef main():\n    pass\n\nif __name__ == "__main__":\n    main()\n',
  Java: "import java.util.*;\n\npublic class Main {\n  public static void main(String[] args) {\n    \n  }\n}\n"
};
var codeFramework = (language) => IDE_FRAMEWORKS[language] || IDE_FRAMEWORKS["C++17"];
var IDE_FONT_KEY = "dsh-question:ide:fontsize";
var clampIdeFont = (n) => Math.max(11, Math.min(24, n));
function createCodeHistory(initial) {
  let stack = [String(initial ?? "")];
  let idx = 0;
  const trim = () => {
    if (stack.length > 600) {
      stack = stack.slice(stack.length - 600);
      idx = stack.length - 1;
    }
  };
  return {
    get value() {
      return stack[idx];
    },
    get canUndo() {
      return idx > 0;
    },
    get canRedo() {
      return idx < stack.length - 1;
    },
    commit(text) {
      text = String(text ?? "");
      if (stack[idx] === text) return false;
      if (idx < stack.length - 1) stack = stack.slice(0, idx + 1);
      stack.push(text);
      idx = stack.length - 1;
      trim();
      return true;
    },
    undo() {
      if (idx > 0) idx -= 1;
      return stack[idx];
    },
    redo() {
      if (idx < stack.length - 1) idx += 1;
      return stack[idx];
    },
    sync(text) {
      text = String(text ?? "");
      if (stack[idx] === text) return false;
      if (idx < stack.length - 1) stack = stack.slice(0, idx + 1);
      stack.push(text);
      idx = stack.length - 1;
      trim();
      return true;
    }
  };
}
var blankLineCaretCol = (value, pos) => {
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
  const histRef = useRef(null);
  if (!histRef.current) histRef.current = createCodeHistory(value);
  const commit = (text) => {
    const norm = String(text ?? "").replace(/\r\n?/g, "\n");
    histRef.current.commit(norm);
    onChange(norm);
  };
  const undo = () => {
    onChange(histRef.current.undo());
  };
  const redo = () => {
    onChange(histRef.current.redo());
  };
  useEffect(() => {
    histRef.current.sync(value);
    if (taRef.current) {
      const ta = taRef.current;
      if (preRef.current) {
        preRef.current.scrollTop = ta.scrollTop;
        preRef.current.scrollLeft = ta.scrollLeft;
      }
      if (gutterRef.current) gutterRef.current.scrollTop = ta.scrollTop;
    }
  }, [value]);
  const [fontSize, setFontSize] = useState(() => {
    try {
      return clampIdeFont(parseInt(localStorage.getItem(IDE_FONT_KEY), 10) || 13);
    } catch {
      return 13;
    }
  });
  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return void 0;
    const onWheel = (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      setFontSize((f) => {
        const next = clampIdeFont(f + (e.deltaY < 0 ? 1 : -1));
        try {
          localStorage.setItem(IDE_FONT_KEY, String(next));
        } catch {
        }
        return next;
      });
    };
    ta.addEventListener("wheel", onWheel, { passive: false });
    return () => ta.removeEventListener("wheel", onWheel);
  }, []);
  const lineHeight = Math.max(16, Math.round(fontSize * 21 / 13));
  const gutterW = Math.max(44, Math.min(64, Math.round(fontSize * 2.2) + 12));
  const ideVars = {
    "--dq-ide-fs": `${fontSize}px`,
    "--dq-ide-lh": `${lineHeight}px`,
    "--dq-ide-gutter-fs": `${Math.max(10, fontSize - 1)}px`,
    "--dq-ide-gw": `${gutterW}px`
  };
  const syncScroll = () => {
    const ta = taRef.current;
    if (!ta) return;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) gutterRef.current.scrollTop = ta.scrollTop;
  };
  const onEditorClick = () => {
    const ta = taRef.current;
    if (!ta || ta.selectionStart !== ta.selectionEnd) return;
    const target = blankLineCaretCol(ta.value, ta.selectionStart);
    if (target != null && target !== ta.selectionStart) {
      try {
        ta.setSelectionRange(target, target);
      } catch {
      }
    }
  };
  const applyEdit = (text, caret, caretEnd = caret) => {
    commit(text);
    const focus = () => {
      const ta = taRef.current;
      if (!ta) return;
      ta.focus();
      try {
        ta.setSelectionRange(caret, caretEnd);
      } catch {
      }
    };
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(focus);
    else setTimeout(focus, 0);
  };
  const PAIRS = { "(": ")", "[": "]", "{": "}", "<": ">", '"': '"', "'": "'", "`": "`" };
  const CLOSERS = { ")": "(", "]": "[", "}": "{", ">": "<", '"': '"', "'": "'", "`": "`" };
  const handleKey = (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key === "Enter") {
      e.preventDefault();
      onRun && onRun();
      return;
    }
    if (mod && String(e.key).toLowerCase() === "s") {
      e.preventDefault();
      onSave && onSave();
      return;
    }
    if (mod && String(e.key).toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
      return;
    }
    if (mod && String(e.key).toLowerCase() === "y") {
      e.preventDefault();
      redo();
      return;
    }
    const ta = e.target;
    const cur = typeof ta.value === "string" ? ta.value : value;
    const { selectionStart: start, selectionEnd: end } = ta;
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
        const removed = end - lineStart - dedented.length;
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
    if (start === end && CLOSERS[e.key] && cur.slice(start, start + 1) === e.key) {
      e.preventDefault();
      applyEdit(cur, start + 1);
      return;
    }
    const closer = PAIRS[e.key];
    if (closer && e.key.length === 1) {
      if (e.key === "<") {
        const lineStart = cur.lastIndexOf("\n", start - 1) + 1;
        const isInclude = /^\s*#\s*(?:include|import)\s*$/.test(cur.slice(lineStart, start));
        if (!isInclude) return;
      }
      if (closer === e.key) {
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
    if (e.key === "}" && start === end && cur.slice(start, start + 1) === "}") {
      const lineStart = cur.lastIndexOf("\n", start - 1) + 1;
      if (start > lineStart && /^[ \t]*$/.test(cur.slice(lineStart, start))) {
        let depth = 0, found = -1;
        for (let i = start - 1; i >= 0; i--) {
          const ch = cur[i];
          if (ch === "{") {
            if (depth === 0) {
              found = i;
              break;
            }
            depth--;
          } else if (ch === "}") depth++;
        }
        if (found >= 0) {
          const openLineStart = cur.lastIndexOf("\n", found - 1) + 1;
          const openIndent = (cur.slice(openLineStart, found + 1).match(/^[ \t]*/) || [""])[0];
          applyEdit(cur.slice(0, lineStart) + openIndent + cur.slice(start), lineStart + openIndent.length);
          return;
        }
      }
    }
    if (e.key === "Delete" && !e.shiftKey) {
      if (start !== end) {
        e.preventDefault();
        applyEdit(cur.slice(0, start) + cur.slice(end), start);
      } else if (start < cur.length) {
        e.preventDefault();
        applyEdit(cur.slice(0, start) + cur.slice(start + 1), start);
      }
      return;
    }
    if (e.key === "Backspace") {
      if (start !== end) {
        e.preventDefault();
        applyEdit(cur.slice(0, start) + cur.slice(end), start);
        return;
      }
      if (start === 0) return;
      if (PAIRS[cur.slice(start - 1, start)] === cur.slice(start, start + 1)) {
        e.preventDefault();
        applyEdit(cur.slice(0, start - 1) + cur.slice(start + 1), start - 1);
        return;
      }
      e.preventDefault();
      applyEdit(cur.slice(0, start - 1) + cur.slice(start), start - 1);
    }
  };
  const wrapStyle = { ...ideVars, ...grow ? { flex: "1 1 auto", minHeight: height } : { height } };
  return h(
    "div",
    { className: "dq-ide-wrap", style: wrapStyle },
    h(
      "div",
      { className: "dq-ide-gutter", ref: gutterRef, "aria-hidden": "true" },
      lines.map((_, i) => h("div", { key: i }, String(i + 1)))
    ),
    h(
      "pre",
      { className: "dq-ide-hl", ref: preRef, "aria-hidden": "true" },
      lines.map((line, i) => h(
        "div",
        { key: i },
        line.length ? line.map((t, j) => h("span", { key: j, className: t.k === "txt" ? "" : "tok-" + t.k }, t.t)) : h("span", null, "​")
      ))
    ),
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
      onKeyDown: handleKey
    })
  );
}
function CodePlayground({ onBack }) {
  useQuestionStyleOnce();
  const [language, setLanguage] = useState(() => {
    try {
      const saved = localStorage.getItem("dsh-question:ide:lang");
      return IDE_LANGUAGES.includes(saved) ? saved : "C++17";
    } catch {
      return "C++17";
    }
  });
  const [code, setCode] = useState(() => {
    try {
      return localStorage.getItem("dsh-question:ide:code") || IDE_TEMPLATES["C++17"];
    } catch {
      return IDE_TEMPLATES["C++17"];
    }
  });
  const [input, setInput] = useState("1 2\n");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState(null);
  const changeLanguage = (next) => {
    setLanguage(next);
    try {
      localStorage.setItem("dsh-question:ide:lang", next);
    } catch {
    }
    const old = IDE_TEMPLATES[language];
    if (code.trim() === old || !code.trim()) {
      setCode(IDE_TEMPLATES[next] || "");
      try {
        localStorage.setItem("dsh-question:ide:code", IDE_TEMPLATES[next] || "");
      } catch {
      }
    }
  };
  const changeCode = (next) => {
    setCode(next);
    try {
      localStorage.setItem("dsh-question:ide:code", next);
    } catch {
    }
  };
  const generateFramework = () => {
    const fw = codeFramework(language);
    changeCode(fw);
    setErr("");
  };
  const run = async () => {
    if (busy) return;
    setBusy(true);
    setErr("");
    setResult(null);
    try {
      const r = await slowFetch(`${QAPI}/bank/run`, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
        body: JSON.stringify({ code, language, input })
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
      setResult(j);
    } catch (e) {
      setErr(`运行失败：${e.message}`);
    } finally {
      setBusy(false);
    }
  };
  return h(
    "div",
    { className: "dq", style: { maxWidth: 1180 } },
    h(
      "div",
      { className: "dq-row", style: { alignItems: "center" } },
      h("button", { className: "dq-btn dq-btn2", onClick: onBack }, "← 返回题库"),
      h("h2", { className: "dq-title", style: { fontSize: 17, margin: 0 } }, "代码编译器"),
      h("span", { className: "dq-spacer" }),
      h("span", { className: "dq-hint" }, "本地编译运行 · 代码只存在浏览器本地")
    ),
    err ? h("div", { className: "dq-err" }, err) : null,
    h(
      "div",
      { className: "dq-card", style: { gap: 10 } },
      h(
        "div",
        { className: "dq-ide-bar" },
        h("span", { className: "dq-label" }, "语言"),
        IDE_LANGUAGES.map((item) => h("button", {
          key: item,
          className: `dq-chip${language === item ? " dq-on" : ""}`,
          onClick: () => changeLanguage(item)
        }, item)),
        h("span", { className: "dq-spacer" }),
        h("button", { className: "dq-btn dq-btn2", onClick: generateFramework, disabled: busy, title: "填入当前语言的竞赛代码基本框架" }, "框架生成"),
        h("button", { className: "dq-btn", onClick: run, disabled: busy }, busy ? "运行中…" : "运行  Ctrl+Enter")
      ),
      h(CodeEditor, { value: code, onChange: changeCode, language, onRun: run, height: 420 })
    ),
    h(
      "div",
      { className: "dq-card", style: { gap: 8 } },
      h(
        "div",
        { className: "dq-row" },
        h("span", { className: "dq-label" }, "标准输入（stdin）"),
        h("span", { className: "dq-spacer" }),
        h("button", { className: "dq-btn3", onClick: () => setInput("") }, "清空")
      ),
      h("textarea", {
        className: "dq-textarea",
        style: { minHeight: 72, fontFamily: "ui-monospace,Consolas,monospace", fontSize: 12.5, whiteSpace: "pre" },
        value: input,
        spellCheck: false,
        placeholder: "程序从这里读输入，例如：1 2",
        onChange: (e) => setInput(e.target.value)
      }),
      result ? (() => {
        const cm = String(result.compileMessage || "").trim();
        return h(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 8 } },
          h(
            "div",
            { className: "dq-row" },
            h("span", { className: `dq-ide-verdict is-${String(result.verdict || "").toLowerCase()}` }, result.verdict || "-"),
            cm && !cm.includes("\n") ? h("span", { className: "dq-hint" }, cm) : null,
            h("span", { className: "dq-spacer" }),
            h("span", { className: "dq-sub" }, `${result.timeMs || 0} ms · ${result.tool || "-"}`)
          ),
          // 多行编译错误单独成块，按原始换行逐条展示
          cm.includes("\n") ? h("pre", { className: "dq-ide-err" }, cm) : null,
          result.note ? h("div", { className: "dq-hint" }, result.note) : null,
          h("div", { className: "dq-label" }, "程序输出"),
          h("pre", { className: "dq-ide-out" }, result.stdout || "（无输出）")
        );
      })() : h("div", { className: "dq-empty" }, "写好代码后点「运行」，输出会显示在这里。")
    )
  );
}
function BankPage() {
  useQuestionStyleOnce();
  const [meta, setMeta] = useState(null);
  const [site, setSite] = useState(() => {
    try {
      return localStorage.getItem(BANK_SITE_KEY) || "luogu";
    } catch {
      return "luogu";
    }
  });
  const [diff, setDiff] = useState("");
  const [kw, setKw] = useState("");
  const [kwInput, setKwInput] = useState("");
  const [cat, setCat] = useState("");
  const [tag, setTag] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [page, setPage] = useState(1);
  const [list, setList] = useState(null);
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [pid, setPid] = useState(() => {
    try {
      return localStorage.getItem(BANK_PID_KEY) || "";
    } catch {
      return "";
    }
  });
  const [problem, setProblem] = useState(null);
  const [code, setCode] = useState("");
  const [report, setReport] = useState(null);
  const [chat, setChat] = useState([]);
  const [ask, setAsk] = useState("");
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpErr, setHelpErr] = useState("");
  const draftRef = useRef({ pid: "", site: "", code: "" });
  const [language, setLanguage] = useState(() => {
    try {
      const saved = localStorage.getItem("dsh-question:ide:lang");
      return IDE_LANGUAGES.includes(saved) ? saved : "C++17";
    } catch {
      return "C++17";
    }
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
    const timer = setInterval(() => setNow(Date.now()), 1e3);
    if (timer && typeof timer.unref === "function") timer.unref();
    return () => clearInterval(timer);
  }, []);
  const elapsed = Math.max(0, Math.floor((now - startedAt) / 1e3));
  const elapsedText = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;
  const loadSubmissions = async (targetPid = pid) => {
    const id = String(targetPid || "").trim();
    if (!id) return;
    try {
      const r = await apiFetch(
        `${QAPI}/bank/submissions?site=${encodeURIComponent(site)}&pid=${encodeURIComponent(id)}&limit=20`,
        { headers: { accept: "application/json" } }
      );
      const j = await r.json();
      if (r.ok && j.ok) setSubmissions(j.submissions || []);
    } catch {
    }
  };
  const changeLanguage = (next) => {
    setLanguage(next);
    try {
      localStorage.setItem("dsh-question:ide:lang", next);
    } catch {
    }
  };
  useEffect(() => {
    apiFetch(`${QAPI}/bank/meta`, { headers: { accept: "application/json" } }).then((r) => r.json()).then((j) => {
      if (j.ok) setMeta(j);
    }).catch(() => {
    });
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(BANK_SITE_KEY, site);
    } catch {
    }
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
    } catch {
    }
  }, [pid]);
  async function loadProblem(id, silent = false) {
    const target = String(id || "").trim();
    if (!target) return false;
    if (!silent) {
      setBusy("open");
      setErr("");
      setMsg("");
      setReport(null);
      setChat([]);
      setAsk("");
      setRunResult(null);
      setOpenSubmission(null);
      setIdeTab("run");
    }
    try {
      const r = await apiFetch(
        `${QAPI}/bank/problem?site=${encodeURIComponent(site)}&pid=${encodeURIComponent(target)}`,
        { headers: { accept: "application/json" } }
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
      try {
        local = localStorage.getItem(bankCodeKey(site, data.pid || target)) || "";
      } catch {
      }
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
      category: over.cat ?? cat
    });
    setBusy("list");
    try {
      const r = await apiFetch(`${QAPI}/bank/list?${params.toString()}`, {
        headers: { accept: "application/json" },
        signal: timeoutSignal(6e4)
      });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
      if (seq !== listReqRef.current) return;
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
  useEffect(() => {
    if (pid && !problem) loadProblem(pid, true);
  }, []);
  useEffect(() => {
    if (!pid || !problem) loadList();
  }, [loadList, pid, problem]);
  const onCodeChange = (value) => {
    setCode(value);
    try {
      localStorage.setItem(bankCodeKey(site, pid), value);
    } catch {
    }
  };
  const generateFramework = () => {
    onCodeChange(codeFramework(language));
    setErr("");
  };
  const fillSamples = async () => {
    if (!pid || busy) return;
    setBusy("samples");
    setErr("");
    setMsg("");
    try {
      const r = await slowFetch(`${QAPI}/bank/samples`, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
        body: JSON.stringify({ site, pid })
      });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
      setProblem((p) => p && String(p.pid) === String(pid) ? { ...p, samples: j.samples || [] } : p);
      setMsg(j.message || "样例已补充");
    } catch (e) {
      setErr(`AI 补样例失败：${e.message}`);
    } finally {
      setBusy("");
    }
  };
  const openProblem = async (p) => {
    if (!p?.pid || busy) return;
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
        body: JSON.stringify({ code, language, input: customInput })
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
      setRunResult(j);
    } catch (e) {
      setErr(`运行失败：${e.message}`);
    } finally {
      setBusy("");
    }
  };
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
        body: JSON.stringify({ site, pid, code, language, durationMs: Date.now() - startedAt })
      });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
      setReport(j.report);
      setBest(j.best || null);
      setSolved((prev) => ({ ...prev || {}, [pid]: { accepted: j.score === 100, bestScore: Math.max(Number(prev?.[pid]?.bestScore) || 0, j.score), count: (Number(prev?.[pid]?.count) || 0) + 1 } }));
      setMsg(j.score === 100 ? `🎉 交卷通过！${j.score} 分，已记录本次提交` : `已交卷：${j.score} 分（${j.report?.passed || 0}/${j.report?.total || 0}），提交记录已保存`);
      loadSubmissions(pid);
    } catch (e) {
      setErr(`交卷失败：${e.message}`);
    } finally {
      setBusy("");
    }
  };
  const openSubmissionRecord = async (id) => {
    if (!id || busy) return;
    setBusy("detail");
    setErr("");
    try {
      const r = await apiFetch(
        `${QAPI}/bank/submission?site=${encodeURIComponent(site)}&pid=${encodeURIComponent(pid)}&id=${encodeURIComponent(id)}`,
        { headers: { accept: "application/json" } }
      );
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
      setOpenSubmission(j.submission);
    } catch (e) {
      setErr(`读取提交记录失败：${e.message}`);
    } finally {
      setBusy("");
    }
  };
  const saveDraftSilent = async (target) => {
    const src = target || { pid, site, code };
    if (!src.pid) return;
    try {
      await apiFetch(`${QAPI}/bank/draft`, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
        body: JSON.stringify({ site: src.site, pid: src.pid, code: src.code })
      });
    } catch {
    }
  };
  draftRef.current = { pid, site, code };
  useEffect(() => () => {
    const d = draftRef.current;
    if (d.pid) void saveDraftSilent(d);
  }, []);
  const requestHelp = async (mode, question = "") => {
    if (!pid || busy) return;
    setHelpOpen(true);
    setBusy(mode);
    setHelpErr("");
    try {
      const r = await slowFetch(`${QAPI}/bank/assist`, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
        body: JSON.stringify({ site, pid, mode, question, code, history: chat.slice(-6) })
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
  const runIngest = async () => {
    if (busy) return;
    setBusy("ingest");
    setErr("");
    setMsg("");
    try {
      const r = await slowFetch(`${QAPI}/bank/ingest`, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
        body: JSON.stringify({ site, difficulty: diff, count: 3 })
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
    { id: "lanqiao", name: "蓝桥云课" }
  ];
  const diffs = site === "luogu" ? meta?.luoguDifficulty || LUOGU_DIFFS : LANQIAO_LEVELS.map((label) => ({ id: label, label }));
  const totalPages = list ? Math.max(1, Math.ceil((Number(list.total) || 0) / Math.max(1, Number(list.pageSize) || 50))) : 1;
  const lvNum = (d) => {
    const m = /LV(\d+)/i.exec(String(d || ""));
    return m ? Number(m[1]) : -1;
  };
  const SORTERS = {
    pid: (p) => {
      const n = Number(p.pid);
      return Number.isFinite(n) && String(n) === String(p.pid).trim() ? n : Number.POSITIVE_INFINITY;
    },
    title: (p) => String(p.title || ""),
    difficulty: (p) => lvNum(p.difficulty),
    tags: (p) => String((p.tags || [])[0] || ""),
    passRate: (p) => p.passRate == null ? Number.NEGATIVE_INFINITY : p.passRate,
    solved: (p) => {
      const s = solved?.[String(p.pid)];
      return s?.accepted ? 2 : s?.count ? 1 : 0;
    }
  };
  const sortedProblems = (() => {
    if (!list?.problems?.length || !sortKey || !SORTERS[sortKey]) return list?.problems || [];
    const get = SORTERS[sortKey];
    const arr = [...list.problems];
    arr.sort((a, b) => {
      const va = get(a);
      const vb = get(b);
      let c = 0;
      if (typeof va === "string" || typeof vb === "string") c = String(va).localeCompare(String(vb), "zh-Hans-CN");
      else c = va === vb ? 0 : va < vb ? -1 : 1;
      return sortDir === "asc" ? c : -c;
    });
    return arr;
  })();
  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => d === "asc" ? "desc" : "asc");
    else {
      setSortKey(key);
      setSortDir(key === "solved" ? "desc" : "asc");
    }
  };
  const sortArrow = (key) => sortKey === key ? h("span", { className: "dq-arrow" }, sortDir === "asc" ? "▲" : "▼") : null;
  const sentinelRef = useRef(null);
  const listRef = useRef(null);
  listRef.current = list;
  const busyRef = useRef("");
  busyRef.current = busy;
  const totalPagesRef = useRef(1);
  totalPagesRef.current = totalPages;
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
  if (pid && problem) {
    const workH = "max(560px, calc(100vh - 250px))";
    return h(
      "div",
      { className: "dq" },
      h(
        "div",
        { className: "dq-row", style: { alignItems: "center" } },
        h("button", { className: "dq-btn dq-btn2", onClick: backToList }, "← 返回题库"),
        h("h2", { className: "dq-title", style: { fontSize: 17, margin: 0 } }, `${problem.pid} ${problem.title || ""}`),
        problem.difficulty ? h("span", { className: "dq-badge" }, problem.difficulty) : null,
        best?.accepted ? h("span", { className: "dq-ide-verdict is-ac" }, "✓ 已通过") : best?.bestScore ? h("span", { className: "dq-badge" }, `最佳 ${best.bestScore} 分`) : null,
        h("span", { className: "dq-spacer" }),
        h("span", { className: "dq-badge" }, `⏱ ${elapsedText}`),
        h("span", { className: "dq-hint" }, "代码本地编译运行，不上传"),
        h("button", { className: "dq-btn dq-btn2", onClick: generateFramework, disabled: !!busy, title: "填入当前语言的竞赛代码基本框架" }, "框架生成")
      ),
      err ? h("div", { className: "dq-err" }, err) : null,
      msg ? h("div", { className: "dq-msg" }, msg) : null,
      // 本地没有样例 → 提示并用 AI 补样例（隐藏测试点不公开，本地评测以页面样例为准）
      problem && !(problem.samples || []).length ? h(
        "div",
        { className: "dq-row dq-err", style: { flexWrap: "wrap", alignItems: "center", gap: 10 } },
        h("span", null, "这道题本地还没有样例数据，交卷评测需要至少一组样例（蓝桥的隐藏测试点不公开，本地评测以补充后的样例为准）。"),
        h(
          "button",
          { className: "dq-btn dq-btn2", onClick: fillSamples, disabled: !!busy, title: "让 AI 抄录题目页全部样例，并按题意推演补充多组覆盖不同情况的案例" },
          busy === "samples" ? "AI 补样例中…（约 1–2 分钟）" : "AI 补样例"
        )
      ) : null,
      h(
        "div",
        { style: { display: "flex", gap: 12, alignItems: "stretch", flexWrap: "wrap" } },
        h(
          "div",
          { className: "dq-card", style: { flex: "1 1 380px", minWidth: 300, gap: 8, height: workH, display: "flex", flexDirection: "column" } },
          h("div", { className: "dq-label" }, "题目"),
          h(
            "div",
            { className: "dq-col", style: { overflow: "auto", flex: 1, minHeight: 0, gap: 10 } },
            h(BankStatementView, { statement: problem.statement }),
            h(
              "div",
              { className: "dq-col", style: { gap: 8 } },
              h("div", { className: "dq-label", style: { fontSize: 12, color: "var(--dq-text-2)" } }, "样例"),
              (problem.samples || []).length ? problem.samples.map((s, i) => h(
                "div",
                { key: i, style: { display: "flex", gap: 8, flexWrap: "wrap" } },
                h(
                  "div",
                  { style: { flex: "1 1 220px" } },
                  h("div", { className: "dq-hint", style: { marginBottom: 4 } }, `${s.name || `样例 ${i + 1}`} · 输入`),
                  h("pre", { style: bankSamplePre }, s.input)
                ),
                h(
                  "div",
                  { style: { flex: "1 1 220px" } },
                  h("div", { className: "dq-hint", style: { marginBottom: 4 } }, `${s.name || `样例 ${i + 1}`} · 期望输出`),
                  h("pre", { style: bankSamplePre }, s.output)
                )
              )) : h("div", { className: "dq-hint" }, "本题没有缓存样例，评测会提示无法判题")
            )
          )
        ),
        h(
          "div",
          { style: { flex: "1 1 520px", minWidth: 340, height: workH, display: "flex", flexDirection: "column", gap: 8, overflow: "auto" } },
          h(
            "div",
            { className: "dq-ide-bar" },
            IDE_LANGUAGES.map((item) => h("button", {
              key: item,
              className: `dq-chip${language === item ? " dq-on" : ""}`,
              onClick: () => changeLanguage(item),
              disabled: !!busy
            }, item)),
            h("span", { className: "dq-spacer" }),
            best ? h("span", { className: "dq-badge", style: best.accepted ? bankCasePass : null }, `最佳 ${best.bestScore} 分`) : null
          ),
          h(CodeEditor, { value: code, onChange: onCodeChange, language, onRun: runCustom, onSave: () => saveDraftSilent(), height: 300, grow: true }),
          h(
            "div",
            { className: "dq-row" },
            h("button", { className: "dq-btn", onClick: runCustom, disabled: !!busy }, busy === "run" ? "运行中…" : "运行自测"),
            h("button", { className: "dq-btn", onClick: submitAnswer, disabled: !!busy }, busy === "submit" ? "交卷中…" : "交卷"),
            h("button", {
              className: "dq-btn dq-btn2",
              onClick: () => {
                setHelpOpen(true);
                setHelpErr("");
                requestHelp("hint");
              },
              disabled: !!busy
            }, busy === "hint" ? "AI 思考中…" : "AI 提示"),
            h("a", {
              className: "dq-btn dq-btn2 dq-soln-link",
              href: `https://www.lanqiao.cn/problems/${encodeURIComponent(String(problem.pid || ""))}/learning/`,
              target: "_blank",
              rel: "noopener noreferrer",
              title: "在蓝桥云课查看官方题解与社区题解"
            }, "看题解")
          ),
          h(
            "div",
            { className: "dq-card", style: { gap: 8, padding: "12px 14px", flexShrink: 0 } },
            h(
              "div",
              { className: "dq-ide-tabs" },
              h("button", { className: `dq-chip${ideTab === "run" ? " dq-on" : ""}`, onClick: () => setIdeTab("run") }, "自测输出"),
              h("button", { className: `dq-chip${ideTab === "judge" ? " dq-on" : ""}`, onClick: () => setIdeTab("judge") }, "评测报告"),
              h("button", { className: `dq-chip${ideTab === "submit" ? " dq-on" : ""}`, onClick: () => setIdeTab("submit") }, `提交记录${submissions.length ? ` (${submissions.length})` : ""}`)
            ),
            ideTab === "run" ? h(
              "div",
              { style: { display: "flex", flexDirection: "column", gap: 8 } },
              h("textarea", {
                className: "dq-textarea",
                style: { minHeight: 68, fontFamily: "ui-monospace,Consolas,monospace", fontSize: 12.5, whiteSpace: "pre" },
                value: customInput,
                spellCheck: false,
                placeholder: "自定义测试输入（stdin），留空表示无输入",
                onChange: (e) => setCustomInput(e.target.value)
              }),
              runResult ? (() => {
                const cm = String(runResult.compileMessage || "").trim();
                return h(
                  "div",
                  { style: { display: "flex", flexDirection: "column", gap: 6 } },
                  h(
                    "div",
                    { className: "dq-ide-row" },
                    h("span", { className: `dq-ide-verdict is-${String(runResult.verdict || "").toLowerCase()}` }, runResult.verdict || "-"),
                    cm && !cm.includes("\n") ? h("span", { className: "dq-hint" }, cm) : null,
                    h("span", { className: "dq-spacer" }),
                    h("span", { className: "dq-sub" }, `${runResult.timeMs || 0} ms · ${runResult.tool || "-"}`)
                  ),
                  // 多行编译错误单独成块，按原始换行逐条展示
                  cm.includes("\n") ? h("pre", { className: "dq-ide-err" }, cm) : null,
                  h("div", { className: "dq-label" }, "程序输出"),
                  h("pre", { className: "dq-ide-out" }, runResult.stdout || "（无输出）")
                );
              })() : h("div", { className: "dq-empty" }, "点「运行自测」用上面的输入跑一次程序，结果会显示在这里。")
            ) : ideTab === "judge" ? report ? h(
              "div",
              { className: "dq-ide-row" },
              h("span", { className: `dq-ide-verdict is-${String(report.verdict || "").toLowerCase()}` }, report.verdict || "-"),
              h("span", { className: "dq-ide-score" }, `${report.passed || 0}/${report.total || 0}`),
              h("span", { className: "dq-hint" }, "详细逐点报告见下方卡片")
            ) : h("div", { className: "dq-empty" }, "交卷后这里会显示逐点评测报告。") : h(
              "div",
              { style: { display: "flex", flexDirection: "column", gap: 6 } },
              submissions.length ? submissions.map((s) => h(
                "button",
                {
                  key: s.id,
                  className: "dq-entry",
                  onClick: () => openSubmissionRecord(s.id)
                },
                h("span", { className: "dq-entry-title" }, String(s.at || "").replace("T", " ").slice(0, 19)),
                h("span", { className: `dq-ide-verdict is-${String(s.verdict || "").toLowerCase()}` }, s.verdict),
                h("span", { className: "dq-badge" }, `${s.score} 分`),
                h("span", { className: "dq-entry-meta" }, `${s.language || "-"} · ${s.passed}/${s.total}`)
              )) : h("div", { className: "dq-empty" }, "还没有提交记录，点「交卷」后这里会记下代码和得分。"),
              openSubmission ? h(
                "div",
                { style: { display: "flex", flexDirection: "column", gap: 6, marginTop: 6 } },
                h(
                  "div",
                  { className: "dq-ide-row" },
                  h("span", { className: "dq-label" }, "第 " + openSubmission.id.slice(0, 8) + " 次提交"),
                  h("span", { className: "dq-spacer" }),
                  h("button", { className: "dq-btn3", onClick: () => onCodeChange(openSubmission.code || "") }, "恢复这段代码"),
                  h("button", { className: "dq-btn3", onClick: () => setOpenSubmission(null) }, "收起")
                ),
                h("pre", { style: { ...bankSamplePre, maxHeight: 260 } }, openSubmission.code || "（空）")
              ) : null
            )
          ),
          h(
            "div",
            { className: "dq-row" },
            h("span", { className: "dq-hint" }, "Ctrl+Enter 运行自测 · Ctrl+S 保存 · 交卷不变更多代码")
          )
        )
      ),
      report && report.compileOk === false ? h(
        "div",
        { className: "dq-card", style: { gap: 6 } },
        h("div", { className: "dq-label" }, "编译未通过"),
        h("pre", { style: bankSamplePre }, report.compileMessage || "")
      ) : null,
      report && report.compileOk ? h(
        "div",
        { className: "dq-card", style: { gap: 8 } },
        h(
          "div",
          { className: "dq-row" },
          h("span", { className: "dq-label" }, "评测报告"),
          h("span", {
            className: "dq-badge",
            style: report.ok ? bankCasePass : bankCaseFail
          }, report.ok ? `满分 ${report.passed}/${report.total}` : `${report.passed}/${report.total} 通过`),
          h("span", { className: "dq-hint" }, `工具：${report.tool || "-"} · ${report.compileMessage || ""}`)
        ),
        report.results.map((r) => h(
          "div",
          {
            key: r.idx,
            className: "dq-card",
            style: { gap: 6, padding: "12px 14px", borderLeft: `3px solid ${r.pass ? bankCasePass.color : bankCaseFail.color}` }
          },
          h(
            "div",
            { className: "dq-row" },
            h("span", { className: "dq-badge", style: r.pass ? bankCasePass : bankCaseFail }, r.pass ? "✓ 通过" : "✗ 错误"),
            h("span", { className: "dq-label" }, `测试点 ${r.idx}`),
            h("span", { className: "dq-spacer" }),
            h("span", { className: "dq-hint" }, `${r.timeMs}ms${r.timeout ? " · 超时" : ""}`)
          ),
          r.note ? h("div", { className: "dq-hint" }, r.note) : null,
          h(
            "div",
            { style: { display: "flex", gap: 8, flexWrap: "wrap" } },
            h(
              "div",
              { style: { flex: "1 1 220px" } },
              h("div", { className: "dq-hint", style: { marginBottom: 4 } }, "检测的数据输入"),
              h("pre", { style: bankSamplePre }, r.input || "（空）")
            ),
            h(
              "div",
              { style: { flex: "1 1 220px" } },
              h("div", { className: "dq-hint", style: { marginBottom: 4 } }, "期望输出"),
              h("pre", { style: bankSamplePre }, r.expected || "（空）")
            ),
            h(
              "div",
              { style: { flex: "1 1 220px" } },
              h("div", { className: "dq-hint", style: { marginBottom: 4 } }, "你的输出"),
              h("pre", { style: bankSamplePre }, r.actual || "（空）")
            )
          )
        ))
      ) : null,
      helpOpen ? h(
        "div",
        { className: "dq-help-mask", onClick: () => setHelpOpen(false) },
        h(
          "div",
          { className: "dq-help-drawer", onClick: (e) => e.stopPropagation() },
          h(
            "div",
            { className: "dq-help-head" },
            h("span", { className: "dq-help-title" }, "AI 思路提示"),
            h("span", { className: "dq-spacer" }),
            h("button", {
              className: "dq-btn3",
              onClick: () => setHelpOpen(false),
              title: "关闭提示面板"
            }, "✕ 关闭")
          ),
          h("div", { className: "dq-hint" }, "只给方向，不直接贴完整代码；看懂思路后自己动手写完。"),
          busy === "hint" ? h(
            "div",
            { className: "dq-help-card" },
            h("div", { className: "dq-help-role" }, "AI"),
            h("div", { className: "dq-hint" }, "AI 正在思考，生成思路通常要 30 秒–2 分钟，请稍候…")
          ) : null,
          helpErr ? h("div", { className: "dq-err" }, helpErr) : null,
          chat.length ? h(
            "div",
            { className: "dq-col", style: { gap: 10 } },
            chat.map((m, i) => h(
              "div",
              {
                key: i,
                className: "dq-help-card" + (m.role === "me" ? " is-me" : "")
              },
              h("div", { className: "dq-help-role" }, m.role === "me" ? "我" : "AI"),
              h(HelpMessageBody, { text: m.text })
            ))
          ) : busy === "hint" || helpErr ? null : h("div", { className: "dq-empty" }, "还没有提示。点右上角「AI 提示」开始。"),
          h(
            "div",
            { className: "dq-row", style: { marginTop: "auto" } },
            h("input", {
              className: "dq-input dq-wide",
              placeholder: "哪里还没想明白？追问一句…",
              value: ask,
              onChange: (e) => setAsk(e.target.value),
              onKeyDown: (e) => {
                if (e.key === "Enter" && !busy && ask.trim()) requestHelp("hint", ask.trim());
              }
            }),
            h("button", {
              className: "dq-btn dq-btn2",
              disabled: !!busy || !ask.trim(),
              onClick: () => requestHelp("hint", ask.trim())
            }, busy === "hint" ? "思考中…" : "追问")
          )
        )
      ) : null
    );
  }
  if (playground) return h(CodePlayground, { onBack: () => setPlayground(false) });
  return h(
    "div",
    { className: "dq" },
    h(
      "div",
      { className: "dq-row" },
      h("h2", { className: "dq-title", style: { margin: 0, fontSize: 16 } }, "刷题"),
      sites.map((s) => h("button", {
        key: s.id,
        className: `dq-chip dq-mini${site === s.id ? " dq-on" : ""}`,
        onClick: () => {
          if (!busy) setSite(s.id);
        }
      }, s.name)),
      list?.mode === "cache" ? h("span", { className: "dq-badge" }, "缓存") : null,
      list?.mode === "remote" ? h("span", { className: "dq-badge" }, "在线") : null,
      h("span", { className: "dq-spacer" }),
      site === "lanqiao" ? h("button", {
        className: "dq-btn dq-btn2 dq-mini",
        onClick: runIngest,
        disabled: !!busy || !diff
      }, busy === "ingest" ? "AI 抓题中…" : "AI 抓题") : null,
      h("button", {
        className: "dq-btn dq-mini",
        onClick: () => setPlayground(true)
      }, "代码编译器")
    ),
    err ? h("div", { className: "dq-err" }, err) : null,
    msg ? h("div", { className: "dq-msg" }, msg) : null,
    h(
      "div",
      { className: "dq-filter" },
      h("span", { className: "dq-label dq-mini" }, "难度"),
      h(
        "div",
        { className: "dq-chips", style: { gap: 4 } },
        h("button", {
          className: `dq-chip dq-mini${diff === "" ? " dq-on" : ""}`,
          onClick: () => {
            setDiff("");
            setPage(1);
          }
        }, "全部"),
        diffs.map((d) => h("button", {
          key: String(d.id),
          className: `dq-chip dq-mini${diff === String(d.id) ? " dq-on" : ""}`,
          onClick: () => {
            setDiff(String(d.id));
            setPage(1);
          }
        }, d.label))
      )
    ),
    h(
      "form",
      {
        className: "dq-filter",
        onSubmit: (e) => {
          e.preventDefault();
          setTag(tagInput.trim());
          setKw(kwInput.trim());
          setPage(1);
        }
      },
      site === "lanqiao" && meta?.lanqiaoMeta?.categories?.length ? h(
        "select",
        {
          className: "dq-input dq-mini",
          style: { maxWidth: 170 },
          value: cat,
          onChange: (e) => {
            setCat(e.target.value);
            setPage(1);
          }
        },
        h("option", { value: "" }, "全部分类"),
        meta.lanqiaoMeta.categories.flatMap((c) => [
          h("option", { key: String(c.id), value: String(c.id) }, `${c.name}（全部）`),
          ...c.subs.map((s) => h("option", { key: `${c.id}.${s.id}`, value: `${c.id}.${s.id}` }, `${c.name} · ${s.name}`))
        ])
      ) : null,
      site === "lanqiao" ? h("input", {
        className: "dq-input dq-mini",
        list: "dsh-lanqiao-tags",
        style: { width: 150 },
        placeholder: "知识点，如 动态规划",
        value: tagInput,
        onChange: (e) => setTagInput(e.target.value)
      }) : null,
      site === "lanqiao" ? h(
        "datalist",
        { id: "dsh-lanqiao-tags" },
        (meta?.lanqiaoMeta?.tags || []).map((t) => h("option", { key: t, value: t }))
      ) : null,
      h("input", {
        className: "dq-input dq-mini",
        style: { width: 170 },
        placeholder: "标题 / 题号搜索…",
        value: kwInput,
        onChange: (e) => setKwInput(e.target.value)
      }),
      h("button", { className: "dq-btn dq-btn2 dq-mini", type: "submit", disabled: !!busy }, "筛选"),
      tag || kw || cat ? h("button", { className: "dq-btn3 dq-mini", type: "button", onClick: () => {
        setTag("");
        setTagInput("");
        setKw("");
        setKwInput("");
        setCat("");
        setPage(1);
      } }, "清除") : null,
      h("button", { className: "dq-btn3 dq-mini", type: "button", onClick: () => loadList(), disabled: !!busy }, busy === "list" ? "刷新中…" : "刷新")
    ),
    list?.mode === "cache" && site === "luogu" ? h(
      "div",
      { className: "dq-err" },
      "洛谷在线列表获取失败，当前显示的是本地缓存题目（具体原因见上方提示），稍后重试即可恢复在线浏览。"
    ) : list?.mode === "cache" && site === "lanqiao" ? h(
      "div",
      { className: "dq-err" },
      "蓝桥在线列表获取失败，当前显示的是本地缓存题目（具体原因见上方提示），点「刷新」可重试。"
    ) : null,
    busy === "list" && !list ? h("div", { className: "dq-empty" }, "题库加载中…") : null,
    list && list.problems.length ? h(
      "div",
      { className: "dq-card", style: { gap: 4 } },
      h(
        "div",
        { className: "dq-row" },
        h("span", { className: "dq-label dq-mini" }, `题目（${list.total}）`),
        h("span", { className: "dq-spacer" }),
        h("span", { className: "dq-hint" }, `已加载 ${sortedProblems.length} 题${busy === "list" ? " · 加载中…" : ""}`)
      ),
      h(
        "div",
        { style: { overflowX: "auto" } },
        h(
          "table",
          { className: "dq-table" },
          h("thead", null, h(
            "tr",
            null,
            ["pid", "title", "difficulty", "tags", "passRate", "solved"].map((key, i) => h("th", {
              key,
              className: "dq-sort",
              onClick: () => toggleSort(key),
              title: "点击排序"
            }, ["编号", "题目", "难度", "标签", "通过率", "已通过"][i], sortArrow(key)))
          )),
          h("tbody", null, sortedProblems.map((p) => h(
            "tr",
            {
              key: p.pid,
              onClick: () => openProblem(p),
              style: { cursor: busy ? "default" : "pointer" }
            },
            h("td", { style: { fontFamily: "ui-monospace,Consolas,monospace", color: "var(--dq-text-2)", whiteSpace: "nowrap" } }, p.pid),
            h(
              "td",
              null,
              h(
                "span",
                { style: { display: "inline-flex", alignItems: "center", gap: 6 } },
                h("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 480 } }, p.title || "（未命名）")
              )
            ),
            h("td", null, h("span", { className: "dq-badge" }, bankLevelOf(p))),
            h("td", { style: { color: "var(--dq-text-3)", fontSize: 12 } }, (p.tags || []).slice(0, 3).join(" / ") || "—"),
            h("td", { style: { whiteSpace: "nowrap", color: "var(--dq-text-2)" } }, p.passRate != null ? `${p.passRate}%` : "—"),
            h(
              "td",
              { style: { whiteSpace: "nowrap" } },
              solved?.[String(p.pid)]?.accepted ? h("span", { className: "dq-ide-verdict is-ac", title: "曾经交卷满分通过" }, "✓ 已通过") : solved?.[String(p.pid)]?.count ? h("span", { className: "dq-badge", style: { fontSize: 11 }, title: `已提交 ${solved[String(p.pid)].count} 次，最高 ${solved[String(p.pid)].bestScore} 分` }, `最佳 ${solved[String(p.pid)].bestScore} 分`) : h("span", { style: { color: "var(--dq-text-3)" } }, "—")
            )
          )))
        )
      ),
      h("div", { ref: sentinelRef, style: { height: 1 } }),
      list.page < totalPages ? h("button", {
        className: "dq-load-more",
        disabled: !!busy,
        onClick: () => setPage((p) => p + 1)
      }, busy === "list" ? "加载中…" : "加载更多 ↓") : h("div", { className: "dq-load-more", style: { cursor: "default" } }, `已全部加载 ${sortedProblems.length} 题`)
    ) : list && !busy ? h(
      "div",
      { className: "dq-empty-state" },
      site === "lanqiao" ? "蓝桥云课题库为空：检查网络后点「刷新」拉取在线列表，或用「AI 抓题」把题目和样例抓进本地缓存。" : "这个题库还没有缓存题目：配置洛谷 Cookie 后可以在线浏览完整题库。"
    ) : null
  );
}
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
        headers: { accept: "application/json" }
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
  useEffect(() => {
    load();
  }, [load]);
  const mark = async (row, action) => {
    setBusy(`mark:${row.site}:${row.pid}`);
    try {
      const r = await apiFetch(`${QAPI}/bank/wrongbook/mark`, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ site: row.site, pid: row.pid, action })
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
    } catch {
    }
    onOpenProblem && onOpenProblem(row);
  };
  const verdictCls = (v) => {
    const s = String(v || "").toUpperCase();
    if (s === "AC") return "is-ac";
    if (s === "TLE") return "is-tle";
    return "is-wa";
  };
  const statusChip = (st) => st === "resolved" ? h("span", { className: "dq-ide-verdict is-ac" }, "已解决") : h("span", { className: "dq-ide-verdict is-tle" }, "待复习");
  return h(
    "div",
    { className: "dq" },
    h(
      "div",
      { className: "dq-row" },
      h("h2", { className: "dq-title", style: { margin: 0, fontSize: 16 } }, "错题本"),
      h("span", { className: "dq-ide-verdict is-tle" }, `待复习 ${stats.open}`),
      h("span", { className: "dq-ide-verdict is-ac" }, `已解决 ${stats.resolved}`),
      h("span", { className: "dq-spacer" }),
      h("span", { className: "dq-hint" }, "提交未通过自动收录；评测通过自动标记已解决")
    ),
    err ? h("div", { className: "dq-err" }, err) : null,
    h(
      "div",
      { className: "dq-filter" },
      h(
        "div",
        { className: "dq-chips", style: { gap: 4 } },
        [["open", "待复习"], ["resolved", "已解决"], ["all", "全部"]].map(([key, label]) => h("button", {
          key,
          className: `dq-chip dq-mini${status === key ? " dq-on" : ""}`,
          onClick: () => setStatus(key)
        }, label))
      ),
      h(
        "select",
        {
          className: "dq-input dq-mini",
          style: { maxWidth: 120 },
          value: siteFilter,
          onChange: (e) => setSiteFilter(e.target.value)
        },
        h("option", { value: "" }, "全部站点"),
        h("option", { value: "luogu" }, "洛谷"),
        h("option", { value: "lanqiao" }, "蓝桥云课")
      ),
      h("input", {
        className: "dq-input dq-mini",
        style: { width: 180 },
        placeholder: "标题 / 题号搜索…",
        value: kw,
        onChange: (e) => setKw(e.target.value)
      })
    ),
    busy === "list" && !rows ? h("div", { className: "dq-empty" }, "错题本加载中…") : null,
    rows && rows.length ? h(
      "div",
      { className: "dq-card", style: { gap: 4 } },
      h(
        "div",
        { style: { overflowX: "auto" } },
        h(
          "table",
          { className: "dq-table" },
          h("thead", null, h(
            "tr",
            null,
            h("th", null, "编号"),
            h("th", null, "题目"),
            h("th", null, "站点"),
            h("th", null, "错误次数"),
            h("th", null, "最近评测"),
            h("th", null, "最近时间"),
            h("th", null, "状态"),
            h("th", null, "操作")
          )),
          h("tbody", null, rows.map((r) => h(
            "tr",
            { key: `${r.site}:${r.pid}` },
            h("td", { style: { fontFamily: "ui-monospace,Consolas,monospace", color: "var(--dq-text-2)", whiteSpace: "nowrap" } }, r.pid),
            h(
              "td",
              null,
              h(
                "span",
                { className: "dq-entry-title", style: { cursor: "pointer", maxWidth: 360, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, onClick: () => openRow(r) },
                r.title || "（未命名）"
              ),
              (r.tags || []).length ? h("div", { style: { color: "var(--dq-text-3)", fontSize: 11.5, marginTop: 2 } }, r.tags.slice(0, 3).join(" / ")) : null
            ),
            h("td", { style: { color: "var(--dq-text-2)" } }, r.site === "lanqiao" ? "蓝桥云课" : "洛谷"),
            h("td", null, h("span", { className: "dq-badge" }, `×${r.failCount}`)),
            h("td", null, h("span", { className: `dq-ide-verdict ${verdictCls(r.lastVerdict)}` }, r.lastVerdict || "-")),
            h(
              "td",
              { style: { color: "var(--dq-text-3)", fontSize: 12, whiteSpace: "nowrap" } },
              new Date(Number(r.lastAt) || Date.now()).toLocaleString("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })
            ),
            h("td", null, statusChip(r.status)),
            h(
              "td",
              { style: { whiteSpace: "nowrap" } },
              h(
                "span",
                { style: { display: "inline-flex", gap: 6 } },
                h("button", { className: "dq-btn3 dq-mini", onClick: () => openRow(r), disabled: !!busy }, "重做"),
                r.status !== "resolved" ? h("button", { className: "dq-btn3 dq-mini", onClick: () => mark(r, "resolved"), disabled: !!busy }, "标记解决") : h("button", { className: "dq-btn3 dq-mini", onClick: () => mark(r, "open"), disabled: !!busy }, "重新打开"),
                h("button", { className: "dq-btn3 dq-mini", onClick: () => mark(r, "delete"), disabled: !!busy, style: { color: "var(--dq-text-3)" } }, "移除")
              )
            )
          )))
        )
      )
    ) : rows && !rows.length ? h(
      "div",
      { className: "dq-empty-state" },
      status === "open" ? "错题本是空的：提交评测未通过的题目会自动收录到这里，方便针对性复习。" : "这个筛选条件下没有错题记录。"
    ) : null
  );
}
var TAB_KEY = "dsh-question:panel:tab";
var tabBtn = (active) => ({
  padding: "6px 16px",
  borderRadius: "999px",
  border: `1px solid ${active ? "transparent" : NB_C.border}`,
  background: active ? "linear-gradient(135deg, #6d7cff 0%, #9b6bff 100%)" : NB_C.card,
  color: active ? "var(--dsw-alias-label-primary-foreground, #fff)" : NB_C.muted,
  fontSize: "13px",
  fontWeight: active ? 600 : 400,
  cursor: "pointer",
  whiteSpace: "nowrap",
  boxShadow: active ? "0 8px 18px -12px rgba(109, 124, 255, 0.85)" : "none"
});
function QuestionPanel() {
  useQuestionStyleOnce();
  const [tab, setTab] = useState(() => {
    try {
      const saved = localStorage.getItem(TAB_KEY);
      if (saved === "notebook") return "luogu";
      return saved || "bank";
    } catch {
      return "bank";
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(TAB_KEY, tab);
    } catch {
    }
  }, [tab]);
  return h(
    "div",
    { style: { display: "flex", flexDirection: "column", height: "100%", minHeight: 0, boxSizing: "border-box" } },
    h(
      "div",
      {
        role: "tablist",
        "aria-label": "刷题面板",
        style: { display: "flex", gap: "8px", padding: "14px 24px 0", flexShrink: 0 }
      },
      h("button", {
        className: "dshq-tab",
        role: "tab",
        "aria-selected": tab === "bank",
        style: tabBtn(tab === "bank"),
        onClick: () => setTab("bank")
      }, "刷题"),
      h("button", {
        className: "dshq-tab",
        role: "tab",
        "aria-selected": tab === "solve",
        style: tabBtn(tab === "solve"),
        onClick: () => setTab("solve")
      }, "AI刷题"),
      h("button", {
        className: "dshq-tab",
        role: "tab",
        "aria-selected": tab === "luogu",
        style: tabBtn(tab === "luogu"),
        onClick: () => setTab("luogu")
      }, "学习笔记"),
      h("button", {
        className: "dshq-tab",
        role: "tab",
        "aria-selected": tab === "self",
        style: tabBtn(tab === "self"),
        onClick: () => setTab("self")
      }, "自刷笔记"),
      h("button", {
        className: "dshq-tab",
        role: "tab",
        "aria-selected": tab === "wrong",
        style: tabBtn(tab === "wrong"),
        onClick: () => setTab("wrong")
      }, "错题本")
    ),
    tab === "luogu" ? h("div", { style: { flex: 1, minHeight: 0 } }, h(NotebookPage)) : tab === "self" ? h("div", { style: { flex: 1, minHeight: 0 } }, h(SelfNotePage)) : tab === "wrong" ? h(
      "div",
      { style: { flex: 1, minHeight: 0, overflow: "auto" } },
      h(
        "div",
        { style: { padding: "8px 24px 20px" } },
        h(WrongBookPage, { onOpenProblem: () => setTab("bank") })
      )
    ) : tab === "bank" ? h(
      "div",
      { style: { flex: 1, minHeight: 0, overflow: "auto" } },
      h("div", { style: { padding: "8px 24px 20px" } }, h(BankPage))
    ) : h(
      "div",
      { style: { flex: 1, minHeight: 0, overflow: "auto" } },
      h("div", { style: { padding: "8px 24px 20px" } }, h(QuestionSection))
    )
  );
}

// client/math-text.js
function CDBPager({ page, pages, onPage }) {
  if (!pages || pages <= 1) return null;
  return h(
    "div",
    { className: "ds-cdb-pager" },
    h("button", {
      type: "button",
      className: "ds-btn3",
      disabled: page <= 1,
      onClick: () => onPage(page - 1)
    }, "上一页"),
    h("span", { className: "ds-hint" }, `第 ${page} / ${pages} 页`),
    h("button", {
      type: "button",
      className: "ds-btn3",
      disabled: page >= pages,
      onClick: () => onPage(page + 1)
    }, "下一页")
  );
}
function cleanMathCells(cells) {
  return cells.map((cell) => String(cell ?? "").trim()).filter((cell) => cell !== "");
}
function parseLatexMatrix(body) {
  return body.split(/\\\\/).map((row) => cleanMathCells(row.split("&")));
}
function parseMatrixShorthand(raw) {
  const body = raw.slice(2, -2);
  return body.split(/\]\s*,\s*\[/).map((row) => cleanMathCells(row.trim().split(/\s*[,，]\s*|\s+/)));
}
function parsePipeMatrix(body) {
  return body.split(";").map((row) => cleanMathCells(row.trim().split(/\s*[,，]\s*|\s+/)));
}
function parseMathSegments(text) {
  const source = String(text ?? "");
  const found = [];
  const collect = (regex, kind, toRows) => {
    regex.lastIndex = 0;
    let match;
    while ((match = regex.exec(source)) !== null) {
      const rows = toRows(match).filter((row) => row.length);
      if (!rows.length) continue;
      found.push({ start: match.index, end: regex.lastIndex, kind, rows });
    }
  };
  collect(/\\begin\{vmatrix\}([\s\S]*?)\\end\{vmatrix\}/g, "vmatrix", (m) => parseLatexMatrix(m[1]));
  collect(/\\begin\{bmatrix\}([\s\S]*?)\\end\{bmatrix\}/g, "bmatrix", (m) => parseLatexMatrix(m[1]));
  collect(/\\begin\{pmatrix\}([\s\S]*?)\\end\{pmatrix\}/g, "pmatrix", (m) => parseLatexMatrix(m[1]));
  collect(/\[\[[^\[\]]+\](?:,\s*\[[^\[\]]+\])*\]/g, "bmatrix", (m) => parseMatrixShorthand(m[0]));
  collect(/\|([^|\n]*;[^|\n]*)\|/g, "vmatrix", (m) => parsePipeMatrix(m[1]));
  if (!found.length) return [source];
  found.sort((a, b) => a.start - b.start);
  const segments = [];
  let cursor = 0;
  for (const item of found) {
    if (item.start < cursor) continue;
    if (item.start > cursor) segments.push(source.slice(cursor, item.start));
    segments.push(item);
    cursor = item.end;
  }
  if (cursor < source.length) segments.push(source.slice(cursor));
  return segments;
}
function MathMatrix({ kind = "vmatrix", rows = [] } = {}) {
  const cols = rows.reduce((max, row) => Math.max(max, row.length), 1);
  const label = rows.map((row) => row.join(" ")).join("; ");
  const isV = kind === "vmatrix";
  const isP = kind === "pmatrix";
  const sideStyle = (side) => {
    const style = { width: "5px", flex: "0 0 auto", alignSelf: "stretch", boxSizing: "border-box" };
    const border = "1px solid currentColor";
    if (isV) {
      style[side === "left" ? "borderLeft" : "borderRight"] = border;
    } else {
      style.borderTop = border;
      style.borderBottom = border;
      style[side === "left" ? "borderLeft" : "borderRight"] = border;
      if (isP) style.borderRadius = side === "left" ? "5px 0 0 5px" : "0 5px 5px 0";
    }
    return style;
  };
  return h(
    "span",
    {
      className: `ds-matrix is-${kind}`,
      role: "img",
      "aria-label": label,
      // 内联关键布局：即使样式标签尚未热更新，矩阵也必须按行显示。
      style: {
        display: "inline-flex",
        alignItems: "stretch",
        gap: "1px",
        verticalAlign: "middle",
        margin: "1px 3px",
        fontFamily: "ui-monospace,Consolas,monospace",
        lineHeight: 1.45
      }
    },
    h("span", { className: "ds-matrix-delim is-left", "aria-hidden": "true", style: sideStyle("left") }),
    h(
      "span",
      {
        className: "ds-matrix-grid",
        style: {
          display: "inline-grid",
          gridTemplateColumns: `repeat(${cols}, auto)`,
          columnGap: "11px",
          rowGap: "1px",
          padding: isV ? "2px 6px" : "2px 4px",
          alignItems: "center",
          justifyItems: "center"
        }
      },
      rows.flatMap((row, rowIndex) => row.map((cell, cellIndex) => h("span", {
        key: `${rowIndex}-${cellIndex}`,
        className: "ds-matrix-cell",
        style: { whiteSpace: "nowrap", padding: "0 1px" }
      }, cell)))
    ),
    h("span", { className: "ds-matrix-delim is-right", "aria-hidden": "true", style: sideStyle("right") })
  );
}
function MathText({ text = "", className = "" } = {}) {
  const segments = parseMathSegments(text);
  return h(
    "span",
    {
      className: ("ds-math-text " + className).trim(),
      style: { whiteSpace: "pre-wrap", overflowWrap: "anywhere" }
    },
    segments.map((segment, index) => typeof segment === "string" ? segment : h(MathMatrix, { key: `matrix-${index}`, kind: segment.kind, rows: segment.rows }))
  );
}

// client/course-reader.js
var css = `
.ds408{display:flex;flex-direction:column;gap:14px;color:var(--dsw-alias-label-primary,#20242b);min-width:0}
.ds408-toolbar{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
.ds408-btn{border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.25));border-radius:9px;background:transparent;color:inherit;padding:8px 15px;font-size:13px;font-weight:550;cursor:pointer;transition:background .15s,border-color .15s,filter .15s}
.ds408-btn:hover{background:rgba(91,140,255,.08);border-color:rgba(91,140,255,.35)}
.ds408-btn.primary{background:var(--dsw-alias-brand-primary,#5b8cff);border-color:transparent;color:#fff;font-weight:650}
.ds408-btn:disabled{opacity:.45;cursor:default}
/* 高优先级（.ds408 .ds408-select = 0,2,0）压过宿主主题的「类+元素」select 规则；对称 padding + 自适应高度保证文字垂直居中 */
.ds408 .ds408-select{height:auto;min-height:40px;line-height:1.5;border-radius:10px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.25));background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.05));color:inherit;font:inherit;font-size:13.5px;padding:8px 12px;margin:0;outline:none;cursor:pointer;width:100%;text-overflow:ellipsis;box-sizing:border-box}
.ds408 .ds408-select:focus{border-color:var(--dsw-alias-brand-primary,#5b8cff)}
.ds408-field{flex:1;min-width:180px;max-width:440px;display:flex;align-items:center;gap:8px}
.ds408-field-label{font-size:12px;font-weight:750;letter-spacing:1px;color:var(--dsw-alias-label-tertiary,#86909c);flex:none}
.ds408-hint{margin-left:auto}
.ds408-tag{font-size:11px;padding:3.5px 10px;border-radius:99px;background:rgba(127,127,127,.12);color:var(--dsw-alias-label-secondary,#667085);white-space:nowrap}
.ds408-tag.is-learning{background:rgba(245,158,11,.16);color:#b45309}
.ds408-tag.is-mastered{background:rgba(22,163,74,.14);color:#15803d}
.ds408-topbar{display:flex;align-items:center;gap:9px;flex-wrap:wrap;padding:12px 14px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.2));background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.04));border-radius:14px}
.ds408-reader{border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.2));background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.04));border-radius:15px;padding:24px 28px;min-height:440px;min-width:0}
.ds408-reader .ds408-prose{font-size:16.5px;line-height:2}
.ds408-reader .ds408-block{padding:16px 18px;margin-top:14px}
.ds408-reader .ds408-label{font-size:12px;margin-bottom:8px}
.ds408-heading{font-size:24px;font-weight:800;line-height:1.4;margin:0}
.ds408-label{font-size:11.5px;font-weight:750;color:var(--dsw-alias-label-tertiary,#86909c);letter-spacing:1px;text-transform:uppercase;margin-bottom:7px}
.ds408-prose{font-size:14px;line-height:1.9;white-space:pre-wrap;color:var(--dsw-alias-label-secondary,#596273);min-width:0;word-break:break-word}
.ds408-block{padding:14px 16px;border-radius:12px;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.07));border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.16));margin-top:12px}
.ds408-tags{display:flex;gap:7px;flex-wrap:wrap}
.ds408-section{padding:18px 0;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.16))}
.ds408-section:last-child{border-bottom:0}
.ds408-section h4{font-size:17px;margin:0 0 10px;font-weight:750}
.ds408-kp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:9px;margin-top:10px}
.ds408-kp{display:flex;align-items:center;gap:9px;text-align:left;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.18));border-radius:11px;background:transparent;color:inherit;padding:12px 14px;cursor:pointer;font:inherit;transition:border-color .15s,background .15s;flex-direction:column;align-items:stretch}
.ds408-kp:hover{border-color:rgba(91,140,255,.4);background:rgba(91,140,255,.07)}
.ds408-kp-top{display:flex;align-items:center;gap:8px}
.ds408-kp-title{font-size:13.5px;font-weight:650;flex:1;min-width:0;line-height:1.5}
.ds408-id{font-size:11px;color:var(--dsw-alias-label-tertiary,#86909c);font-family:ui-monospace,monospace;flex:none}
.ds408-pre{margin:10px 0 0;padding:13px 15px;border-radius:11px;background:var(--dsw-alias-bg-layer-3,rgba(127,127,127,.1));border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.16));font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:13px;line-height:1.7;overflow:auto;max-height:420px;white-space:pre}
.ds408-empty{padding:40px 14px;text-align:center;color:var(--dsw-alias-label-tertiary,#86909c);font-size:13.5px;line-height:1.8}
.ds408-error{padding:11px 14px;border-radius:10px;background:rgba(220,80,80,.1);color:#dc5050;font-size:13px;line-height:1.6}
@media(max-width:680px){.ds408-reader{padding:16px}.ds408-heading{font-size:20px}}
`;
async function getJson(path) {
  const response = await fetch(path, { headers: { accept: "application/json" } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.ok === false) throw new Error(data.error || `请求失败（${response.status}）`);
  return data;
}
async function postJson(path, body) {
  const response = await fetch(path, { method: "POST", headers: { accept: "application/json", "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.ok === false) throw new Error(data.error || `请求失败（${response.status}）`);
  return data;
}
var STATUS_TEXT = { learning: "学习中", mastered: "已掌握" };
function CourseReader({ apiBase = `${API}/cdb`, moduleKey = "", labels = {} } = {}) {
  useStyleOnce();
  const L = {
    outline: labels.outline || "本章知识框架",
    examPoints: labels.examPoints || "常见考点",
    knowledge: labels.knowledge || "知识点",
    keypoints: labels.keypoints || "核心公式",
    examples: labels.examples || "典型例题",
    exercises: labels.exercises || "配套练习",
    pitfalls: labels.pitfalls || "易错点"
  };
  const key = moduleKey || String(apiBase || "").split("/").pop() || "course";
  const [chapters, setChapters] = useState([]);
  const [chapterId, setChapterId] = useState("");
  const [chapter, setChapter] = useState(null);
  const [sectionIndex, setSectionIndex] = useState(null);
  const [sectionStatus, setSectionStatus] = useState({});
  const [revealed, setRevealed] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    if (typeof document === "undefined") return;
    let style = document.getElementById("dsh-study/course-reader.css");
    if (!style) {
      style = document.createElement("style");
      style.id = "dsh-study/course-reader.css";
      document.head.appendChild(style);
    }
    if (style.textContent !== css) style.textContent = css;
  }, []);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    getJson(`${apiBase}/chapters`).then((data) => {
      if (!alive) return;
      const list = data.chapters || [];
      setChapters(list);
      setChapterId((prev) => list.some((item2) => item2.id === prev) ? prev : list[0]?.id || "");
      setError("");
    }).catch((e) => {
      if (alive) setError(`读取章节失败：${e.message}`);
    }).finally(() => {
      if (alive) setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [apiBase]);
  useEffect(() => {
    if (!chapterId) {
      setChapter(null);
      return void 0;
    }
    let alive = true;
    getJson(`${apiBase}/chapter?id=${encodeURIComponent(chapterId)}`).then((data) => {
      if (alive) {
        setChapter(data.chapter);
        setSectionIndex(null);
        setRevealed({});
        setError("");
      }
    }).catch((e) => {
      if (alive) {
        setChapter(null);
        setError(`读取章节失败：${e.message}`);
      }
    });
    return () => {
      alive = false;
    };
  }, [chapterId, apiBase]);
  useEffect(() => {
    let alive = true;
    getJson(`${API}/course-progress?module=${encodeURIComponent(key)}`).then((data) => {
      if (alive) setSectionStatus(data.progress?.sections || {});
    }).catch(() => {
    });
    return () => {
      alive = false;
    };
  }, [key]);
  const sections = useMemo(() => chapter?.sections || [], [chapter]);
  const currentStatus = sectionIndex == null ? "" : sectionStatus[`${chapterId}#${sectionIndex}`]?.status || "";
  const setStatus = async (status) => {
    if (sectionIndex == null || !chapter) return;
    const sectionKey = `${chapterId}#${sectionIndex}`;
    try {
      await postJson(`${API}/course-progress`, { module: key, key: sectionKey, status });
      setSectionStatus((prev) => {
        const next = { ...prev };
        if (status === "not_started") delete next[sectionKey];
        else next[sectionKey] = { key: sectionKey, status };
        return next;
      });
      setError("");
    } catch (e) {
      setError(`保存学习状态失败：${e.message}`);
    }
  };
  useEffect(() => {
    if (!chapter || sectionIndex == null) return void 0;
    const onKey = (e) => {
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (e.key === "ArrowRight" && sectionIndex < sections.length - 1) {
        e.preventDefault();
        setSectionIndex(sectionIndex + 1);
      } else if (e.key === "ArrowLeft" && sectionIndex > 0) {
        e.preventDefault();
        setSectionIndex(sectionIndex - 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setStatus("learning");
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setStatus("mastered");
      } else if (e.key === "Escape") {
        e.preventDefault();
        setSectionIndex(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [chapter, sectionIndex, sections.length]);
  const lengthOf = (value) => Array.isArray(value) ? value.length : 0;
  const chipsOf = (section2) => [
    lengthOf(section2.body) ? ["要点", lengthOf(section2.body)] : null,
    lengthOf(section2.knowledge) ? [L.knowledge, lengthOf(section2.knowledge)] : null,
    lengthOf(section2.keypoints) || lengthOf(section2.formulas) ? [L.keypoints, lengthOf(section2.keypoints) + lengthOf(section2.formulas)] : null,
    lengthOf(section2.examples) ? [L.examples, lengthOf(section2.examples)] : null,
    lengthOf(section2.exercises) ? [L.exercises, lengthOf(section2.exercises)] : null,
    lengthOf(section2.pitfalls) ? [L.pitfalls, lengthOf(section2.pitfalls)] : null,
    section2.code ? ["代码", 0] : null
  ].filter(Boolean);
  const stats = chapter ? sections.reduce((acc, section2) => {
    acc.sections += 1;
    acc.points += lengthOf(section2.body) + lengthOf(section2.knowledge) + lengthOf(section2.keypoints);
    acc.knowledge += lengthOf(section2.knowledge);
    acc.formulas += lengthOf(section2.formulas) + lengthOf(section2.keypoints);
    acc.examples += lengthOf(section2.examples);
    acc.exercises += lengthOf(section2.exercises);
    acc.pitfalls += lengthOf(section2.pitfalls);
    acc.codes += section2.code ? 1 : 0;
    return acc;
  }, { sections: 0, points: 0, knowledge: 0, formulas: 0, examples: 0, exercises: 0, pitfalls: 0, codes: 0 }) : null;
  const tiles = stats ? [
    { key: "sections", value: stats.sections, label: "小节" },
    { key: "points", value: stats.points, label: "知识要点", brand: true },
    stats.knowledge ? { key: "knowledge", value: stats.knowledge, label: L.knowledge } : null,
    stats.formulas ? { key: "formulas", value: stats.formulas, label: L.keypoints } : null,
    stats.examples ? { key: "examples", value: stats.examples, label: L.examples } : null,
    stats.exercises ? { key: "exercises", value: stats.exercises, label: L.exercises } : null,
    stats.pitfalls ? { key: "pitfalls", value: stats.pitfalls, label: L.pitfalls } : null,
    stats.codes ? { key: "codes", value: stats.codes, label: "示例代码" } : null
  ].filter(Boolean) : [];
  const statusTag = (status) => STATUS_TEXT[status] ? h("span", { className: `ds408-tag ${status === "mastered" ? "is-mastered" : "is-learning"}` }, STATUS_TEXT[status]) : null;
  const toggleAnswer = (answerKey) => setRevealed((prev) => ({ ...prev, [answerKey]: !prev[answerKey] }));
  const item = chapters.find((chapterItem) => chapterItem.id === chapterId);
  const overview = chapter ? h(
    "div",
    null,
    h("div", { className: "ds408-label" }, `${chapter.level || ""}${chapter.level ? " · " : ""}${item ? `${item.sectionCount} 节 · ${item.pointCount} 要点` : `${sections.length} 节`}`),
    h("h2", { className: "ds408-heading" }, chapter.title),
    chapter.summary ? h("p", { className: "ds408-prose", style: { marginTop: 10 } }, chapter.summary) : null,
    tiles.length ? h(
      "div",
      { className: "ds-cdb-overview", style: { marginTop: 14 } },
      ...tiles.map((tile) => h(
        "div",
        { key: tile.key, className: "ds-cdb-stat" + (tile.brand ? " is-brand" : "") },
        h("b", null, String(tile.value)),
        h("span", null, tile.label)
      ))
    ) : null,
    chapter.outline?.length ? h(
      "div",
      { className: "ds408-block" },
      h("div", { className: "ds408-label" }, L.outline),
      chapter.outline.map((item2, index) => h("div", { className: "ds408-prose", key: index }, `${index + 1}. `, h(MathText, { text: item2 })))
    ) : null,
    chapter.examPoints?.length ? h(
      "div",
      { className: "ds408-block" },
      h("div", { className: "ds408-label" }, L.examPoints),
      h("div", { className: "ds408-tags" }, chapter.examPoints.map((item2, index) => h("span", { className: "ds408-tag", key: index }, item2)))
    ) : null,
    h(
      "div",
      { className: "ds408-section", style: { marginTop: 18 } },
      h("div", { className: "ds408-label" }, "本节小节"),
      h(
        "div",
        { className: "ds408-kp-grid" },
        sections.map((section2, index) => {
          const chips = chipsOf(section2);
          const st = sectionStatus[`${chapterId}#${index}`]?.status || "";
          return h(
            "button",
            { className: "ds408-kp", type: "button", key: index, onClick: () => setSectionIndex(index) },
            h(
              "div",
              { className: "ds408-kp-top" },
              h("span", { className: "ds408-id" }, `${index + 1}`),
              h("span", { className: "ds408-kp-title" }, section2.title),
              statusTag(st)
            ),
            chips.length ? h(
              "div",
              { className: "ds-cdb-chips" },
              ...chips.map(([label, value], chipIndex) => h("span", { key: chipIndex, className: "ds-cdb-chip" }, label, value ? h("b", null, String(value)) : null))
            ) : null
          );
        })
      )
    )
  ) : h("div", { className: "ds408-empty" }, loading ? "正在读取章节…" : "从上方筛选器选择章节开始学习。");
  const section = sectionIndex == null ? null : sections[sectionIndex];
  const sectionView = section ? h(
    "div",
    null,
    h(
      "div",
      { className: "ds408-toolbar", style: { marginBottom: 10 } },
      h("button", { className: "ds408-btn", type: "button", onClick: () => setSectionIndex(null) }, "← 返回章节"),
      h("button", { className: "ds408-btn", type: "button", disabled: sectionIndex <= 0, onClick: () => setSectionIndex(sectionIndex - 1) }, "← 上一个"),
      h("span", { className: "ds408-id", style: { fontSize: 12.5 } }, `${sectionIndex + 1} / ${sections.length}`),
      h("button", { className: "ds408-btn", type: "button", disabled: sectionIndex >= sections.length - 1, onClick: () => setSectionIndex(sectionIndex + 1) }, "下一个 →"),
      h("span", { style: { flex: 1 } }),
      statusTag(currentStatus)
    ),
    h(
      "div",
      { className: "ds408-tags", style: { marginBottom: 10 } },
      h("span", { className: "ds408-tag" }, chapter.title),
      h("span", { className: "ds408-tag" }, "快捷键 ←/→ 切换 · ↑ 学习中 · ↓ 已掌握 · Esc 返回")
    ),
    h("h2", { className: "ds408-heading" }, section.title),
    section.body?.length ? h(
      "div",
      { className: "ds408-block", style: { borderLeft: "3px solid var(--dsw-alias-brand-primary,#5b8cff)" } },
      h("div", { className: "ds408-label" }, "要点正文"),
      section.body.map((line, index) => h("div", { className: "ds408-prose", key: index }, h(MathText, { text: line })))
    ) : null,
    section.knowledge?.length ? h(
      "div",
      { className: "ds408-block" },
      h("div", { className: "ds408-label" }, `${L.knowledge}（${section.knowledge.length} 条）`),
      section.knowledge.map((item2, index) => h("div", { className: "ds408-prose", key: index }, h(MathText, { text: item2 })))
    ) : null,
    (section.keypoints || section.formulas)?.length ? h(
      "div",
      { className: "ds408-block" },
      h("div", { className: "ds408-label" }, L.keypoints),
      (section.keypoints || section.formulas).map((line, index) => h("div", { className: "ds408-prose", key: index }, h(MathText, { text: line })))
    ) : null,
    section.code ? h("div", { className: "ds408-block" }, h("div", { className: "ds408-label" }, "示例代码"), h("pre", { className: "ds408-pre" }, section.code)) : null,
    section.examples?.length ? h(
      "div",
      { className: "ds408-block" },
      h("div", { className: "ds408-label" }, L.examples),
      section.examples.map((example, exampleIndex) => h(
        "div",
        { key: exampleIndex, style: { marginTop: exampleIndex ? 10 : 0 } },
        h("div", { className: "ds408-prose" }, `例 ${exampleIndex + 1}：`, h(MathText, { text: example.question })),
        (example.steps || []).map((step, stepIndex) => h("div", { className: "ds408-prose", key: stepIndex }, `第 ${stepIndex + 1} 步：`, h(MathText, { text: step }))),
        example.answer ? h("div", { className: "ds408-prose" }, "答案：", h(MathText, { text: example.answer })) : null
      ))
    ) : null,
    section.exercises?.length ? h(
      "div",
      { className: "ds408-block" },
      h("div", { className: "ds408-label" }, `${L.exercises}（${section.exercises.length} 题）`),
      section.exercises.map((exercise, exerciseIndex) => {
        const answerKey = `${chapterId}-${sectionIndex}-${exerciseIndex}`;
        return h(
          "div",
          { key: exerciseIndex, style: { marginTop: exerciseIndex ? 12 : 0 } },
          h(
            "div",
            { className: "ds408-toolbar" },
            h("div", { className: "ds408-prose", style: { flex: 1, minWidth: 0 } }, `${exerciseIndex + 1}. [${exercise.level}] `, h(MathText, { text: exercise.question })),
            h("button", { type: "button", className: "ds408-btn", onClick: () => toggleAnswer(answerKey) }, revealed[answerKey] ? "收起答案" : "查看答案")
          ),
          exercise.hint ? h("div", { className: "ds408-prose", style: { fontSize: 13.5 } }, "提示：", h(MathText, { text: exercise.hint })) : null,
          revealed[answerKey] ? [
            h("div", { className: "ds408-prose", key: "a" }, "答案：", h(MathText, { text: exercise.answer })),
            exercise.analysis?.length ? h(
              "div",
              { key: "analysis", style: { marginTop: 6 } },
              exercise.analysis.map((step, stepIndex) => h("div", { className: "ds408-prose", key: stepIndex }, `解析 ${stepIndex + 1}：`, h(MathText, { text: step })))
            ) : null
          ] : null
        );
      })
    ) : null,
    section.pitfalls?.length ? h(
      "div",
      { className: "ds408-block" },
      h("div", { className: "ds408-label" }, L.pitfalls),
      section.pitfalls.map((item2, index) => h("div", { className: "ds408-prose", key: index }, h(MathText, { text: item2 })))
    ) : null,
    h(
      "div",
      { className: "ds408-block" },
      h("div", { className: "ds408-label" }, "我的学习状态（快捷键 ↑ 学习中 · ↓ 已掌握）"),
      h(
        "div",
        { className: "ds408-toolbar" },
        h("button", { className: "ds408-btn" + (currentStatus === "learning" ? " primary" : ""), type: "button", onClick: () => setStatus("learning") }, "学习中"),
        h("button", { className: "ds408-btn" + (currentStatus === "mastered" ? " primary" : ""), type: "button", onClick: () => setStatus("mastered") }, "已掌握"),
        h("button", { className: "ds408-btn", type: "button", onClick: () => setStatus("not_started") }, "重置状态")
      )
    )
  ) : null;
  return h(
    "div",
    { className: "ds408" },
    error ? h("div", { className: "ds408-error", role: "alert" }, error) : null,
    h(
      "div",
      { className: "ds408-topbar" },
      h(
        "label",
        { className: "ds408-field" },
        h("span", { className: "ds408-field-label" }, "章节"),
        h(
          "select",
          { style: { height: "auto", minHeight: "40px", padding: "8px 12px", lineHeight: 1.5, boxSizing: "border-box" }, className: "ds408-select", value: chapterId, onChange: (e) => {
            if (e.target.value) setChapterId(e.target.value);
          }, "aria-label": "选择章节" },
          h("option", { value: "" }, loading ? "正在读取章节…" : "选择章节"),
          chapters.map((item2) => h("option", { key: item2.id, value: item2.id }, `${item2.id} ${item2.title}`))
        )
      ),
      h(
        "label",
        { className: "ds408-field" },
        h("span", { className: "ds408-field-label" }, "小节"),
        h(
          "select",
          { style: { height: "auto", minHeight: "40px", padding: "8px 12px", lineHeight: 1.5, boxSizing: "border-box" }, className: "ds408-select", value: sectionIndex == null ? "" : String(sectionIndex), onChange: (e) => {
            setSectionIndex(e.target.value === "" ? null : Number(e.target.value));
          }, "aria-label": "选择小节", disabled: !chapter },
          h("option", { value: "" }, "章节汇总"),
          sections.map((item2, index) => h("option", { key: index, value: index }, `${index + 1}. ${item2.title}`))
        )
      ),
      h("span", { className: "ds408-tag ds408-hint" }, "←/→ 切换 · ↑ 学习中 · ↓ 已掌握 · Esc 返回")
    ),
    h(
      "main",
      { className: "ds408-reader" },
      !chapter ? overview : sectionIndex == null ? overview : sectionView
    )
  );
}

// client/computer.js
var C_TABS = [
  { id: "basics", label: "系统学习", hint: "章节 · 知识点 · 练习 · 示例代码" },
  { id: "problems", label: "题目", hint: "含参考代码与解析" },
  { id: "library", label: "库函数汇总", hint: "按头文件分组" }
];
var C_MODULE_TAB = { "c-lang": "basics" };
var CPP_TABS = [
  { id: "basics", label: "系统学习", hint: "章节 · 知识点 · 练习 · 示例代码" },
  { id: "problems", label: "题目", hint: "含参考代码与解析" },
  { id: "library", label: "标准库速查", hint: "按头文件分组" }
];
var CPP_MODULE_TAB = { "cpp-lang": "basics" };
var PY_TABS = [
  { id: "basics", label: "系统学习", hint: "章节 · 知识点 · 练习 · 示例代码" },
  { id: "problems", label: "题目", hint: "含参考代码与解析" },
  { id: "library", label: "标准库速查", hint: "按模块分组" }
];
var PY_MODULE_TAB = { "py-lang": "basics" };
var JAVA_TABS = [
  { id: "basics", label: "系统学习", hint: "章节 · 知识点 · 练习 · 示例代码" },
  { id: "problems", label: "题目", hint: "含参考代码与解析" },
  { id: "library", label: "标准库速查", hint: "按分类分组" }
];
var JAVA_MODULE_TAB = { "java-lang": "basics" };
var GO_TABS = [
  { id: "basics", label: "系统学习", hint: "章节 · 知识点 · 练习 · 示例代码" },
  { id: "problems", label: "题目", hint: "含参考代码与解析" },
  { id: "library", label: "标准库速查", hint: "按分类分组" }
];
var GO_MODULE_TAB = { "go-lang": "basics" };
var MYSQL_TABS = [
  { id: "basics", label: "系统学习", hint: "章节 · 知识点 · 练习 · 示例 SQL" },
  { id: "problems", label: "SQL 练习", hint: "含参考 SQL 与解析" },
  { id: "library", label: "SQL 速查", hint: "按主题分类" }
];
var MYSQL_MODULE_TAB = { mysql: "basics" };
var HTML_TABS = [
  { id: "basics", label: "系统学习", hint: "章节 · 知识点 · 练习 · 示例代码" },
  { id: "problems", label: "HTML 练习", hint: "含参考代码与解析" },
  { id: "library", label: "标签速查", hint: "按主题分类" }
];
var HTML_MODULE_TAB = { html: "basics" };
var CSS_TABS = [
  { id: "basics", label: "系统学习", hint: "章节 · 知识点 · 练习 · 示例代码" },
  { id: "problems", label: "CSS 练习", hint: "含参考代码与解析" },
  { id: "library", label: "属性速查", hint: "按主题分类" }
];
var CSS_MODULE_TAB = { css: "basics" };
var C_DIFFICULTIES = ["", "入门", "简单", "中等"];
var BOOK_BY_API_BASE = {
  cdb: "c",
  cppdb: "cpp",
  pydb: "py",
  javadb: "java",
  godb: "go",
  mysqldb: "mysql",
  htmldb: "html",
  cssdb: "css",
  mathdb: "math",
  lineardb: "linear",
  politicsdb: "politics"
};
function LessonPlayer({ book, onExit }) {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [openDayIndex, setOpenDayIndex] = useState(-1);
  const [revealed, setRevealed] = useState({});
  const [grades, setGrades] = useState([]);
  const [diagGrade, setDiagGrade] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const toggle = (key) => setRevealed((prev) => ({ ...prev, [key]: !prev[key] }));
  const loadPlan = useCallback(async (silent) => {
    if (!silent) setLoading(true);
    try {
      const res = await jsonFetch(`${API}/lessons/${book}`);
      setPlan(res);
      setErr("");
      return res;
    } catch (e) {
      setErr(`读取微课失败：${e.message}`);
      return null;
    } finally {
      if (!silent) setLoading(false);
    }
  }, [book]);
  useEffect(() => {
    loadPlan();
  }, [loadPlan]);
  useEffect(() => {
    if (plan?.roadmap && openDayIndex < 0) setOpenDayIndex(plan.roadmap.currentDay - 1);
  }, [plan, openDayIndex]);
  const openLesson = async (id) => {
    setDetailLoading(true);
    setDetail(null);
    setRevealed({});
    try {
      const res = await jsonFetch(`${API}/lessons/${book}/lesson?id=${encodeURIComponent(id)}`);
      setDetail(res.lesson);
      setGrades((res.lesson.progress?.results || []).slice(0, res.lesson.quiz.length));
      setDiagGrade(res.lesson.progress?.diagnostic || "");
      setErr("");
    } catch (e) {
      setErr(`读取微课失败：${e.message}`);
    } finally {
      setDetailLoading(false);
    }
  };
  const setSpan = async (span) => {
    setBusy(true);
    try {
      await jsonFetch(`${API}/lessons/roadmap`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ book, span })
      });
      await loadPlan(true);
      setMsg(span === 7 ? "已选择 7 天速通路线" : "已选择 21 天稳扎路线");
    } catch (e) {
      setErr(`切换路线失败：${e.message}`);
    } finally {
      setBusy(false);
    }
  };
  const gradeQuiz = (index, correct) => {
    setGrades((prev) => {
      const next = [...prev];
      next[index] = correct;
      return next;
    });
  };
  const finish = async () => {
    if (!detail || busy) return;
    setBusy(true);
    try {
      await jsonFetch(`${API}/lessons/${book}/progress`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: detail.id, results: grades, diagnostic: diagGrade || void 0 })
      });
      await loadPlan(true);
      await openLesson(detail.id);
      setMsg("本节已完成，即时测结果已计入学习统计");
    } catch (e) {
      setErr(`提交微课失败：${e.message}`);
    } finally {
      setBusy(false);
    }
  };
  const openNext = () => {
    if (detail?.next) openLesson(detail.next.id);
  };
  if (loading) {
    return h("div", { className: "ds-card" }, h("div", { className: "ds-empty" }, "正在生成微课路线…"));
  }
  const roadmap = plan?.roadmap || null;
  const dayList = roadmap?.days || [];
  const activeDay = dayList[openDayIndex] || dayList[roadmap?.currentDay - 1] || dayList[0] || null;
  const gradedAll = detail ? grades.filter((row) => row === true || row === false).length >= detail.quiz.length : false;
  return h(
    "div",
    { className: "ds-col", style: { gap: "12px" } },
    err ? h("div", { className: "ds-err", role: "alert" }, err) : null,
    msg ? h("div", { className: "ds-msg", role: "status" }, msg) : null,
    h(
      "div",
      { className: "ds-card", style: { gap: "12px" } },
      h(
        "div",
        { className: "ds-row" },
        h("div", { className: "ds-card-title" }, `${plan?.name || ""} · 微课路线`),
        h("span", { className: "ds-spacer" }),
        h(
          "div",
          { className: "ds-lesson-days", role: "group", "aria-label": "路线跨度" },
          [7, 21].map((span) => h("button", {
            key: span,
            type: "button",
            disabled: busy,
            className: "ds-tab" + (roadmap?.span === span ? " is-active" : ""),
            onClick: () => setSpan(span)
          }, `${span} 天`))
        ),
        h("button", { type: "button", className: "ds-btn ds-btn3", onClick: onExit }, "返回章节")
      ),
      h(
        "div",
        { className: "ds-hint" },
        roadmap ? `已完成 ${roadmap.doneTotal}/${roadmap.totalLessons} 节 · 今天是第 ${roadmap.currentDay} 天` : "先把微课分到每天，再按天推进；完成状态由即时测结果驱动，不靠勾选。"
      ),
      dayList.length ? h(
        "div",
        { className: "ds-lesson-days" },
        dayList.map((day, index) => h(
          "button",
          {
            key: day.day,
            type: "button",
            className: "ds-lesson-day" + (index === openDayIndex ? " is-today" : "") + (day.isPast ? " is-past" : ""),
            onClick: () => setOpenDayIndex(index)
          },
          h("b", null, `第 ${day.day} 天`),
          h("span", null, `${day.done}/${day.total} 节`)
        ))
      ) : null,
      activeDay ? h(
        "div",
        { className: "ds-lesson-list" },
        activeDay.lessons.length ? activeDay.lessons.map((lesson) => h(
          "button",
          {
            key: lesson.id,
            type: "button",
            className: "ds-lesson-row" + (lesson.done ? " is-done" : ""),
            onClick: () => openLesson(lesson.id)
          },
          h("span", { className: "ds-lesson-dot" }),
          h("span", { className: "ds-lesson-title" }, lesson.title),
          h("span", { className: "ds-lesson-meta" }, `${lesson.minutes} 分钟`)
        )) : h("div", { className: "ds-empty" }, "这一天没有排微课，可以去别的天看看。")
      ) : null
    ),
    detailLoading ? h("div", { className: "ds-card" }, h("div", { className: "ds-empty" }, "正在读取微课…")) : detail ? h(
      "div",
      { className: "ds-card", style: { gap: "14px" } },
      h(
        "div",
        { className: "ds-row" },
        h("h3", { className: "ds-detail-title" }, detail.title),
        h("span", { className: "ds-badge" }, `${detail.minutes} 分钟`),
        detail.day ? h("span", { className: "ds-session-tag" }, `路线第 ${detail.day.day} 天`) : null,
        detail.progress?.done ? h("span", { className: "ds-session-tag is-review" }, "已完成") : null,
        h("span", { className: "ds-spacer" }),
        detail.next ? h(
          "button",
          { type: "button", className: "ds-btn ds-btn3", onClick: openNext },
          `下一节：${detail.next.title}`
        ) : null
      ),
      detail.chapterTitle ? h("div", { className: "ds-hint" }, detail.chapterTitle) : null,
      detail.diagnostic ? h(
        "div",
        { className: "ds-lesson-quiz" },
        h(
          "div",
          { className: "ds-row" },
          h("span", { className: "ds-badge" }, "课前诊断"),
          h("span", { className: "ds-hint" }, "先自测再学：会了可以快速过，不会就认真读")
        ),
        h("div", { className: "ds-cdb-p" }, h(MathText, { text: detail.diagnostic.prompt })),
        detail.diagnostic.hint ? h(
          "button",
          { type: "button", className: "ds-btn ds-btn3", onClick: () => toggle("diag-hint") },
          revealed["diag-hint"] ? "收起提示" : "看提示"
        ) : null,
        revealed["diag-hint"] && detail.diagnostic.hint ? h("div", { className: "ds-hint" }, "提示：", h(MathText, { text: detail.diagnostic.hint })) : null,
        h(
          "button",
          { type: "button", className: "ds-btn ds-btn3", onClick: () => toggle("diag-answer") },
          revealed["diag-answer"] ? "收起答案" : "看答案"
        ),
        revealed["diag-answer"] ? h("div", { className: "ds-cdb-p" }, "答案：", h(MathText, { text: detail.diagnostic.answer })) : null,
        h(
          "div",
          { className: "ds-row" },
          h("span", { className: "ds-hint" }, "自评："),
          h("button", {
            type: "button",
            className: "ds-type-chip" + (diagGrade === "known" ? " is-on" : ""),
            onClick: () => setDiagGrade("known")
          }, "已经会了"),
          h("button", {
            type: "button",
            className: "ds-type-chip" + (diagGrade === "unknown" ? " is-on" : ""),
            onClick: () => setDiagGrade("unknown")
          }, "还不熟")
        )
      ) : null,
      detail.content.body.length ? h(
        "div",
        { className: "ds-grammar-section" },
        h("div", { className: "ds-grammar-label" }, "本节内容"),
        ...detail.content.body.map((line, i) => h("p", {
          key: `body-${i}`,
          className: "ds-cdb-p"
        }, h(MathText, { text: line })))
      ) : null,
      detail.content.knowledge.length ? h(
        "div",
        { className: "ds-grammar-section" },
        h("div", { className: "ds-grammar-label" }, "知识点"),
        h(
          "div",
          { className: "ds-knowledge-list" },
          ...detail.content.knowledge.map((item, i) => h("div", {
            key: `kn-${i}`,
            className: "ds-knowledge-item"
          }, h(MathText, { text: item })))
        )
      ) : null,
      detail.content.keypoints.length ? h(
        "div",
        { className: "ds-grammar-section" },
        h("div", { className: "ds-grammar-label" }, "核心公式"),
        h(
          "div",
          { className: "ds-math-lines" },
          ...detail.content.keypoints.map((line, i) => h("div", {
            key: `kp-${i}`,
            className: "ds-math-line"
          }, h(MathText, { text: line })))
        )
      ) : null,
      detail.content.code ? h("pre", { className: "ds-pre" }, detail.content.code) : null,
      detail.content.pitfalls.length ? h(
        "div",
        { className: "ds-grammar-section" },
        h("div", { className: "ds-grammar-label" }, "易错点"),
        h(
          "div",
          { className: "ds-grammar-pitfalls" },
          ...detail.content.pitfalls.map((item, i) => h("div", {
            key: `pf-${i}`,
            className: "ds-grammar-pitfall"
          }, h(MathText, { text: item })))
        )
      ) : null,
      detail.quiz.length ? h(
        "div",
        { className: "ds-grammar-section" },
        h("div", { className: "ds-grammar-label" }, `课后即时测（${detail.quiz.length} 题）`),
        ...detail.quiz.map((item, i) => {
          const grade = grades[i];
          return h(
            "div",
            { key: `quiz-${i}`, className: "ds-lesson-quiz" },
            h(
              "div",
              { className: "ds-cdb-p" },
              h("b", null, `${i + 1}. `),
              h(MathText, { text: item.prompt })
            ),
            item.hint ? h(
              "button",
              { type: "button", className: "ds-btn ds-btn3", onClick: () => toggle(`q-${i}-hint`) },
              revealed[`q-${i}-hint`] ? "收起提示" : "看提示"
            ) : null,
            revealed[`q-${i}-hint`] && item.hint ? h("div", { className: "ds-hint" }, "提示：", h(MathText, { text: item.hint })) : null,
            h(
              "button",
              { type: "button", className: "ds-btn ds-btn3", onClick: () => toggle(`q-${i}-answer`) },
              revealed[`q-${i}-answer`] ? "收起答案" : "先自己作答，再看答案"
            ),
            revealed[`q-${i}-answer`] ? h("div", { className: "ds-cdb-p" }, "答案：", h(MathText, { text: item.answer })) : null,
            h(
              "div",
              { className: "ds-row" },
              h("span", { className: "ds-hint" }, "对照答案自评："),
              h("button", {
                type: "button",
                className: "ds-type-chip" + (grade === true ? " is-on" : ""),
                onClick: () => gradeQuiz(i, true)
              }, "会了"),
              h("button", {
                type: "button",
                className: "ds-type-chip" + (grade === false ? " is-on" : ""),
                onClick: () => gradeQuiz(i, false)
              }, "没会")
            )
          );
        })
      ) : null,
      h(
        "div",
        { className: "ds-session-actions" },
        h("button", {
          type: "button",
          className: "ds-btn",
          disabled: busy,
          onClick: finish
        }, detail.progress?.done ? "重新提交本节结果" : "完成本节"),
        detail.next ? h(
          "button",
          { type: "button", className: "ds-btn ds-btn2", disabled: busy, onClick: openNext },
          `下一节：${detail.next.title}`
        ) : null,
        h(
          "span",
          { className: "ds-hint" },
          gradedAll ? "全部自评完成" : `已自评 ${grades.filter((row) => row === true || row === false).length}/${detail.quiz.length} 题`
        )
      )
    ) : h(
      "div",
      { className: "ds-card" },
      h("div", { className: "ds-empty" }, "从上面的路线里选一节微课开始：课前诊断 → 正文 → 课后即时测。")
    )
  );
}
function CBasicsView({ apiBase = `${API}/cdb`, labels = {} } = {}) {
  const lessonBook = BOOK_BY_API_BASE[String(apiBase || "").split("/").pop()] || "";
  const [lessonOpen, setLessonOpen] = useState(false);
  return h(
    "div",
    { className: "ds-col" },
    lessonBook ? h(
      "div",
      { className: "ds-lesson-strip" },
      h("button", {
        type: "button",
        className: "ds-btn" + (lessonOpen ? " ds-btn2" : ""),
        onClick: () => setLessonOpen((prev) => !prev)
      }, lessonOpen ? "退出微课" : "微课 · 每节 5-8 分钟"),
      h("span", { className: "ds-hint" }, "课前诊断 → 正文 → 即时测，7 / 21 天路线图，完成状态由测验结果驱动")
    ) : null,
    lessonOpen && lessonBook ? h(LessonPlayer, { book: lessonBook, onExit: () => setLessonOpen(false) }) : h(CourseReader, { apiBase, moduleKey: String(apiBase || "").split("/").pop() || "course", labels })
  );
}
function CProblemsView({ apiBase = `${API}/cdb` } = {}) {
  const [rows, setRows] = useState([]);
  const [tags, setTags] = useState([]);
  const [knowledgePoints, setKnowledgePoints] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [knowledge, setKnowledge] = useState("");
  const [tag, setTag] = useState("");
  const [filterMode, setFilterMode] = useState("");
  const [selectedId, setSelectedId] = useLastId(`cdb-problem:${apiBase}`);
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  useEffect(() => {
    setKnowledge("");
    setTag("");
    setDifficulty("");
    setFilterMode("");
    setKnowledgePoints([]);
    setTags([]);
    setPage(1);
  }, [apiBase]);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), pageSize: "200" });
    if (query) params.set("q", query);
    if (difficulty) params.set("difficulty", difficulty);
    if (knowledge) params.set("knowledge", knowledge);
    else if (tag) params.set("tag", tag);
    jsonFetch(`${apiBase}/problems?${params.toString()}`).then((data) => {
      if (!alive) return;
      const list = data.problems || [];
      setRows(list);
      setTags(data.tags || []);
      setKnowledgePoints(data.knowledgePoints || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
      setSelectedId((prev) => list.some((item) => item.id === prev) ? prev : list[0]?.id || "");
      setErr("");
    }).catch((e) => {
      if (alive) setErr(`读取题目失败：${e.message}`);
    }).finally(() => {
      if (alive) setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [query, difficulty, knowledge, tag, page]);
  useEffect(() => {
    if (!selectedId) {
      setProblem(null);
      return void 0;
    }
    let alive = true;
    jsonFetch(`${apiBase}/problem?id=${encodeURIComponent(selectedId)}`).then((data) => {
      if (alive) {
        setProblem(data.problem);
        setErr("");
      }
    }).catch((e) => {
      if (alive) setErr(`读取题目失败：${e.message}`);
    });
    return () => {
      alive = false;
    };
  }, [selectedId]);
  const applySearch = (event) => {
    if (event) event.preventDefault();
    setPage(1);
    setQuery(queryInput.trim());
  };
  const chooseDifficulty = (value) => {
    setPage(1);
    setDifficulty(value);
  };
  const chooseKnowledge = (value) => {
    setPage(1);
    setKnowledge(value);
    setTag("");
  };
  const chooseTag = (value) => {
    setPage(1);
    setKnowledge("");
    setTag(value);
  };
  const resetFilters = () => {
    setPage(1);
    setKnowledge("");
    setTag("");
    setDifficulty("");
    setFilterMode("");
  };
  const openKnowledgeFilter = () => {
    setPage(1);
    setDifficulty("");
    setFilterMode("knowledge");
  };
  const openDifficultyFilter = () => {
    setPage(1);
    setKnowledge("");
    setTag("");
    setFilterMode("difficulty");
  };
  const patchProgress = async (patch) => {
    if (!problem) return;
    setBusy("progress");
    setErr("");
    try {
      const data = await jsonFetch(`${apiBase}/problem/progress`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: problem.id, ...patch })
      });
      setProblem((prev) => prev ? { ...prev, progress: data.progress } : prev);
      setRows((prev) => prev.map((item) => item.id === problem.id ? { ...item, progress: data.progress } : item));
    } catch (e) {
      setErr(`更新进度失败：${e.message}`);
    } finally {
      setBusy("");
    }
  };
  const done = problem?.progress?.status === "done";
  const starred = problem?.progress?.star === true;
  return h(
    "div",
    { className: "ds-col" },
    err ? h("div", { className: "ds-err", role: "alert" }, err) : null,
    h(
      "div",
      { className: "ds-row" },
      h(
        "form",
        { className: "ds-search", onSubmit: applySearch },
        h("input", {
          className: "ds-input",
          value: queryInput,
          placeholder: "搜索题目、知识点",
          onChange: (event) => setQueryInput(event.target.value)
        })
      ),
      h("button", { type: "button", className: "ds-btn ds-btn2", onClick: applySearch }, "搜索"),
      h("span", { className: "ds-hint" }, `共 ${total} 题 · 左侧列表可滚动`),
      h(CDBPager, { page, pages, onPage: setPage })
    ),
    h(
      "div",
      { className: "ds-chipbar" + (filterMode === "knowledge" ? " is-wrap" : "") },
      h("button", {
        key: "all",
        type: "button",
        className: "ds-chip" + (!knowledge && !tag && !difficulty ? " is-on" : ""),
        onClick: resetFilters
      }, "全部"),
      filterMode === "knowledge" ? knowledgePoints.length ? knowledgePoints.map((item) => h("button", {
        key: `kp-${item.id}`,
        type: "button",
        className: "ds-chip" + (knowledge === item.id ? " is-on" : ""),
        title: `${item.title} · ${item.count} 道题`,
        onClick: () => chooseKnowledge(item.id)
      }, item.name)) : tags.map((item) => h("button", {
        key: `tag-${item.name}`,
        type: "button",
        className: "ds-chip" + (tag === item.name ? " is-on" : ""),
        title: `${item.count} 道题`,
        onClick: () => chooseTag(item.name)
      }, item.name)) : filterMode === "difficulty" ? C_DIFFICULTIES.slice(1).map((item) => h("button", {
        key: `diff-${item}`,
        type: "button",
        className: "ds-chip" + (difficulty === item ? " is-on" : ""),
        onClick: () => chooseDifficulty(item)
      }, item)) : [
        h("button", {
          key: "open-knowledge",
          type: "button",
          className: "ds-chip",
          onClick: openKnowledgeFilter
        }, "知识点"),
        h("button", {
          key: "open-difficulty",
          type: "button",
          className: "ds-chip",
          onClick: openDifficultyFilter
        }, "难度")
      ]
    ),
    h(
      "div",
      { className: "ds-cdb" },
      h(
        "div",
        { className: "ds-card ds-cdb-list" },
        h(
          "div",
          { className: "ds-cdb-side" },
          loading && !rows.length ? h("div", { className: "ds-empty" }, "正在读取题目…") : rows.length ? rows.map((item) => h(
            "button",
            {
              key: item.id,
              type: "button",
              className: "ds-cdb-item" + (item.id === selectedId ? " is-active" : ""),
              onClick: () => setSelectedId(item.id)
            },
            h(
              "span",
              { className: "ds-row" },
              h("span", { className: "ds-cdb-item-title" }, item.title),
              h("span", { className: "ds-spacer" }),
              item.progress?.status === "done" ? h("span", { className: "ds-status is-mastered" }, "已做") : null
            ),
            h(
              "span",
              { className: "ds-cdb-item-meta" },
              `${item.difficulty}${item.knowledgeName ? " · " + item.knowledgeName : item.tags?.length ? " · " + item.tags.join(" / ") : ""}`
            )
          )) : h("div", { className: "ds-empty" }, "没有匹配的题目")
        )
      ),
      h(
        "div",
        { key: `problem-${selectedId || "empty"}`, className: "ds-card ds-cdb-body" },
        problem ? [
          h(
            "div",
            { key: "head", className: "ds-row" },
            h("h3", { className: "ds-detail-title" }, problem.title),
            h("span", { className: "ds-cdb-diff" }, problem.difficulty),
            h("span", { className: "ds-spacer" }),
            h("button", {
              type: "button",
              className: "ds-btn3",
              disabled: busy === "progress",
              onClick: () => patchProgress({ status: done ? "todo" : "done" })
            }, done ? "标记未做" : "标记已做"),
            h("button", {
              type: "button",
              className: "ds-btn3",
              disabled: busy === "progress",
              onClick: () => patchProgress({ star: !starred })
            }, starred ? "取消收藏" : "收藏")
          ),
          problem.knowledgeName ? h(
            "div",
            { key: "knowledge", className: "ds-cdb-tags" },
            h("span", { className: "ds-cdb-tag" }, `知识点：${problem.knowledgeName}`)
          ) : problem.tags?.length ? h(
            "div",
            { key: "tags", className: "ds-cdb-tags" },
            problem.tags.map((tag2) => h("span", { key: tag2, className: "ds-cdb-tag" }, tag2))
          ) : null,
          h("p", { key: "statement", className: "ds-cdb-p" }, problem.statement),
          h(
            "div",
            { key: "io", className: "ds-two-col" },
            h(
              "div",
              { className: "ds-card" },
              h("div", { className: "ds-card-title" }, "输入"),
              h("p", { className: "ds-cdb-p" }, problem.input)
            ),
            h(
              "div",
              { className: "ds-card" },
              h("div", { className: "ds-card-title" }, "输出"),
              h("p", { className: "ds-cdb-p" }, problem.output)
            )
          ),
          problem.sample?.length ? h(
            "div",
            { key: "sample" },
            h("div", { className: "ds-label", style: { marginBottom: "4px" } }, "样例"),
            h("pre", { className: "ds-pre" }, problem.sample.join("\n"))
          ) : null,
          problem.hint ? h("div", { key: "hint", className: "ds-msg" }, `提示：${problem.hint}`) : null,
          h(
            "div",
            { key: "code" },
            h("div", { className: "ds-label", style: { marginBottom: "4px" } }, "参考代码"),
            h("pre", { className: "ds-pre" }, problem.code)
          ),
          problem.explain?.length ? h(
            "div",
            { key: "explain" },
            h("div", { className: "ds-label", style: { marginBottom: "4px" } }, "解析"),
            ...problem.explain.map((line, index) => h("p", {
              key: index,
              className: "ds-cdb-p"
            }, line))
          ) : null
        ] : h("div", { className: "ds-empty" }, "从左侧选择一道题目。")
      )
    )
  );
}
function CLibraryView({ apiBase = `${API}/cdb`, noun = "库函数", groupNoun = "头文件", searchPlaceholder = "搜索函数名、原型或说明" } = {}) {
  const [headers, setHeaders] = useState([]);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [header, setHeader] = useState("");
  const [selected, setSelected] = useState(null);
  const [fn, setFn] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  useEffect(() => {
    let alive = true;
    jsonFetch(`${apiBase}/headers`).then((data) => {
      if (alive) setHeaders(data.headers || []);
    }).catch((e) => {
      if (alive) setErr(`读取${groupNoun}失败：${e.message}`);
    });
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    if (!query && !header) {
      setRows([]);
      setTotal(0);
      setPages(1);
      setSelected(null);
      setFn(null);
      setLoading(false);
      return void 0;
    }
    let alive = true;
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), pageSize: "100" });
    if (query) params.set("q", query);
    if (header) params.set("header", header);
    jsonFetch(`${apiBase}/functions?${params.toString()}`).then((data) => {
      if (!alive) return;
      const list = data.functions || [];
      setRows(list);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
      setSelected((prev) => list.some((item) => item.name === prev?.name && item.headerId === prev?.headerId) ? prev : list[0] || null);
      setErr("");
    }).catch((e) => {
      if (alive) setErr(`读取${noun}失败：${e.message}`);
    }).finally(() => {
      if (alive) setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [query, header, page]);
  useEffect(() => {
    if (!selected?.name) {
      setFn(null);
      return void 0;
    }
    let alive = true;
    jsonFetch(`${apiBase}/function?name=${encodeURIComponent(selected.name)}&header=${encodeURIComponent(selected.headerId)}`).then((data) => {
      if (alive) {
        setFn(data.function);
        setErr("");
      }
    }).catch((e) => {
      if (alive) setErr(`读取${noun}失败：${e.message}`);
    });
    return () => {
      alive = false;
    };
  }, [selected?.name, selected?.headerId]);
  const applySearch = (event) => {
    if (event) event.preventDefault();
    setPage(1);
    setQuery(queryInput.trim());
  };
  const toggleGroup = (id) => {
    setPage(1);
    setHeader((prev) => prev === id ? "" : id);
  };
  const groups = [];
  const groupIndex = /* @__PURE__ */ new Map();
  for (const item of rows) {
    let group = groupIndex.get(item.headerId);
    if (!group) {
      group = {
        id: item.headerId,
        name: item.headerName,
        items: [],
        summary: headers.find((header2) => header2.id === item.headerId)?.summary || ""
      };
      groupIndex.set(item.headerId, group);
      groups.push(group);
    }
    group.items.push(item);
  }
  const searching = Boolean(query);
  const directory = !searching;
  const itemsByGroup = /* @__PURE__ */ new Map();
  for (const item of rows) {
    if (!itemsByGroup.has(item.headerId)) itemsByGroup.set(item.headerId, []);
    itemsByGroup.get(item.headerId).push(item);
  }
  const displayTotal = directory && !header ? headers.reduce((sum, item) => sum + (item.count || 0), 0) : total;
  const renderItem = (item) => h(
    "button",
    {
      key: `${item.headerId}:${item.name}`,
      type: "button",
      className: "ds-cdb-item" + (selected?.name === item.name && selected?.headerId === item.headerId ? " is-active" : ""),
      onClick: () => setSelected(item)
    },
    h("span", { className: "ds-cdb-item-title" }, item.name),
    h("span", { className: "ds-cdb-item-meta" }, item.desc)
  );
  return h(
    "div",
    { className: "ds-col" },
    err ? h("div", { className: "ds-err", role: "alert" }, err) : null,
    h(
      "div",
      { className: "ds-row" },
      h(
        "form",
        { className: "ds-search", onSubmit: applySearch },
        h("input", {
          className: "ds-input",
          value: queryInput,
          placeholder: searchPlaceholder,
          onChange: (event) => setQueryInput(event.target.value)
        })
      ),
      h("button", { type: "button", className: "ds-btn ds-btn2", onClick: applySearch }, "搜索"),
      h("span", { className: "ds-hint" }, `共 ${displayTotal} 个条目`)
    ),
    h(
      "div",
      { className: "ds-cdb" },
      h(
        "div",
        { className: "ds-card ds-cdb-list" },
        h(
          "div",
          { className: "ds-cdb-side" },
          directory ? headers.map((hdr) => {
            const open = header === hdr.id;
            const items = itemsByGroup.get(hdr.id) || [];
            return h(
              "div",
              { key: hdr.id, className: "ds-cdb-group" },
              h(
                "button",
                {
                  type: "button",
                  className: "ds-cdb-dir-head" + (open ? " is-open" : ""),
                  onClick: () => toggleGroup(hdr.id),
                  title: hdr.summary || ""
                },
                h("span", { className: "ds-cdb-group-name" }, hdr.name),
                h("span", { className: "ds-cdb-group-line" }),
                h("span", { className: "ds-cdb-group-count" }, `${hdr.count} 个`)
              ),
              open ? items.map(renderItem) : null
            );
          }) : loading && !rows.length ? h("div", { className: "ds-empty" }, `正在读取${noun}…`) : rows.length ? groups.map((group) => h(
            "div",
            { key: group.id, className: "ds-cdb-group" },
            h(
              "div",
              { className: "ds-cdb-group-head", title: group.summary },
              h("span", { className: "ds-cdb-group-name" }, group.name),
              h("span", { className: "ds-cdb-group-line" }),
              h("span", { className: "ds-cdb-group-count" }, `${group.items.length} 个`)
            ),
            group.items.map(renderItem)
          )) : h("div", { className: "ds-empty" }, `没有匹配的${noun}`)
        )
      ),
      h(
        "div",
        { key: `fn-${selected?.headerId || ""}-${selected?.name || "empty"}`, className: "ds-card ds-cdb-body" },
        fn ? [
          h(
            "div",
            { key: "head", className: "ds-row" },
            h("h3", { className: "ds-detail-title" }, fn.name),
            h("span", { className: "ds-badge" }, fn.headerName),
            h("span", { className: "ds-cdb-tag" }, fn.category)
          ),
          h("pre", { key: "proto", className: "ds-cdb-proto" }, fn.prototype),
          h("p", { key: "desc", className: "ds-cdb-p" }, fn.desc),
          h(
            "div",
            { key: "params", className: "ds-cdb-section" },
            h("h4", { className: "ds-cdb-h4" }, "参数"),
            h("p", { className: "ds-cdb-p" }, fn.params)
          ),
          h(
            "div",
            { key: "returns", className: "ds-cdb-section" },
            h("h4", { className: "ds-cdb-h4" }, "返回值"),
            h("p", { className: "ds-cdb-p" }, fn.returns)
          ),
          fn.example ? h(
            "div",
            { key: "example", className: "ds-cdb-section" },
            h("h4", { className: "ds-cdb-h4" }, "示例"),
            h("pre", { className: "ds-pre" }, fn.example)
          ) : null,
          fn.notes ? h(
            "div",
            { key: "notes", className: "ds-cdb-section" },
            h("h4", { className: "ds-cdb-h4" }, "易错点"),
            h("p", { className: "ds-cdb-p" }, fn.notes)
          ) : null
        ] : h("div", { className: "ds-empty" }, `从左侧选择一个${noun}。`)
      )
    ),
    h(CDBPager, { page, pages, onPage: setPage })
  );
}
var C_PANEL = {
  title: "C 语言学习内容",
  tabs: C_TABS,
  moduleMap: C_MODULE_TAB,
  apiBase: `${API}/cdb`,
  noun: "库函数",
  groupNoun: "头文件"
};
var CPP_PANEL = {
  title: "C++ 学习内容",
  tabs: CPP_TABS,
  moduleMap: CPP_MODULE_TAB,
  apiBase: `${API}/cppdb`,
  noun: "标准库条目",
  groupNoun: "分类",
  searchPlaceholder: "搜索条目名、原型或说明"
};
var PY_PANEL = {
  title: "Python 学习内容",
  tabs: PY_TABS,
  moduleMap: PY_MODULE_TAB,
  apiBase: `${API}/pydb`,
  noun: "标准库条目",
  groupNoun: "分类",
  searchPlaceholder: "搜索条目名、原型或说明"
};
var JAVA_PANEL = {
  title: "Java 学习内容",
  tabs: JAVA_TABS,
  moduleMap: JAVA_MODULE_TAB,
  apiBase: `${API}/javadb`,
  noun: "标准库条目",
  groupNoun: "分类",
  searchPlaceholder: "搜索条目名、原型或说明"
};
var GO_PANEL = {
  title: "Go 学习内容",
  tabs: GO_TABS,
  moduleMap: GO_MODULE_TAB,
  apiBase: `${API}/godb`,
  noun: "标准库条目",
  groupNoun: "分类",
  searchPlaceholder: "搜索条目名、原型或说明"
};
var MYSQL_PANEL = {
  title: "MySQL 学习内容",
  tabs: MYSQL_TABS,
  moduleMap: MYSQL_MODULE_TAB,
  apiBase: `${API}/mysqldb`,
  noun: "语法条目",
  groupNoun: "分类",
  searchPlaceholder: "搜索语法、函数或说明"
};
var HTML_PANEL = {
  title: "HTML 学习内容",
  tabs: HTML_TABS,
  moduleMap: HTML_MODULE_TAB,
  apiBase: `${API}/htmldb`,
  noun: "标签与属性",
  groupNoun: "分类",
  searchPlaceholder: "搜索标签、属性或说明"
};
var CSS_PANEL = {
  title: "CSS 学习内容",
  tabs: CSS_TABS,
  moduleMap: CSS_MODULE_TAB,
  apiBase: `${API}/cssdb`,
  noun: "属性与规则",
  groupNoun: "分类",
  searchPlaceholder: "搜索属性、规则或说明"
};
function CLanguagePanel(props) {
  useStyleOnce();
  const config = props?.config || C_PANEL;
  const { tabs, moduleMap, apiBase, noun, groupNoun, searchPlaceholder, title } = config;
  const initial = props?.initialTab || moduleMap[props?.moduleId] || "basics";
  const [tab, setTab] = useState(tabs.some((item) => item.id === initial) ? initial : "basics");
  return h(
    "div",
    { className: "ds-col" },
    h(
      "div",
      { className: "ds-row" },
      h("div", { className: "ds-card-title" }, title),
      h("span", { className: "ds-hint" }, "选择一个子模块")
    ),
    h(
      "div",
      { className: "ds-cdb-tabs", role: "tablist" },
      tabs.map((item) => h(
        "button",
        {
          key: item.id,
          type: "button",
          role: "tab",
          "aria-selected": tab === item.id,
          className: "ds-cdb-tab" + (tab === item.id ? " is-active" : ""),
          onClick: () => setTab(item.id)
        },
        h("span", { className: "ds-cdb-tab-title" }, item.label),
        h("span", { className: "ds-cdb-tab-hint" }, item.hint)
      ))
    ),
    tab === "basics" ? h(CBasicsView, { apiBase }) : tab === "problems" ? h(CProblemsView, { apiBase }) : h(CLibraryView, { apiBase, noun, groupNoun, searchPlaceholder })
  );
}
function CppLanguagePanel(props) {
  return h(CLanguagePanel, { ...props, config: CPP_PANEL });
}
function PyLanguagePanel(props) {
  return h(CLanguagePanel, { ...props, config: PY_PANEL });
}
function JavaLanguagePanel(props) {
  return h(CLanguagePanel, { ...props, config: JAVA_PANEL });
}
function GoLanguagePanel(props) {
  return h(CLanguagePanel, { ...props, config: GO_PANEL });
}
function MysqlLanguagePanel(props) {
  return h(CLanguagePanel, { ...props, config: MYSQL_PANEL });
}
function HtmlLanguagePanel(props) {
  return h(CLanguagePanel, { ...props, config: HTML_PANEL });
}
function CssLanguagePanel(props) {
  return h(CLanguagePanel, { ...props, config: CSS_PANEL });
}
var PROGRAMMING_LANGS = [
  { id: "c-lang", name: "C 语言", short: "C", sub: "系统学习 · 题目练习 · 库函数汇总" },
  { id: "cpp-lang", name: "C++", short: "C++", sub: "系统学习 · 题目练习 · 标准库速查" },
  { id: "py-lang", name: "Python", short: "Py", sub: "系统学习 · 题目练习 · 标准库速查" },
  { id: "java-lang", name: "Java", short: "Java", sub: "系统学习 · 题目练习 · 标准库速查" },
  { id: "go-lang", name: "Go", short: "Go", sub: "系统学习 · 题目练习 · 标准库速查" },
  { id: "mysql", name: "MySQL", short: "My", sub: "系统学习 · SQL 练习 · 语法速查" },
  { id: "html", name: "HTML", short: "H", sub: "系统学习 · HTML 练习 · 标签速查" },
  { id: "css", name: "CSS", short: "CS", sub: "系统学习 · CSS 练习 · 属性速查" }
];
var PROGRAMMING_LANG_BY_ID = new Map(PROGRAMMING_LANGS.map((lang) => [lang.id, lang]));
function ProgrammingLanguagePanel(props) {
  useStyleOnce();
  return h(
    "div",
    { className: "ds-col" },
    h(
      "div",
      { className: "ds-row" },
      h("div", { className: "ds-card-title" }, "编程语言"),
      h("span", { className: "ds-hint" }, "选择一门语言进入学习")
    ),
    h(
      "div",
      { className: "ds-grid" },
      PROGRAMMING_LANGS.map((lang) => h(
        "button",
        {
          key: lang.id,
          type: "button",
          className: "ds-module",
          style: accentStyle(lang.id),
          onClick: () => props?.onOpen?.(lang.id),
          title: `${lang.name}学习内容`
        },
        h(
          "div",
          { className: "ds-module-head" },
          h("span", { className: "ds-badge-big" }, lang.short),
          h("span", { className: "ds-module-name" }, lang.name),
          h("span", { className: "ds-spacer" }),
          h("span", { className: "ds-count" }, "3 个子模块")
        ),
        h(
          "div",
          { className: "ds-module-intro" },
          `${lang.name}学习内容，内部细分为系统学习、题目练习与速查子模块。`
        ),
        h("div", { className: "ds-hint" }, lang.sub),
        h("div", { className: "ds-meta" }, `进入${lang.name}学习 →`)
      ))
    )
  );
}

// client/grammar.js
function GrammarPanel() {
  useStyleOnce();
  const [catalog, setCatalog] = useState(null);
  const [stats, setStats] = useState(null);
  const [topics, setTopics] = useState([]);
  const [total, setTotal] = useState(0);
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useLastId("grammar");
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingTopic, setLoadingTopic] = useState(false);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  useEffect(() => {
    if (!msg) return void 0;
    const timer = setTimeout(() => setMsg(""), 2200);
    return () => clearTimeout(timer);
  }, [msg]);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await jsonFetch(`${API}/grammar/stats`);
        if (!alive) return;
        setCatalog(data.catalog);
        setStats(data.stats);
      } catch (e) {
        if (alive) setErr(`读取语法数据库失败：${e.message}`);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    (async () => {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (category) params.set("category", category);
      if (level) params.set("level", level);
      if (status) params.set("status", status);
      params.set("pageSize", "200");
      try {
        const data = await jsonFetch(`${API}/grammar/topics?${params.toString()}`);
        if (!alive) return;
        const list = data.topics || [];
        setCatalog(data.catalog);
        setTopics(list);
        setTotal(data.total || 0);
        setSelectedId((prev) => list.some((item) => item.id === prev) ? prev : list[0]?.id || "");
        setLoading(false);
      } catch (e) {
        if (alive) {
          setErr(`读取语法专题失败：${e.message}`);
          setLoading(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [query, category, level, status]);
  useEffect(() => {
    if (!selectedId) {
      setTopic(null);
      return void 0;
    }
    let alive = true;
    setLoadingTopic(true);
    (async () => {
      try {
        const data = await jsonFetch(`${API}/grammar/topic?id=${encodeURIComponent(selectedId)}`);
        if (!alive) return;
        setTopic(data.topic);
        setLoadingTopic(false);
      } catch (e) {
        if (alive) {
          setErr(`读取专题失败：${e.message}`);
          setLoadingTopic(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [selectedId]);
  const applySearch = (event) => {
    if (event) event.preventDefault();
    setQuery(queryInput.trim());
  };
  const patchTopic = async (id, patch, quiet = false) => {
    setBusy(id);
    setErr("");
    try {
      const data = await jsonFetch(`${API}/grammar/progress`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, ...patch })
      });
      setStats(data.stats);
      setTopics((list) => list.map((item) => item.id === id ? { ...item, status: data.progress.status, star: data.progress.star } : item));
      setTopic((current) => current && current.id === id ? { ...current, progress: data.progress } : current);
      if (!quiet) setMsg(patch.star !== void 0 ? patch.star ? "已收藏" : "已取消收藏" : "学习状态已更新");
    } catch (e) {
      setErr(`更新状态失败：${e.message}`);
    } finally {
      setBusy("");
    }
  };
  useListShortcuts({ items: topics, selectedId, onSelect: setSelectedId, disabled: Boolean(busy) });
  const selectedStatus = topic?.progress?.status || "new";
  const selectedStar = topic?.progress?.star === true;
  return h(
    "div",
    { className: "ds-col" },
    stats ? h(
      "div",
      { className: "ds-stats" },
      h("span", { className: "ds-stat" }, "专题 ", h("b", null, stats.total)),
      h("span", { className: "ds-stat" }, "未学 ", h("b", null, stats.new)),
      h("span", { className: "ds-stat" }, "学习中 ", h("b", null, stats.learning)),
      h("span", { className: "ds-stat" }, "已掌握 ", h("b", null, stats.mastered)),
      h("span", { className: "ds-stat" }, "收藏 ", h("b", null, stats.starred))
    ) : null,
    msg ? h("div", { className: "ds-msg" }, msg) : null,
    err ? h("div", { className: "ds-err", role: "alert" }, err) : null,
    h(
      "div",
      { className: "ds-vocab ds-grammar" },
      h(
        "div",
        { className: "ds-card ds-vocab-list-card" },
        h(
          "div",
          { className: "ds-row" },
          h("div", { className: "ds-card-title" }, "语法专题"),
          h("span", { className: "ds-badge" }, `${total} 个`),
          h("span", { className: "ds-spacer" }),
          loading ? h("span", { className: "ds-hint" }, "读取中…") : null,
          h("span", { className: "ds-hint" }, `${catalog?.categories?.length || 0} 个分类`)
        ),
        h(
          "form",
          { className: "ds-row", onSubmit: applySearch },
          h(
            "div",
            { className: "ds-search" },
            h(
              "svg",
              {
                className: "ds-search-icon",
                width: 15,
                height: 15,
                viewBox: "0 0 24 24",
                fill: "none",
                "aria-hidden": "true"
              },
              h("circle", { cx: 11, cy: 11, r: 7, stroke: "currentColor", strokeWidth: 2 }),
              h("path", { d: "M16.5 16.5 21 21", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" })
            ),
            h("input", {
              className: "ds-input",
              type: "search",
              placeholder: "搜索语法点、规则或关键词",
              value: queryInput,
              onChange: (e) => setQueryInput(e.target.value),
              "aria-label": "搜索语法专题"
            })
          ),
          h("button", { className: "ds-btn", type: "submit" }, "搜索"),
          query ? h("button", { className: "ds-btn ds-btn2", type: "button", onClick: () => {
            setQuery("");
            setQueryInput("");
          } }, "清除") : null
        ),
        h(
          "div",
          { className: "ds-filters" },
          h(
            "div",
            { className: "ds-filter", role: "group", "aria-label": "按语法分类筛选" },
            h("span", { className: "ds-filter-label" }, "分类"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              h("button", {
                type: "button",
                className: "ds-chip" + (!category ? " is-on" : ""),
                onClick: () => setCategory("")
              }, "全部"),
              (catalog?.categories || []).map((item) => h("button", {
                key: item.id,
                type: "button",
                className: "ds-chip" + (category === item.id ? " is-on" : ""),
                title: item.description || "",
                onClick: () => setCategory(item.id)
              }, `${item.name} ${item.count}`))
            )
          ),
          h(
            "div",
            { className: "ds-filter", role: "group", "aria-label": "按难度筛选" },
            h("span", { className: "ds-filter-label" }, "难度"),
            h(
              "div",
              { className: "ds-chipbar" },
              ["", "基础", "进阶", "高频"].map((item) => h("button", {
                key: item || "all",
                type: "button",
                className: "ds-chip" + (level === item ? " is-on" : ""),
                onClick: () => setLevel(item)
              }, item || "全部"))
            )
          ),
          h(
            "div",
            { className: "ds-filter", role: "group", "aria-label": "按学习状态筛选" },
            h("span", { className: "ds-filter-label" }, "状态"),
            h(
              "div",
              { className: "ds-chipbar" },
              STATUS_FILTERS.map((item) => h("button", {
                key: item.id || "all",
                type: "button",
                className: "ds-chip" + (status === item.id ? " is-on" : ""),
                onClick: () => setStatus(item.id)
              }, item.label))
            )
          )
        ),
        loading && !topics.length ? h(
          "div",
          { className: "ds-skeleton", "aria-label": "正在读取语法数据库" },
          [0, 1, 2, 3, 4, 5].map((item) => h("div", { key: item, className: "ds-sk" + (item % 3 === 1 ? " is-sm" : "") }))
        ) : topics.length ? h(
          "div",
          { className: "ds-word-list ds-grammar-list" },
          topics.map((item) => h(
            "div",
            { key: item.id, className: "ds-word-row" },
            h(
              "button",
              {
                type: "button",
                className: "ds-word" + (selectedId === item.id ? " is-active" : ""),
                onClick: () => setSelectedId(item.id)
              },
              h(
                "div",
                { className: "ds-word-main" },
                h("span", { className: "ds-word-name" }, item.title),
                h("span", { className: "ds-word-phone" }, `${item.categoryName} · ${item.level}`)
              ),
              h("span", { className: "ds-word-trans" }, item.summary),
              item.status === "new" ? h("span", {
                className: "ds-status-dot is-new",
                title: statusLabel("new"),
                "aria-label": statusLabel("new")
              }) : h("span", { className: "ds-status is-" + item.status }, statusLabel(item.status))
            ),
            h("button", {
              type: "button",
              className: "ds-star-btn" + (item.star ? " is-on" : ""),
              title: item.star ? "取消收藏" : "收藏",
              "aria-label": item.star ? "取消收藏" : "收藏",
              disabled: Boolean(busy),
              onClick: () => patchTopic(item.id, { star: !item.star }, true)
            }, item.star ? "★" : "☆")
          ))
        ) : h("div", { className: "ds-empty" }, "没有匹配的语法专题")
      ),
      h(
        "div",
        { className: "ds-vocab-side" },
        h(
          "div",
          { className: "ds-card ds-detail-card" },
          topic ? h(
            "div",
            { className: "ds-col" },
            h("div", { className: "ds-detail-kicker" }, "GRAMMAR TOPIC"),
            h(
              "div",
              { className: "ds-word-title" },
              h("h3", null, topic.title),
              h("span", { className: "ds-badge" }, topic.level),
              h("span", { className: "ds-badge" }, topic.categoryName)
            ),
            h(
              "div",
              { className: "ds-detail-toolbar" },
              h(
                "span",
                { className: "ds-hint" },
                `${topic.rules.length} 条规则 · ${topic.examples.length} 个例句`
              ),
              h("span", { className: "ds-spacer" }),
              h("button", {
                type: "button",
                className: "ds-action" + (selectedStar ? " is-on" : ""),
                disabled: Boolean(busy),
                onClick: () => patchTopic(topic.id, { star: !selectedStar })
              }, selectedStar ? "★ 已收藏" : "☆ 收藏")
            ),
            topic.summary ? h("div", { className: "ds-grammar-summary" }, topic.summary) : null,
            topic.rules.length ? h(
              "div",
              { className: "ds-grammar-section" },
              h("div", { className: "ds-grammar-label" }, "规则"),
              h(
                "div",
                { className: "ds-grammar-rules" },
                topic.rules.map((rule, index) => h("div", { key: index, className: "ds-grammar-rule" }, rule))
              )
            ) : null,
            topic.examples.length ? h(
              "div",
              { className: "ds-grammar-section" },
              h("div", { className: "ds-grammar-label" }, "例句"),
              h(
                "div",
                { className: "ds-grammar-examples" },
                topic.examples.map((example, index) => h(
                  "div",
                  { key: index, className: "ds-example" },
                  h("p", { className: "en" }, example.en),
                  example.zh ? h("p", { className: "zh" }, example.zh) : null
                ))
              )
            ) : null,
            topic.pitfalls.length ? h(
              "div",
              { className: "ds-grammar-section" },
              h("div", { className: "ds-grammar-label" }, "易错点"),
              h(
                "div",
                { className: "ds-grammar-pitfalls" },
                topic.pitfalls.map((item, index) => h("div", { key: index, className: "ds-grammar-pitfall" }, item))
              )
            ) : null,
            topic.keywords.length ? h(
              "div",
              { className: "ds-grammar-section" },
              h("div", { className: "ds-grammar-label" }, "关键词"),
              h(
                "div",
                { className: "ds-grammar-kws" },
                topic.keywords.map((item, index) => h("span", { key: index, className: "ds-kw" }, item))
              )
            ) : null,
            h(
              "div",
              { className: "ds-actions" },
              h("span", { className: "ds-hint", style: { alignSelf: "center" } }, "学习状态"),
              STATUS_ACTIONS.map((item) => h("button", {
                key: item.id,
                type: "button",
                className: "ds-action" + (selectedStatus === item.id ? " is-on" : ""),
                disabled: Boolean(busy),
                onClick: () => patchTopic(topic.id, { status: item.id })
              }, item.label))
            ),
            h(
              "div",
              { className: "ds-meta" },
              `${topic.categoryName} · ${topic.level}${topic.rules.length ? ` · ${topic.rules.length} 条规则` : ""}`
            )
          ) : h(
            "div",
            { className: "ds-insert" },
            h("div", { className: "ds-insert-mark" }, "法"),
            h(
              "div",
              { className: "ds-insert-title" },
              loadingTopic ? "正在读取专题…" : "选一个语法专题开始"
            ),
            h(
              "div",
              { className: "ds-insert-text" },
              "查看规则、例句和易错点，并标记自己的掌握状态。"
            )
          )
        )
      )
    ),
    h(
      "div",
      { className: "ds-hint" },
      "语法库覆盖词法、句法、16 种时态、语态情态、非谓语、从句、特殊句式、构词搭配和四六级应试应用；学习状态保存在 ~/.dsh/study/grammar-progress.json。"
    ),
    h(
      "div",
      { className: "ds-hint" },
      "建议先读规则和例句，再回到自己的作文或错句本里找同类结构，标记为「学习中 / 已掌握」方便下次复习。"
    )
  );
}

// client/listening.js
function ListeningPanel() {
  useStyleOnce();
  const [catalog, setCatalog] = useState(null);
  const [stats, setStats] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [total, setTotal] = useState(0);
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useLastId("listening");
  const [material, setMaterial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMaterial, setLoadingMaterial] = useState(false);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [voices, setVoices] = useState([]);
  const [voiceName, setVoiceName] = useState("");
  const [rate, setRate] = useState(0.9);
  const [accent, setAccent] = useState("us");
  const [activeLine, setActiveLine] = useState(-1);
  const [playState, setPlayState] = useState("idle");
  const [showZh, setShowZh] = useState(true);
  const [hideTranscript, setHideTranscript] = useState(false);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [sourceMode, setSourceMode] = useState("tts");
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioTime, setAudioTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioRate, setAudioRate] = useState(1);
  const playToken = useRef(0);
  const audioRef = useRef(null);
  const fmtDur = (value) => {
    const seconds = Math.max(0, Math.trunc(Number(value)) || 0);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  };
  const cancelSpeech = useCallback(() => {
    playToken.current += 1;
    try {
      if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
    } catch {
    }
    const el = audioRef.current;
    if (el) {
      try {
        el.pause();
      } catch {
      }
    }
    setAudioPlaying(false);
    setAudioTime(0);
    setPlayState("idle");
    setActiveLine(-1);
  }, []);
  useEffect(() => {
    if (!msg) return void 0;
    const timer = setTimeout(() => setMsg(""), 2400);
    return () => clearTimeout(timer);
  }, [msg]);
  useEffect(() => () => {
    playToken.current += 1;
    try {
      if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
    } catch {
    }
    const el = audioRef.current;
    if (el) {
      try {
        el.pause();
      } catch {
      }
    }
  }, []);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await jsonFetch(`${API}/listening/stats`);
        if (!alive) return;
        setCatalog(data.catalog);
        setStats(data.stats);
      } catch (e) {
        if (alive) setErr(`读取听力数据库失败：${e.message}`);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return void 0;
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      try {
        setVoices((synth.getVoices() || []).filter((voice) => /^en/i.test(String(voice.lang || ""))));
      } catch {
      }
    };
    loadVoices();
    if (typeof synth.addEventListener === "function") synth.addEventListener("voiceschanged", loadVoices);
    return () => {
      if (typeof synth.removeEventListener === "function") synth.removeEventListener("voiceschanged", loadVoices);
    };
  }, []);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setErr("");
    (async () => {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (category) params.set("category", category);
      if (level) params.set("level", level);
      if (status) params.set("status", status);
      params.set("pageSize", "200");
      try {
        const data = await jsonFetch(`${API}/listening/materials?${params.toString()}`);
        if (!alive) return;
        const list = data.materials || [];
        setCatalog(data.catalog);
        setMaterials(list);
        setTotal(data.total || 0);
        setSelectedId((prev) => list.some((item) => item.id === prev) ? prev : list[0]?.id || "");
        setLoading(false);
      } catch (e) {
        if (alive) {
          setErr(`读取听力材料失败：${e.message}`);
          setLoading(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [query, category, level, status, reloadKey]);
  useEffect(() => {
    cancelSpeech();
    setAnswers({});
    setSubmitted(false);
    setSourceMode("tts");
    setAudioTime(0);
    setAudioDuration(0);
    setErr("");
    if (!selectedId) {
      setMaterial(null);
      setLoadingMaterial(false);
      return void 0;
    }
    let alive = true;
    setLoadingMaterial(true);
    setMaterial(null);
    (async () => {
      try {
        const data = await jsonFetch(`${API}/listening/material?id=${encodeURIComponent(selectedId)}`);
        if (!alive) return;
        setMaterial(data.material);
        setSourceMode(data.material.audio?.available ? "human" : "tts");
        setAudioDuration(data.material.audio?.duration || data.material.duration || 0);
        setAccent(data.material.accent === "uk" ? "uk" : "us");
        setVoiceName("");
        setLoadingMaterial(false);
      } catch (e) {
        if (alive) {
          setErr(`读取听力材料失败：${e.message}`);
          setLoadingMaterial(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [selectedId, cancelSpeech]);
  const applySearch = (event) => {
    if (event) event.preventDefault();
    setQuery(queryInput.trim());
  };
  const patchMaterial = async (id, patch, quiet = false) => {
    setBusy(id);
    setErr("");
    try {
      const data = await jsonFetch(`${API}/listening/progress`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, ...patch })
      });
      setStats(data.stats);
      setMaterials((list) => list.map((item) => item.id === id ? {
        ...item,
        status: data.progress.status,
        star: data.progress.star,
        lastScore: data.progress.lastScore
      } : item));
      setMaterial((current) => current && current.id === id ? { ...current, progress: data.progress } : current);
      setReloadKey((value) => value + 1);
      if (!quiet) {
        setMsg(patch.star !== void 0 ? patch.star ? "已收藏" : "已取消收藏" : patch.score !== void 0 ? "答题分数已保存" : "学习状态已更新");
      }
      return data;
    } catch (e) {
      setErr(`更新听力状态失败：${e.message}`);
      return null;
    } finally {
      setBusy("");
    }
  };
  const pickVoice = (lang) => {
    const wanted = String(lang || "").toLowerCase();
    if (voiceName) {
      const chosen = voices.find((voice) => voice.name === voiceName);
      if (chosen) return chosen;
    }
    const same = voices.filter((voice) => String(voice.lang || "").toLowerCase().startsWith(wanted.slice(0, 2)));
    const exact = same.find((voice) => String(voice.lang || "").toLowerCase() === wanted);
    return exact || same.find((voice) => /natural|google|samantha|daniel|zira|aria/i.test(voice.name)) || same[0] || null;
  };
  const speakFrom = (start = 0) => {
    if (!material) return;
    if (typeof window === "undefined" || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") {
      setErr("当前浏览器不支持语音合成，无法朗读听力材料。");
      return;
    }
    const synth = window.speechSynthesis;
    const lines = material.transcript;
    if (!lines.length) return;
    const token = ++playToken.current;
    try {
      synth.cancel();
    } catch {
    }
    const speakAt = (index) => {
      if (playToken.current !== token) return;
      if (index >= lines.length) {
        setPlayState("idle");
        setActiveLine(-1);
        return;
      }
      setActiveLine(index);
      setPlayState("playing");
      const utter = new window.SpeechSynthesisUtterance(lines[index].en);
      utter.lang = accent === "uk" ? "en-GB" : "en-US";
      utter.rate = Number(rate) || 0.9;
      const voice = pickVoice(utter.lang);
      if (voice) utter.voice = voice;
      utter.onend = () => {
        if (playToken.current !== token) return;
        if (index + 1 >= lines.length) {
          setPlayState("idle");
          setActiveLine(-1);
          return;
        }
        setTimeout(() => speakAt(index + 1), 150);
      };
      utter.onerror = () => {
        if (playToken.current === token) {
          setPlayState("idle");
          setActiveLine(-1);
        }
      };
      try {
        synth.speak(utter);
      } catch (e) {
        setErr(`播放失败：${e?.message || e}`);
        setPlayState("idle");
      }
    };
    speakAt(Math.max(0, Math.min(start, lines.length - 1)));
  };
  const togglePause = () => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    try {
      if (playState === "playing") {
        window.speechSynthesis.pause();
        setPlayState("paused");
      } else if (playState === "paused") {
        window.speechSynthesis.resume();
        setPlayState("playing");
      }
    } catch {
    }
  };
  const pauseHuman = () => {
    const el = audioRef.current;
    if (el) {
      try {
        el.pause();
      } catch {
      }
    }
    setAudioPlaying(false);
  };
  const playHuman = (restart = false) => {
    const el = audioRef.current;
    if (!el) return;
    try {
      if (restart) {
        el.currentTime = 0;
        setAudioTime(0);
      }
      el.playbackRate = Number(audioRate) || 1;
      const task = el.play();
      if (task && typeof task.catch === "function") {
        task.catch((e) => setErr(`播放录音失败：${e?.message || e}`));
      }
    } catch (e) {
      setErr(`播放录音失败：${e?.message || e}`);
    }
  };
  const toggleHuman = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) playHuman(false);
    else pauseHuman();
  };
  const stopHuman = () => {
    const el = audioRef.current;
    if (el) {
      try {
        el.pause();
        el.currentTime = 0;
      } catch {
      }
    }
    setAudioPlaying(false);
    setAudioTime(0);
  };
  const seekHumanBy = (delta) => {
    const el = audioRef.current;
    if (!el) return;
    const base = el.currentTime || 0;
    const known = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : Number(audioDuration) > 0 ? Number(audioDuration) : 0;
    const next = known > 0 ? Math.min(Math.max(0, base + delta), known) : Math.max(0, base + delta);
    try {
      el.currentTime = next;
      setAudioTime(next);
    } catch {
    }
  };
  const seekHumanTo = (value) => {
    const el = audioRef.current;
    if (!el) return;
    const next = Number(value) || 0;
    try {
      el.currentTime = next;
    } catch {
    }
    setAudioTime(next);
  };
  const changeAudioRate = (value) => {
    const next = Number(value) || 1;
    setAudioRate(next);
    const el = audioRef.current;
    if (el) {
      try {
        el.playbackRate = next;
      } catch {
      }
    }
  };
  const switchSourceMode = (mode) => {
    if (mode === "human") {
      if (!material?.audio?.available) {
        setMsg("这段材料的真人录音文件缺失，已使用逐句合成。");
        return;
      }
      cancelSpeech();
      setAudioTime(0);
      setSourceMode("human");
    } else {
      pauseHuman();
      setAudioTime(0);
      setSourceMode("tts");
    }
  };
  const replayAll = () => {
    if (sourceMode === "human" && material?.audio?.available) playHuman(true);
    else speakFrom(0);
  };
  const submitQuiz = async () => {
    if (!material?.questions?.length) return;
    const totalQuestions = material.questions.length;
    const answered = Object.keys(answers).length;
    if (answered < totalQuestions) {
      setMsg(`还有 ${totalQuestions - answered} 道题没有作答`);
      return;
    }
    setErr("");
    try {
      const data = await jsonFetch(`${API}/listening/grade`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: material.id, answers })
      });
      setSubmitted(true);
      setStats(data.stats);
      setMaterial((current) => current && current.id === material.id ? { ...current, progress: data.progress } : current);
      setReloadKey((value) => value + 1);
      setMsg(`本次得分 ${data.score} 分（答对 ${data.correctCount} / ${data.total}）`);
    } catch (e) {
      setErr(String(e?.message ?? e));
    }
  };
  const retryQuiz = () => {
    setAnswers({});
    setSubmitted(false);
    replayAll();
  };
  const selectedStatus = material?.progress?.status || "new";
  const selectedStar = material?.progress?.star === true;
  const audioAvailable = material?.audio?.available === true;
  const questions = material?.questions || [];
  const correctCount = submitted ? questions.reduce((sum, question, index) => sum + (answers[index] === question.answer ? 1 : 0), 0) : 0;
  const humanPlaying = sourceMode === "human" && audioAvailable;
  const togglePlayByKey = () => {
    if (humanPlaying) {
      toggleHuman();
      return;
    }
    if (playState === "playing" || playState === "paused") {
      togglePause();
      return;
    }
    speakFrom(0);
  };
  const stopPlayByKey = () => {
    if (humanPlaying) stopHuman();
    else cancelSpeech();
  };
  useListShortcuts({
    items: materials,
    selectedId,
    onSelect: setSelectedId,
    onTogglePlay: togglePlayByKey,
    onStopPlay: stopPlayByKey
  });
  const scorePct = submitted && questions.length ? Math.round(correctCount / questions.length * 100) : 0;
  return h(
    "div",
    { className: "ds-col" },
    stats ? h(
      "div",
      { className: "ds-stats" },
      h("span", { className: "ds-stat" }, "材料 ", h("b", null, stats.total)),
      h("span", { className: "ds-stat" }, "未学 ", h("b", null, stats.new)),
      h("span", { className: "ds-stat" }, "学习中 ", h("b", null, stats.learning)),
      h("span", { className: "ds-stat" }, "已掌握 ", h("b", null, stats.mastered)),
      h("span", { className: "ds-stat" }, "收藏 ", h("b", null, stats.starred)),
      h("span", { className: "ds-stat" }, "平均分 ", h("b", null, stats.avgScore || 0))
    ) : null,
    msg ? h("div", { className: "ds-msg" }, msg) : null,
    err ? h("div", { className: "ds-err", role: "alert" }, err) : null,
    h(
      "div",
      { className: "ds-vocab ds-listen" },
      h(
        "div",
        { className: "ds-card ds-vocab-list-card" },
        h(
          "div",
          { className: "ds-row" },
          h("div", { className: "ds-card-title" }, "听力材料"),
          h("span", { className: "ds-badge" }, `${total} 段`),
          h("span", { className: "ds-spacer" }),
          loading ? h("span", { className: "ds-hint" }, "读取中…") : null,
          h("span", { className: "ds-hint" }, `${catalog?.categories?.length || 0} 个分类`)
        ),
        h(
          "form",
          { className: "ds-row", onSubmit: applySearch },
          h(
            "div",
            { className: "ds-search" },
            h(
              "svg",
              {
                className: "ds-search-icon",
                width: 15,
                height: 15,
                viewBox: "0 0 24 24",
                fill: "none",
                "aria-hidden": "true"
              },
              h("circle", { cx: 11, cy: 11, r: 7, stroke: "currentColor", strokeWidth: 2 }),
              h("path", { d: "M16.5 16.5 21 21", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" })
            ),
            h("input", {
              className: "ds-input",
              type: "search",
              placeholder: "搜索标题、原文、词汇或场景",
              value: queryInput,
              onChange: (e) => setQueryInput(e.target.value),
              "aria-label": "搜索听力材料"
            })
          ),
          h("button", { className: "ds-btn", type: "submit" }, "搜索"),
          query ? h("button", { className: "ds-btn ds-btn2", type: "button", onClick: () => {
            setQuery("");
            setQueryInput("");
          } }, "清除") : null
        ),
        h(
          "div",
          { className: "ds-filters" },
          h(
            "div",
            { className: "ds-filter", role: "group", "aria-label": "按听力分类筛选" },
            h("span", { className: "ds-filter-label" }, "分类"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              h("button", {
                type: "button",
                className: "ds-chip" + (!category ? " is-on" : ""),
                onClick: () => setCategory("")
              }, "全部"),
              (catalog?.categories || []).map((item) => h("button", {
                key: item.id,
                type: "button",
                className: "ds-chip" + (category === item.id ? " is-on" : ""),
                title: item.description || "",
                onClick: () => setCategory(item.id)
              }, `${item.name} ${item.count}`))
            )
          ),
          h(
            "div",
            { className: "ds-filter", role: "group", "aria-label": "按难度筛选" },
            h("span", { className: "ds-filter-label" }, "难度"),
            h(
              "div",
              { className: "ds-chipbar" },
              ["", "基础", "进阶", "高频"].map((item) => h("button", {
                key: item || "all",
                type: "button",
                className: "ds-chip" + (level === item ? " is-on" : ""),
                onClick: () => setLevel(item)
              }, item || "全部"))
            )
          ),
          h(
            "div",
            { className: "ds-filter", role: "group", "aria-label": "按学习状态筛选" },
            h("span", { className: "ds-filter-label" }, "状态"),
            h(
              "div",
              { className: "ds-chipbar" },
              STATUS_FILTERS.map((item) => h("button", {
                key: item.id || "all",
                type: "button",
                className: "ds-chip" + (status === item.id ? " is-on" : ""),
                onClick: () => setStatus(item.id)
              }, item.label))
            )
          )
        ),
        loading && !materials.length ? h(
          "div",
          { className: "ds-skeleton", "aria-label": "正在读取听力数据库" },
          [0, 1, 2, 3, 4, 5].map((item) => h("div", { key: item, className: "ds-sk" + (item % 3 === 1 ? " is-sm" : "") }))
        ) : materials.length ? h(
          "div",
          { className: "ds-word-list ds-listen-list" },
          materials.map((item) => h(
            "div",
            { key: item.id, className: "ds-word-row" },
            h(
              "button",
              {
                type: "button",
                className: "ds-word" + (selectedId === item.id ? " is-active" : ""),
                onClick: () => setSelectedId(item.id)
              },
              h(
                "div",
                { className: "ds-word-main" },
                h("span", { className: "ds-word-name" }, item.title),
                h(
                  "span",
                  { className: "ds-word-phone" },
                  `${item.categoryName} · ${item.level} · ${fmtDur(item.duration)}`
                )
              ),
              h("span", { className: "ds-word-trans" }, item.summary),
              Number.isFinite(item.lastScore) ? h("span", { className: "ds-badge" }, `${item.lastScore} 分`) : null,
              item.status === "new" ? h("span", {
                className: "ds-status-dot is-new",
                title: statusLabel("new"),
                "aria-label": statusLabel("new")
              }) : h("span", { className: "ds-status is-" + item.status }, statusLabel(item.status))
            ),
            h("button", {
              type: "button",
              className: "ds-star-btn" + (item.star ? " is-on" : ""),
              title: item.star ? "取消收藏" : "收藏",
              "aria-label": item.star ? "取消收藏" : "收藏",
              disabled: Boolean(busy),
              onClick: () => patchMaterial(item.id, { star: !item.star }, true)
            }, item.star ? "★" : "☆")
          ))
        ) : h("div", { className: "ds-empty" }, "没有匹配的听力材料")
      ),
      h(
        "div",
        { className: "ds-vocab-side" },
        h(
          "div",
          { className: "ds-card ds-detail-card" },
          material ? h(
            "div",
            { className: "ds-col" },
            h("div", { className: "ds-detail-kicker" }, "LISTENING MATERIAL"),
            h(
              "div",
              { className: "ds-word-title" },
              h("h3", null, material.title),
              h("span", { className: "ds-badge" }, material.level),
              h("span", { className: "ds-badge" }, material.categoryName)
            ),
            h(
              "div",
              { className: "ds-detail-toolbar" },
              h(
                "span",
                { className: "ds-hint" },
                `${material.scene || material.categoryName} · ${fmtDur(material.duration)} · ${material.wordCount} 词 · ${material.questions.length} 题`
              ),
              h("span", { className: "ds-spacer" }),
              h("button", {
                type: "button",
                className: "ds-action" + (selectedStar ? " is-on" : ""),
                disabled: Boolean(busy),
                onClick: () => patchMaterial(material.id, { star: !selectedStar })
              }, selectedStar ? "★ 已收藏" : "☆ 收藏")
            ),
            material.summary ? h("div", { className: "ds-grammar-summary" }, material.summary) : null,
            h(
              "div",
              { className: "ds-listen-player" },
              material.audio ? h(
                "div",
                { className: "ds-listen-srcrow" },
                h("span", { className: "ds-listen-srctag" }, audioAvailable ? "真人录音" : "录音缺失"),
                h(
                  "span",
                  { className: "ds-listen-credit" },
                  audioAvailable ? `${material.audio.credit || material.audio.source || "真人录音"} · ${material.audio.license || "Public Domain"}` : "音频文件不可用，已自动使用逐句合成"
                ),
                h("span", { className: "ds-spacer" }),
                audioAvailable ? h("button", {
                  type: "button",
                  className: "ds-chip" + (sourceMode === "human" ? " is-on" : ""),
                  onClick: () => switchSourceMode("human")
                }, "真人原声") : h("span", { className: "ds-hint" }, "逐句合成"),
                audioAvailable ? h("button", {
                  type: "button",
                  className: "ds-chip" + (sourceMode === "tts" ? " is-on" : ""),
                  onClick: () => switchSourceMode("tts")
                }, "逐句合成") : null
              ) : null,
              material.audio && audioAvailable && sourceMode === "human" ? h(
                "div",
                { className: "ds-col" },
                h("audio", {
                  ref: audioRef,
                  className: "ds-listen-audio",
                  src: material.audio.src,
                  preload: "metadata",
                  onLoadedMetadata: (e) => {
                    const value = Number(e?.currentTarget?.duration);
                    if (Number.isFinite(value) && value > 0) setAudioDuration(value);
                  },
                  onTimeUpdate: (e) => setAudioTime(Number(e?.currentTarget?.currentTime) || 0),
                  onPlay: () => {
                    setAudioPlaying(true);
                    setPlayState("idle");
                    setActiveLine(-1);
                  },
                  onPause: () => setAudioPlaying(false),
                  onEnded: (e) => {
                    setAudioPlaying(false);
                    setAudioTime(0);
                    try {
                      e.currentTarget.currentTime = 0;
                    } catch {
                    }
                  },
                  onError: () => {
                    setAudioPlaying(false);
                    setErr("真人录音加载失败，已切换到逐句合成。");
                    setSourceMode("tts");
                  }
                }),
                h(
                  "div",
                  { className: "ds-listen-transport" },
                  h("button", {
                    type: "button",
                    className: "ds-action ds-listen-sm" + (audioPlaying ? " is-on" : ""),
                    onClick: toggleHuman
                  }, audioPlaying ? "❚❚ 暂停" : "▶ 播放原声"),
                  h("button", {
                    type: "button",
                    className: "ds-action ds-listen-sm",
                    onClick: stopHuman
                  }, "■ 停止"),
                  h("button", {
                    type: "button",
                    className: "ds-action ds-listen-sm",
                    onClick: () => seekHumanBy(-5)
                  }, "−5 秒"),
                  h("button", {
                    type: "button",
                    className: "ds-action ds-listen-sm",
                    onClick: () => seekHumanBy(5)
                  }, "+5 秒"),
                  h("span", { className: "ds-spacer" }),
                  h("button", {
                    type: "button",
                    className: "ds-action ds-listen-sm",
                    onClick: () => playHuman(true)
                  }, "↻ 从头播放")
                ),
                h(
                  "div",
                  { className: "ds-listen-progress" },
                  h("input", {
                    className: "ds-listen-range",
                    type: "range",
                    min: 0,
                    max: Math.max(1, Math.round(audioDuration || material.duration || 0)),
                    step: 0.1,
                    value: Math.min(audioTime, Math.max(1, audioDuration || material.duration || 1)),
                    onChange: (e) => seekHumanTo(e.target.value),
                    "aria-label": "录音进度"
                  }),
                  h(
                    "span",
                    { className: "ds-listen-clock" },
                    `${fmtDur(audioTime)} / ${fmtDur(audioDuration || material.duration)}`
                  )
                ),
                h(
                  "div",
                  { className: "ds-listen-meta" },
                  h("span", null, audioPlaying ? "正在播放真人录音" : "真人录音 · 可拖动进度"),
                  h("span", { className: "ds-spacer" }),
                  h("span", null, material.audio.note || material.audio.source || "真人录音")
                ),
                h(
                  "div",
                  { className: "ds-listen-tune" },
                  h("span", { className: "ds-hint" }, "语速"),
                  h("select", {
                    className: "ds-listen-select",
                    value: String(audioRate),
                    onChange: (e) => changeAudioRate(e.target.value),
                    "aria-label": "录音播放语速"
                  }, [0.6, 0.75, 0.9, 1, 1.1, 1.25, 1.4].map((value) => h("option", { key: value, value: String(value) }, `${value}×`))),
                  h("span", { className: "ds-hint" }, "原声为美音；需要逐句跟读时切到「逐句合成」")
                )
              ) : h(
                "div",
                { className: "ds-col" },
                h(
                  "div",
                  { className: "ds-listen-transport" },
                  h("button", {
                    type: "button",
                    className: "ds-action ds-listen-sm" + (playState === "playing" ? " is-on" : ""),
                    onClick: () => playState === "playing" || playState === "paused" ? speakFrom(activeLine >= 0 ? activeLine : 0) : speakFrom(0)
                  }, playState === "playing" ? "↻ 重新播放" : "▶ 播放全文"),
                  h("button", {
                    type: "button",
                    className: "ds-action ds-listen-sm",
                    disabled: playState === "idle",
                    onClick: togglePause
                  }, playState === "paused" ? "▶ 继续" : "❚❚ 暂停"),
                  h("button", {
                    type: "button",
                    className: "ds-action ds-listen-sm",
                    disabled: playState === "idle",
                    onClick: cancelSpeech
                  }, "■ 停止"),
                  h("span", { className: "ds-spacer" }),
                  h("button", {
                    type: "button",
                    className: "ds-action ds-listen-sm",
                    onClick: () => speakFrom(activeLine >= 0 ? activeLine : 0)
                  }, "重播当前句")
                ),
                h(
                  "div",
                  { className: "ds-listen-meta" },
                  h("span", null, playState === "playing" ? `正在播放第 ${activeLine + 1} / ${material.transcript.length} 句` : playState === "paused" ? `已暂停在第 ${activeLine + 1} / ${material.transcript.length} 句` : `共 ${material.transcript.length} 句 · ${fmtDur(material.duration)}`),
                  h("span", { className: "ds-spacer" }),
                  h("span", null, "语音：浏览器合成")
                ),
                h(
                  "div",
                  { className: "ds-listen-tune" },
                  h("span", { className: "ds-hint" }, "语速"),
                  h("select", {
                    className: "ds-listen-select",
                    value: String(rate),
                    onChange: (e) => setRate(Number(e.target.value)),
                    "aria-label": "播放语速"
                  }, [0.6, 0.75, 0.9, 1, 1.1, 1.25, 1.4].map((value) => h("option", { key: value, value: String(value) }, `${value}×`))),
                  h("span", { className: "ds-hint" }, "口音"),
                  h("button", {
                    type: "button",
                    className: "ds-chip" + (accent === "us" ? " is-on" : ""),
                    onClick: () => {
                      setAccent("us");
                      setVoiceName("");
                    }
                  }, "美音"),
                  h("button", {
                    type: "button",
                    className: "ds-chip" + (accent === "uk" ? " is-on" : ""),
                    onClick: () => {
                      setAccent("uk");
                      setVoiceName("");
                    }
                  }, "英音"),
                  voices.length ? h(
                    "select",
                    {
                      className: "ds-listen-select",
                      value: voiceName,
                      onChange: (e) => setVoiceName(e.target.value),
                      "aria-label": "选择发音人"
                    },
                    h("option", { value: "" }, "自动发音人"),
                    voices.map((voice) => h(
                      "option",
                      { key: `${voice.name}:${voice.lang}`, value: voice.name },
                      `${voice.name}（${voice.lang}）`
                    ))
                  ) : null
                )
              )
            ),
            h(
              "div",
              { className: "ds-grammar-section" },
              h(
                "div",
                { className: "ds-row" },
                h("div", { className: "ds-grammar-label" }, "原文"),
                h("span", { className: "ds-spacer" }),
                h("button", {
                  type: "button",
                  className: "ds-btn3",
                  onClick: () => setHideTranscript((value) => !value)
                }, hideTranscript ? "显示原文" : "隐藏原文（精听）"),
                h("button", {
                  type: "button",
                  className: "ds-btn3",
                  onClick: () => setShowZh((value) => !value)
                }, showZh ? "隐藏译文" : "显示译文")
              ),
              hideTranscript ? h(
                "div",
                { className: "ds-listen-mask" },
                h("b", null, "原文已隐藏"),
                h("span", null, "先盲听 1–2 遍，抓住场景、人物和关键词，再显示原文逐句核对。"),
                h("button", {
                  type: "button",
                  className: "ds-btn ds-btn2",
                  onClick: () => setHideTranscript(false)
                }, "显示原文")
              ) : h(
                "div",
                { className: "ds-listen-trans" },
                material.transcript.map((line, index) => h(
                  "button",
                  {
                    key: index,
                    type: "button",
                    className: "ds-listen-line" + (activeLine === index ? " is-active" : ""),
                    title: "用合成语音朗读这一句",
                    onClick: () => {
                      if (sourceMode === "human") switchSourceMode("tts");
                      speakFrom(index);
                    }
                  },
                  h("span", { className: "ds-listen-spk" }, line.speaker || String(index + 1)),
                  h(
                    "span",
                    null,
                    h("span", { className: "ds-listen-en" }, line.en),
                    showZh && line.zh ? h("span", { className: "ds-listen-zh" }, line.zh) : null
                  )
                ))
              )
            ),
            questions.length ? h(
              "div",
              { className: "ds-grammar-section" },
              h(
                "div",
                { className: "ds-row" },
                h("div", { className: "ds-grammar-label" }, `理解题（${questions.length}）`),
                h("span", { className: "ds-spacer" }),
                submitted ? h("span", { className: "ds-hint" }, `答对 ${correctCount} / ${questions.length}`) : h("span", { className: "ds-hint" }, `已答 ${Object.keys(answers).length} / ${questions.length}`)
              ),
              submitted ? h(
                "div",
                { className: "ds-listen-score" + (scorePct >= 60 ? " is-pass" : "") },
                h("b", null, scorePct),
                h("span", null, `分 · 答对 ${correctCount} / ${questions.length}`),
                h("span", { className: "ds-spacer" }),
                h("button", {
                  type: "button",
                  className: "ds-btn ds-btn2",
                  onClick: retryQuiz
                }, "再听一遍 / 重做")
              ) : null,
              h(
                "div",
                { className: "ds-listen-quiz" },
                questions.map((question, qIndex) => h(
                  "div",
                  { key: qIndex, className: "ds-listen-q" },
                  h("div", { className: "ds-listen-q-title" }, `${qIndex + 1}. ${question.q}`),
                  question.options.map((option, oIndex) => {
                    const picked = answers[qIndex] === oIndex;
                    let cls = "ds-listen-opt";
                    if (!submitted && picked) cls += " is-picked";
                    if (submitted && oIndex === question.answer) cls += " is-right";
                    else if (submitted && picked) cls += " is-wrong";
                    return h(
                      "button",
                      {
                        key: oIndex,
                        type: "button",
                        className: cls,
                        disabled: submitted,
                        onClick: () => setAnswers((current) => ({ ...current, [qIndex]: oIndex }))
                      },
                      h("span", { className: "ds-listen-opt-key" }, String.fromCharCode(65 + oIndex)),
                      h("span", null, option + (submitted && oIndex === question.answer ? "  ✓" : ""))
                    );
                  }),
                  submitted && question.explain ? h("div", { className: "ds-listen-explain" }, question.explain) : null
                ))
              ),
              submitted ? null : h(
                "div",
                { className: "ds-row" },
                h("button", {
                  type: "button",
                  className: "ds-btn",
                  disabled: Boolean(busy),
                  onClick: submitQuiz
                }, "提交答案"),
                h("span", { className: "ds-hint" }, "分数会自动保存到听力进度")
              )
            ) : null,
            material.vocab.length ? h(
              "div",
              { className: "ds-grammar-section" },
              h("div", { className: "ds-grammar-label" }, "词汇"),
              h(
                "div",
                { className: "ds-listen-vocab" },
                material.vocab.map((entry, index) => h(
                  "span",
                  { key: index, className: "ds-listen-vocab-chip" },
                  h("b", null, entry.w),
                  h("span", null, entry.zh)
                ))
              )
            ) : null,
            material.tips.length ? h(
              "div",
              { className: "ds-grammar-section" },
              h("div", { className: "ds-grammar-label" }, "听力技巧"),
              h(
                "div",
                { className: "ds-listen-tips" },
                material.tips.map((tip, index) => h("div", { key: index, className: "ds-listen-tip" }, tip))
              )
            ) : null,
            h(
              "div",
              { className: "ds-actions" },
              h("span", { className: "ds-hint", style: { alignSelf: "center" } }, "学习状态"),
              STATUS_ACTIONS.map((item) => h("button", {
                key: item.id,
                type: "button",
                className: "ds-action" + (selectedStatus === item.id ? " is-on" : ""),
                disabled: Boolean(busy),
                onClick: () => patchMaterial(material.id, { status: item.id })
              }, item.label))
            ),
            h(
              "div",
              { className: "ds-meta" },
              `${material.categoryName} · ${material.level}${material.progress.attempts ? ` · 已答 ${material.progress.attempts} 次` : ""}${Number.isFinite(material.progress.lastScore) ? ` · 最近 ${material.progress.lastScore} 分` : ""}`,
              h(ScoreTrend, { history: material.progress.history })
            )
          ) : h(
            "div",
            { className: "ds-insert" },
            h("div", { className: "ds-insert-mark" }, "听"),
            h(
              "div",
              { className: "ds-insert-title" },
              loadingMaterial ? "正在读取材料…" : "选一段听力材料开始"
            ),
            h(
              "div",
              { className: "ds-insert-text" },
              "逐句播放原文，配合译文、词汇、听力技巧和两道理解题完成精听。"
            )
          )
        )
      )
    ),
    h(
      "div",
      { className: "ds-hint" },
      "标注「真人录音」的材料使用 VOA Learning English 公有领域原声；其余材料由浏览器语音合成朗读，不依赖外部音频。"
    ),
    h(
      "div",
      { className: "ds-hint" },
      "真人原声可整段播放、拖动进度和调语速；录音缺失或加载失败会自动回退逐句合成，点原文句子也可切到逐句跟读。"
    )
  );
}

// client/math.js
var MATH_LEVELS = ["", "基础", "提高", "综合"];
var MATH_STATUS = [
  { id: "", label: "全部" },
  { id: "todo", label: "未做" },
  { id: "done", label: "已做" },
  { id: "starred", label: "收藏" }
];
function MathProblemsView({ apiBase = `${API}/mathdb`, noun = "习题" } = {}) {
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState(null);
  const [facets, setFacets] = useState({ chapters: [], levels: [], types: [] });
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [chapter, setChapter] = useState("");
  const [level, setLevel] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useLastId(`math-problem:${apiBase}`);
  const [problem, setProblem] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  useEffect(() => {
    let alive = true;
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), pageSize: "20" });
    if (query) params.set("q", query);
    if (chapter) params.set("chapter", chapter);
    if (level) params.set("level", level);
    if (type) params.set("type", type);
    if (status) params.set("status", status);
    jsonFetch(`${apiBase}/problems?${params.toString()}`).then((data) => {
      if (!alive) return;
      const list = data.problems || [];
      setRows(list);
      setStats(data.stats || null);
      setFacets(data.facets || { chapters: [], levels: [], types: [] });
      setTotal(data.total || 0);
      setPages(data.pages || 1);
      setSelectedId((prev) => list.some((item) => item.id === prev) ? prev : list[0]?.id || "");
      setErr("");
    }).catch((e) => {
      if (alive) setErr(`读取${noun}失败：${e.message}`);
    }).finally(() => {
      if (alive) setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [query, chapter, level, type, status, page, apiBase]);
  useEffect(() => {
    if (!selectedId) {
      setProblem(null);
      return void 0;
    }
    let alive = true;
    setShowHint(false);
    setShowAnswer(false);
    jsonFetch(`${apiBase}/problem?id=${encodeURIComponent(selectedId)}`).then((data) => {
      if (alive) {
        setProblem(data.problem);
        setErr("");
      }
    }).catch((e) => {
      if (alive) setErr(`读取${noun}失败：${e.message}`);
    });
    return () => {
      alive = false;
    };
  }, [selectedId, apiBase]);
  const applySearch = (event) => {
    if (event) event.preventDefault();
    setPage(1);
    setQuery(queryInput.trim());
  };
  const patchProgress = async (patch) => {
    if (!problem) return;
    setBusy("progress");
    setErr("");
    try {
      const data = await jsonFetch(`${apiBase}/problem/progress`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: problem.id, ...patch })
      });
      setProblem((prev) => prev ? { ...prev, progress: data.progress } : prev);
      setRows((prev) => prev.map((item) => item.id === problem.id ? { ...item, progress: data.progress } : item));
      if (data.stats) setStats(data.stats);
    } catch (e) {
      setErr(`更新进度失败：${e.message}`);
    } finally {
      setBusy("");
    }
  };
  const index = rows.findIndex((item) => item.id === selectedId);
  const done = problem?.progress?.status === "done";
  const starred = problem?.progress?.star === true;
  const percent = stats?.total ? Math.round(stats.done / stats.total * 100) : 0;
  return h(
    "div",
    { className: "ds-col" },
    err ? h("div", { className: "ds-err", role: "alert" }, err) : null,
    h(
      "div",
      { className: "ds-math-prob-head" },
      h(
        "div",
        { className: "ds-row" },
        h(
          "form",
          { className: "ds-search", onSubmit: applySearch },
          h("input", {
            className: "ds-input",
            value: queryInput,
            placeholder: "搜索题目、知识点或来源",
            onChange: (event) => setQueryInput(event.target.value)
          })
        ),
        h("button", { type: "button", className: "ds-btn ds-btn2", onClick: applySearch }, "搜索"),
        h("span", { className: "ds-hint" }, `共 ${total} 题 · 左侧列表可滚动`),
        h("span", { className: "ds-spacer" }),
        stats ? h("span", { className: "ds-hint" }, `已做 ${stats.done} / ${stats.total} 题`) : null,
        h(CDBPager, { page, pages, onPage: setPage })
      ),
      stats ? h("div", {
        className: "ds-math-task-progress ds-math-prob-progress",
        role: "progressbar",
        "aria-valuemin": 0,
        "aria-valuemax": stats.total,
        "aria-valuenow": stats.done
      }, h("i", {
        className: stats.done === stats.total ? "is-done" : "",
        style: { width: `${percent}%` }
      })) : null
    ),
    h(
      "div",
      { className: "ds-math-filters" },
      h(
        "select",
        {
          className: "ds-select",
          value: chapter,
          onChange: (event) => {
            setPage(1);
            setChapter(event.target.value);
          }
        },
        h("option", { value: "" }, "全部章节"),
        (facets.chapters || []).map((item) => h("option", {
          key: item.id,
          value: item.id
        }, `${item.title}（${item.total}）`))
      ),
      h(
        "select",
        {
          className: "ds-select",
          value: type,
          onChange: (event) => {
            setPage(1);
            setType(event.target.value);
          }
        },
        h("option", { value: "" }, "全部题型"),
        (facets.types || []).map((item) => h("option", {
          key: item.name,
          value: item.name
        }, `${item.name}（${item.count}）`))
      ),
      h(
        "div",
        { className: "ds-chipbar is-wrap" },
        MATH_LEVELS.map((item) => h("button", {
          key: item || "all",
          type: "button",
          className: "ds-chip" + (level === item ? " is-on" : ""),
          onClick: () => {
            setPage(1);
            setLevel(item);
          }
        }, item || "全部难度")),
        h("span", { className: "ds-math-chip-sep", "aria-hidden": true }),
        MATH_STATUS.map((item) => h("button", {
          key: "status-" + (item.id || "all"),
          type: "button",
          className: "ds-chip" + (status === item.id ? " is-on" : ""),
          onClick: () => {
            setPage(1);
            setStatus(item.id);
          }
        }, item.label))
      )
    ),
    h(
      "div",
      { className: "ds-cdb" },
      h(
        "div",
        { className: "ds-card ds-cdb-list" },
        h(
          "div",
          { className: "ds-cdb-side" },
          loading && !rows.length ? h("div", { className: "ds-empty" }, `正在读取${noun}…`) : rows.length ? rows.map((item) => h(
            "button",
            {
              key: item.id,
              type: "button",
              className: "ds-cdb-item ds-math-prob-item" + (item.id === selectedId ? " is-active" : ""),
              onClick: () => setSelectedId(item.id)
            },
            h(
              "span",
              { className: "ds-math-prob-item-top" },
              h("span", { className: "ds-math-level" }, item.level),
              h("span", { className: "ds-cdb-tag" }, item.type),
              item.progress?.star ? h("span", { className: "ds-math-star", title: "已收藏" }, "★") : null,
              h("span", { className: "ds-spacer" }),
              item.progress?.status === "done" ? h("span", { className: "ds-status is-mastered" }, "已做") : null
            ),
            h("span", { className: "ds-math-prob-item-q", style: { display: "block", whiteSpace: "normal" } }, h(MathText, { text: item.question })),
            h(
              "span",
              { className: "ds-cdb-item-meta" },
              `${item.chapterTitle}${item.sectionTitle ? " · " + item.sectionTitle : ""}`
            )
          )) : h("div", { className: "ds-empty" }, "没有匹配的习题")
        )
      ),
      h(
        "div",
        { key: `problem-${selectedId || "empty"}`, className: "ds-card ds-cdb-body ds-math-prob-detail" },
        problem ? [
          h(
            "div",
            { key: "head", className: "ds-row" },
            h("span", { className: "ds-math-level" }, problem.level),
            h("span", { className: "ds-cdb-tag" }, problem.type),
            h(
              "span",
              { className: "ds-hint ds-math-prob-source" },
              `${problem.chapterTitle}${problem.sectionTitle ? " · " + problem.sectionTitle : ""}`
            ),
            h("span", { className: "ds-spacer" }),
            h("button", {
              type: "button",
              className: "ds-btn3",
              disabled: index <= 0,
              onClick: () => setSelectedId(rows[index - 1].id)
            }, "上一题"),
            h("button", {
              type: "button",
              className: "ds-btn3",
              disabled: index < 0 || index >= rows.length - 1,
              onClick: () => setSelectedId(rows[index + 1].id)
            }, "下一题")
          ),
          h("p", { key: "question", className: "ds-math-prob-question", style: { whiteSpace: "normal" } }, h(MathText, { text: problem.question })),
          h(
            "div",
            { key: "actions", className: "ds-row" },
            h("button", {
              type: "button",
              className: "ds-btn3",
              onClick: () => setShowHint((value) => !value)
            }, showHint ? "收起提示" : "查看提示"),
            h("button", {
              type: "button",
              className: "ds-btn3",
              onClick: () => setShowAnswer((value) => !value)
            }, showAnswer ? "收起答案" : "查看答案"),
            h("span", { className: "ds-spacer" }),
            h("button", {
              type: "button",
              className: "ds-btn3",
              disabled: busy === "progress",
              onClick: () => patchProgress({ status: done ? "todo" : "done" })
            }, done ? "标记未做" : "标记已做"),
            h("button", {
              type: "button",
              className: "ds-btn3",
              disabled: busy === "progress",
              onClick: () => patchProgress({ star: !starred })
            }, starred ? "取消收藏" : "收藏")
          ),
          showHint && problem.hint ? h("div", { key: "hint", className: "ds-msg" }, "提示：", h(MathText, { text: problem.hint })) : null,
          showAnswer ? h(
            "div",
            { key: "answer", className: "ds-math-answer" },
            h("div", { className: "ds-label" }, "答案"),
            h("p", { className: "ds-cdb-p" }, h(MathText, { text: problem.answer }))
          ) : null,
          showAnswer && problem.analysis?.length ? h(
            "div",
            { key: "analysis", className: "ds-math-analysis" },
            h("div", { className: "ds-label" }, "详细解析"),
            ...problem.analysis.map((step, stepIndex) => h(
              "div",
              {
                key: `analysis-${stepIndex}`,
                className: "ds-math-step"
              },
              h("span", { className: "ds-math-step-no" }, String(stepIndex + 1)),
              h("span", { className: "ds-math-step-text" }, h(MathText, { text: step }))
            ))
          ) : null,
          problem.tags?.length ? h(
            "div",
            { key: "tags", className: "ds-cdb-tags" },
            problem.tags.map((tag) => h("span", { key: tag, className: "ds-cdb-tag" }, tag))
          ) : null,
          h("p", { key: "source", className: "ds-hint" }, `来源：${problem.source}`)
        ] : h("div", { className: "ds-empty" }, `从左侧选择一道${noun}。`)
      )
    )
  );
}
function MathPanel({
  moduleId = "higher-math",
  apiBase = `${API}/mathdb`,
  title = "高等数学系统学习",
  hint = "知识框架 · 配套练习",
  problemApiBase = "",
  problemHint = "",
  labels = {}
} = {}) {
  useStyleOnce();
  const [tab, setTab] = useState("basics");
  const basics = h(CBasicsView, { apiBase, labels });
  return h(
    "div",
    { className: "ds-col" },
    h(
      "div",
      { className: "ds-row" },
      h("div", { className: "ds-card-title" }, title),
      h("span", { className: "ds-hint" }, tab === "problems" ? problemHint || hint : hint),
      problemApiBase ? h("span", { className: "ds-spacer" }) : null,
      problemApiBase ? h(
        "div",
        { className: "ds-math-tabs", role: "tablist" },
        [{ id: "basics", label: "系统学习" }, { id: "problems", label: "习题" }].map((item) => h("button", {
          key: item.id,
          type: "button",
          role: "tab",
          "aria-selected": tab === item.id,
          className: "ds-math-tab" + (tab === item.id ? " is-active" : ""),
          onClick: () => setTab(item.id)
        }, item.label))
      ) : null
    ),
    problemApiBase && tab === "problems" ? h(MathProblemsView, { apiBase: problemApiBase, noun: "习题" }) : basics
  );
}
function HigherMathPanel() {
  return h(MathPanel, {
    apiBase: `${API}/mathdb`,
    title: "高等数学系统学习",
    hint: "公式速查 · 配套练习",
    problemApiBase: `${API}/mathdb`,
    problemHint: "章节练习 + 教材参考题"
  });
}
function LinearAlgebraPanel() {
  return h(MathPanel, {
    apiBase: `${API}/lineardb`,
    title: "线性代数系统学习",
    hint: "知识框架 · 配套练习",
    problemApiBase: `${API}/lineardb`,
    problemHint: "章节练习 + 教材参考题"
  });
}

// client/reading.js
var READING_LEVEL_COLORS = {
  cet4: "#10b981",
  cet6: "#6366f1",
  kaoyan: "#f59e0b"
};
function ReadingPanel() {
  useStyleOnce();
  const [catalog, setCatalog] = useState(null);
  const [stats, setStats] = useState(null);
  const [passages, setPassages] = useState([]);
  const [total, setTotal] = useState(0);
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  const [type, setType] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useLastId("reading");
  const [passage, setPassage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingPassage, setLoadingPassage] = useState(false);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [fontSize, setFontSize] = useState("normal");
  useEffect(() => {
    if (!msg) return void 0;
    const timer = setTimeout(() => setMsg(""), 2400);
    return () => clearTimeout(timer);
  }, [msg]);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await jsonFetch(`${API}/reading/stats`);
        if (!alive) return;
        setCatalog(data.catalog);
        setStats(data.stats);
      } catch (e) {
        if (alive) setErr(`读取阅读数据库失败：${e.message}`);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setErr("");
    (async () => {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (level) params.set("level", level);
      if (type) params.set("type", type);
      if (difficulty) params.set("difficulty", difficulty);
      if (status) params.set("status", status);
      params.set("pageSize", "200");
      try {
        const data = await jsonFetch(`${API}/reading/passages?${params.toString()}`);
        if (!alive) return;
        const list = data.passages || [];
        setCatalog(data.catalog);
        setPassages(list);
        setTotal(data.total || 0);
        setSelectedId((prev) => list.some((item) => item.id === prev) ? prev : list[0]?.id || "");
        setLoading(false);
      } catch (e) {
        if (alive) {
          setErr(`读取阅读文章失败：${e.message}`);
          setLoading(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [query, level, type, difficulty, status, reloadKey]);
  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setErr("");
    if (!selectedId) {
      setPassage(null);
      setLoadingPassage(false);
      return void 0;
    }
    let alive = true;
    setLoadingPassage(true);
    setPassage(null);
    (async () => {
      try {
        const data = await jsonFetch(`${API}/reading/passage?id=${encodeURIComponent(selectedId)}`);
        if (!alive) return;
        setPassage(data.passage);
        setLoadingPassage(false);
      } catch (e) {
        if (alive) {
          setErr(`读取阅读文章失败：${e.message}`);
          setLoadingPassage(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [selectedId]);
  const applySearch = (event) => {
    if (event) event.preventDefault();
    setQuery(queryInput.trim());
  };
  const patchPassage = async (id, patch, quiet = false) => {
    setBusy(id);
    setErr("");
    try {
      const data = await jsonFetch(`${API}/reading/progress`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, ...patch })
      });
      setStats(data.stats);
      setPassages((list) => list.map((item) => item.id === id ? { ...item, status: data.progress.status, star: data.progress.star, lastScore: data.progress.lastScore } : item));
      setPassage((current) => current && current.id === id ? { ...current, progress: data.progress } : current);
      setReloadKey((value) => value + 1);
      if (!quiet) {
        setMsg(patch.star !== void 0 ? patch.star ? "已收藏" : "已取消收藏" : patch.score !== void 0 ? "答题分数已保存" : "学习状态已更新");
      }
      return data;
    } catch (e) {
      setErr(`更新阅读状态失败：${e.message}`);
      return null;
    } finally {
      setBusy("");
    }
  };
  const submitQuiz = async () => {
    if (!passage?.questions?.length) return;
    const totalQuestions = passage.questions.length;
    if (Object.keys(answers).length < totalQuestions) {
      setMsg(`还有 ${totalQuestions - Object.keys(answers).length} 道题没有作答`);
      return;
    }
    setBusy(passage.id);
    setErr("");
    try {
      const data = await jsonFetch(`${API}/reading/grade`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: passage.id, answers })
      });
      setSubmitted(true);
      setStats(data.stats);
      setPassages((list) => list.map((item) => item.id === passage.id ? { ...item, status: data.progress.status, star: data.progress.star, lastScore: data.progress.lastScore } : item));
      setPassage((current) => current && current.id === passage.id ? { ...current, progress: data.progress } : current);
      setReloadKey((value) => value + 1);
      setMsg(`本次得分 ${data.score} 分（答对 ${data.correctCount} / ${data.total}）`);
    } catch (e) {
      setErr(`提交作答失败：${e.message}`);
    } finally {
      setBusy("");
    }
  };
  const retryQuiz = () => {
    setAnswers({});
    setSubmitted(false);
  };
  useListShortcuts({ items: passages, selectedId, onSelect: setSelectedId, disabled: Boolean(busy) });
  const levelColor = (id) => READING_LEVEL_COLORS[id] || "var(--ds-brand)";
  const selectedStatus = passage?.progress?.status || "new";
  const selectedStar = passage?.progress?.star === true;
  const questions = passage?.questions || [];
  const questionCount = questions.length;
  const answeredCount = Object.keys(answers).length;
  const correctCount = submitted ? questions.reduce((sum, question, index) => sum + (answers[index] === question.answer ? 1 : 0), 0) : 0;
  const scorePct = submitted && questionCount ? Math.round(correctCount / questionCount * 100) : 0;
  const accentStyle2 = { "--read-accent": levelColor(passage?.level) };
  return h(
    "div",
    { className: "ds-col" },
    stats ? h(
      "div",
      { className: "ds-stats" },
      h("span", { className: "ds-stat" }, "文章 ", h("b", null, stats.total)),
      h("span", { className: "ds-stat" }, "题目 ", h("b", null, stats.questions)),
      h("span", { className: "ds-stat" }, "未学 ", h("b", null, stats.new)),
      h("span", { className: "ds-stat" }, "学习中 ", h("b", null, stats.learning)),
      h("span", { className: "ds-stat" }, "已掌握 ", h("b", null, stats.mastered)),
      h("span", { className: "ds-stat" }, "收藏 ", h("b", null, stats.starred)),
      h("span", { className: "ds-stat" }, "平均分 ", h("b", null, stats.avgScore || 0))
    ) : null,
    msg ? h("div", { className: "ds-msg" }, msg) : null,
    err ? h("div", { className: "ds-err", role: "alert" }, err) : null,
    h(
      "div",
      { className: "ds-read" },
      h(
        "div",
        { className: "ds-card ds-read-list" },
        h(
          "div",
          { className: "ds-row" },
          h("div", { className: "ds-card-title" }, "阅读文章"),
          h("span", { className: "ds-badge" }, `${total} 篇`),
          h("span", { className: "ds-spacer" }),
          loading ? h("span", { className: "ds-hint" }, "读取中…") : null,
          h("span", { className: "ds-hint" }, `${catalog?.questionTotal || 0} 道题`)
        ),
        h(
          "form",
          { className: "ds-row", onSubmit: applySearch },
          h(
            "div",
            { className: "ds-search" },
            h(
              "svg",
              {
                className: "ds-search-icon",
                width: 15,
                height: 15,
                viewBox: "0 0 24 24",
                fill: "none",
                "aria-hidden": "true"
              },
              h("circle", { cx: 11, cy: 11, r: 7, stroke: "currentColor", strokeWidth: 2 }),
              h("path", { d: "M16.5 16.5 21 21", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" })
            ),
            h("input", {
              className: "ds-input",
              type: "search",
              placeholder: "搜索标题、话题、原文或解析",
              value: queryInput,
              onChange: (e) => setQueryInput(e.target.value),
              "aria-label": "搜索阅读文章"
            })
          ),
          h("button", { className: "ds-btn", type: "submit" }, "搜索"),
          query ? h("button", {
            className: "ds-btn ds-btn2",
            type: "button",
            onClick: () => {
              setQuery("");
              setQueryInput("");
            }
          }, "清除") : null
        ),
        h(
          "div",
          { className: "ds-read-filters" },
          h(
            "div",
            { className: "ds-read-filter" },
            h("span", { className: "ds-read-filter-label" }, "英语等级"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              h("button", {
                type: "button",
                className: "ds-chip" + (!level ? " is-on" : ""),
                onClick: () => setLevel("")
              }, "全部"),
              (catalog?.levels || []).map((item) => h("button", {
                key: item.id,
                type: "button",
                className: "ds-chip" + (level === item.id ? " is-on" : ""),
                title: item.description || "",
                onClick: () => setLevel(item.id)
              }, `${item.name} ${item.count}`))
            )
          ),
          h(
            "div",
            { className: "ds-read-filter" },
            h("span", { className: "ds-read-filter-label" }, "难度"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              h("button", {
                type: "button",
                className: "ds-chip" + (!difficulty ? " is-on" : ""),
                onClick: () => setDifficulty("")
              }, "全部"),
              ["简单", "中等", "困难"].map((item) => h("button", {
                key: item,
                type: "button",
                className: "ds-chip" + (difficulty === item ? " is-on" : ""),
                onClick: () => setDifficulty(item)
              }, item))
            )
          ),
          h(
            "div",
            { className: "ds-read-filter" },
            h("span", { className: "ds-read-filter-label" }, "题型"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              h("button", {
                type: "button",
                className: "ds-chip" + (!type ? " is-on" : ""),
                onClick: () => setType("")
              }, "全部"),
              (catalog?.types || []).map((item) => h("button", {
                key: item.id,
                type: "button",
                className: "ds-chip" + (type === item.id ? " is-on" : ""),
                title: item.description || "",
                onClick: () => setType(item.id)
              }, `${item.name} ${item.count}`))
            )
          ),
          h(
            "div",
            { className: "ds-read-filter" },
            h("span", { className: "ds-read-filter-label" }, "学习状态"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              STATUS_FILTERS.map((item) => h("button", {
                key: item.id || "all",
                type: "button",
                className: "ds-chip" + (status === item.id ? " is-on" : ""),
                onClick: () => setStatus(item.id)
              }, item.label))
            )
          )
        ),
        loading && !passages.length ? h(
          "div",
          { className: "ds-skeleton", "aria-label": "正在读取阅读数据库" },
          [0, 1, 2, 3, 4, 5].map((item) => h("div", { key: item, className: "ds-sk" + (item % 3 === 1 ? " is-sm" : "") }))
        ) : passages.length ? h(
          "div",
          { className: "ds-read-scroll" },
          passages.map((item) => h(
            "div",
            { key: item.id, className: "ds-word-row ds-read-row" },
            h(
              "button",
              {
                type: "button",
                className: "ds-read-item" + (selectedId === item.id ? " is-active" : ""),
                style: { "--item-accent": levelColor(item.level) },
                onClick: () => setSelectedId(item.id),
                title: item.title
              },
              h(
                "div",
                { className: "ds-read-item-top" },
                h("span", { className: "ds-read-item-title" }, item.title),
                Number.isFinite(item.lastScore) ? h("span", { className: "ds-badge" }, `${item.lastScore} 分`) : null
              ),
              h(
                "div",
                { className: "ds-read-item-sub" },
                h("span", { className: "ds-read-lv is-" + item.level }, item.levelName),
                h("span", { className: "ds-read-pill is-diff-" + item.difficulty }, item.difficulty),
                h("span", { className: "ds-read-pill is-type" }, item.typeName),
                h("span", null, `${item.wordCount} 词 · ${item.questionCount} 题`),
                item.star ? h("span", { className: "ds-read-date" }, "★") : null
              )
            ),
            h("button", {
              type: "button",
              className: "ds-star-btn" + (item.star ? " is-on" : ""),
              title: item.star ? "取消收藏" : "收藏",
              "aria-label": item.star ? "取消收藏" : "收藏",
              disabled: Boolean(busy),
              onClick: () => patchPassage(item.id, { star: !item.star }, true)
            }, item.star ? "★" : "☆")
          ))
        ) : h("div", { className: "ds-empty" }, "没有匹配的阅读文章")
      ),
      h(
        "div",
        { className: "ds-card ds-read-detail", style: accentStyle2 },
        passage ? h(
          "div",
          { className: "ds-col" },
          h(
            "div",
            { className: "ds-read-head" },
            h("div", { className: "ds-read-kicker" }, `READING · ${passage.levelName}`),
            h(
              "div",
              { className: "ds-row" },
              h("h3", { className: "ds-read-title" }, passage.title),
              h("span", { className: "ds-spacer" }),
              h("button", {
                type: "button",
                className: "ds-action" + (selectedStar ? " is-on" : ""),
                disabled: Boolean(busy),
                onClick: () => patchPassage(passage.id, { star: !selectedStar })
              }, selectedStar ? "★ 已收藏" : "☆ 收藏")
            ),
            h(
              "div",
              { className: "ds-read-meta" },
              h("span", { className: "ds-read-lv is-" + passage.level }, passage.levelName),
              h("span", { className: "ds-read-pill is-diff-" + passage.difficulty }, passage.difficulty),
              h("span", { className: "ds-read-pill is-type" }, passage.typeName),
              h("span", { className: "ds-read-topic" }, passage.topic)
            ),
            h(
              "div",
              { className: "ds-read-tools" },
              h(
                "span",
                { className: "ds-hint" },
                `${passage.wordCount} 词 · 建议 ${passage.suggestedMinutes} 分钟 · ${passage.questionCount} 题 · ${passage.source}`
              ),
              h("span", { className: "ds-spacer" }),
              h("span", { className: "ds-hint" }, "字号"),
              [["small", "小"], ["normal", "中"], ["large", "大"]].map(([id, label]) => h("button", {
                key: id,
                type: "button",
                className: "ds-chip" + (fontSize === id ? " is-on" : ""),
                onClick: () => setFontSize(id)
              }, label))
            )
          ),
          h(
            "div",
            { className: "ds-read-body" + (fontSize === "normal" ? "" : " is-" + fontSize) },
            passage.paragraphs.map((text, index) => h(
              "p",
              { key: index, className: "ds-read-para" },
              h("span", { className: "ds-read-pnum" }, String(index + 1)),
              text
            ))
          ),
          h(
            "div",
            { className: "ds-read-section" },
            h(
              "div",
              { className: "ds-read-label" },
              "QUESTIONS",
              h("b", null, `${questionCount} 题`),
              h("span", { className: "ds-spacer" }),
              h(
                "span",
                { className: "ds-hint" },
                submitted ? `答对 ${correctCount} / ${questionCount}` : `已答 ${answeredCount} / ${questionCount}`
              )
            ),
            submitted ? h(
              "div",
              { className: "ds-read-scorecard" },
              h(
                "div",
                {
                  className: "ds-read-ring",
                  style: { background: `conic-gradient(${levelColor(passage.level)} ${scorePct * 3.6}deg, var(--ds-line) 0)` }
                },
                h(
                  "div",
                  { className: "ds-read-ring-inner" },
                  h("b", null, scorePct),
                  h("span", null, "分")
                )
              ),
              h(
                "div",
                { className: "ds-read-score-text" },
                h("b", null, scorePct >= 60 ? "这篇完成得不错" : "再看一遍关键句"),
                h("span", { className: "ds-hint" }, `答对 ${correctCount} / ${questionCount}，分数已写入阅读进度`),
                h("button", { type: "button", className: "ds-btn3", onClick: retryQuiz }, "重做本篇")
              )
            ) : null,
            h(
              "div",
              { className: "ds-read-quiz" },
              questions.map((question, qIndex) => {
                const picked = answers[qIndex];
                const right = submitted && picked === question.answer;
                return h(
                  "div",
                  {
                    key: question.id || qIndex,
                    className: "ds-read-q" + (submitted ? right ? " is-right" : " is-wrong" : "")
                  },
                  h(
                    "div",
                    { className: "ds-read-q-head" },
                    h("span", { className: "ds-read-q-num" }, String(qIndex + 1)),
                    h("span", { className: "ds-read-q-stem" }, question.stem),
                    h("span", { className: "ds-read-pill is-type" }, question.typeName)
                  ),
                  question.options.map((option, oIndex) => {
                    const chosen = picked === oIndex;
                    let cls = "ds-read-opt";
                    if (!submitted && chosen) cls += " is-picked";
                    if (submitted && oIndex === question.answer) cls += " is-right";
                    else if (submitted && chosen) cls += " is-wrong";
                    return h(
                      "button",
                      {
                        key: oIndex,
                        type: "button",
                        className: cls,
                        disabled: submitted,
                        onClick: () => setAnswers((current) => ({ ...current, [qIndex]: oIndex }))
                      },
                      h("span", { className: "ds-read-opt-key" }, String.fromCharCode(65 + oIndex)),
                      h("span", null, option + (submitted && oIndex === question.answer ? "  ✓" : ""))
                    );
                  }),
                  submitted && question.explain ? h("div", { className: "ds-read-explain" }, question.explain) : null
                );
              })
            ),
            submitted ? null : h(
              "div",
              { className: "ds-row" },
              h("button", {
                type: "button",
                className: "ds-btn",
                disabled: Boolean(busy),
                onClick: submitQuiz
              }, "提交答案"),
              h("span", { className: "ds-hint" }, "提交后显示逐题解析，分数自动保存")
            )
          ),
          passage.vocab.length ? h(
            "div",
            { className: "ds-read-section" },
            h("div", { className: "ds-read-label" }, "VOCABULARY"),
            h(
              "div",
              { className: "ds-read-vocab" },
              passage.vocab.map((entry, index) => h(
                "span",
                { key: index, className: "ds-read-vocab-chip" },
                h("b", null, entry.w),
                h("span", null, entry.zh)
              ))
            )
          ) : null,
          passage.tips.length ? h(
            "div",
            { className: "ds-read-section" },
            h("div", { className: "ds-read-label" }, "READING TIPS"),
            h(
              "div",
              { className: "ds-read-tips" },
              passage.tips.map((tip, index) => h("div", { key: index, className: "ds-read-tip" }, tip))
            )
          ) : null,
          h(
            "div",
            { className: "ds-actions" },
            h("span", { className: "ds-hint", style: { alignSelf: "center" } }, "学习状态"),
            STATUS_ACTIONS.map((item) => h("button", {
              key: item.id,
              type: "button",
              className: "ds-action" + (selectedStatus === item.id ? " is-on" : ""),
              disabled: Boolean(busy),
              onClick: () => patchPassage(passage.id, { status: item.id })
            }, item.label))
          ),
          h(
            "div",
            { className: "ds-meta" },
            `${passage.levelName} · ${passage.difficulty} · ${passage.typeName}${passage.progress.attempts ? ` · 已答 ${passage.progress.attempts} 次` : ""}${Number.isFinite(passage.progress.lastScore) ? ` · 最近 ${passage.progress.lastScore} 分` : ""}`,
            h(ScoreTrend, { history: passage.progress.history })
          )
        ) : h(
          "div",
          { className: "ds-insert" },
          h("div", { className: "ds-insert-mark" }, "读"),
          h(
            "div",
            { className: "ds-insert-title" },
            loadingPassage ? "正在读取文章…" : "选一篇文章开始"
          ),
          h(
            "div",
            { className: "ds-insert-text" },
            "先限时通读，再定位题干证据；提交后逐题查看解析与同义替换。"
          )
        )
      ),
      h(
        "div",
        { className: "ds-hint" },
        "全部文章为原创模拟，按四级 / 六级 / 考研三档难度分级，并标注主旨、细节、推理、词义、态度与结构六类题型。"
      ),
      h(
        "div",
        { className: "ds-hint" },
        "阅读时可用字号切换调整版面；答题分数只统计真实提交的篇目，并计入阅读平均分。"
      )
    )
  );
}

// client/papers.js
var PAPER_KIND_LABELS = { mock: "原创模拟", real: "真题", custom: "导入" };
function paperKindLabel(kind) {
  return PAPER_KIND_LABELS[kind] || String(kind || "套题");
}
function formatClock(totalSeconds) {
  const value = Math.max(0, Math.trunc(Number(totalSeconds) || 0));
  const mm = String(Math.floor(value / 60)).padStart(2, "0");
  const ss = String(value % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}
function PapersPanel() {
  useStyleOnce();
  const [catalog, setCatalog] = useState(null);
  const [stats, setStats] = useState(null);
  const [papers, setPapers] = useState([]);
  const [total, setTotal] = useState(0);
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useLastId("papers");
  const [paper, setPaper] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingPaper, setLoadingPaper] = useState(false);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const [timerOn, setTimerOn] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [showSample, setShowSample] = useState({});
  const [fontSize, setFontSize] = useState("normal");
  useEffect(() => {
    if (!msg) return void 0;
    const timer = setTimeout(() => setMsg(""), 2800);
    return () => clearTimeout(timer);
  }, [msg]);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await jsonFetch(`${API}/papers/stats`);
        if (!alive) return;
        setCatalog(data.catalog);
        setStats(data.stats);
      } catch (e) {
        if (alive) setErr(`读取套题库失败：${e.message}`);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setErr("");
    (async () => {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (category) params.set("category", category);
      if (status) params.set("status", status);
      params.set("pageSize", "200");
      try {
        const data = await jsonFetch(`${API}/papers/list?${params.toString()}`);
        if (!alive) return;
        const list = data.papers || [];
        setCatalog(data.catalog);
        setPapers(list);
        setTotal(data.total || 0);
        setSelectedId((prev) => list.some((item) => item.id === prev) ? prev : list[0]?.id || "");
        setLoading(false);
      } catch (e) {
        if (alive) {
          setErr(`读取套题列表失败：${e.message}`);
          setLoading(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [query, category, status, reloadKey]);
  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setShowSample({});
    setTimerOn(false);
    setElapsed(0);
    setErr("");
    if (!selectedId) {
      setPaper(null);
      setLoadingPaper(false);
      return void 0;
    }
    let alive = true;
    setLoadingPaper(true);
    setPaper(null);
    (async () => {
      try {
        const data = await jsonFetch(`${API}/papers/paper?id=${encodeURIComponent(selectedId)}`);
        if (!alive) return;
        setPaper(data.paper);
        setRemaining(Math.max(1, Number(data.paper.duration) || 80) * 60);
        setLoadingPaper(false);
      } catch (e) {
        if (alive) {
          setErr(`读取套题失败：${e.message}`);
          setLoadingPaper(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [selectedId]);
  useEffect(() => {
    if (!timerOn) return void 0;
    const timer = setInterval(() => {
      setElapsed((value) => value + 1);
      setRemaining((value) => Math.max(0, value - 1));
    }, 1e3);
    return () => clearInterval(timer);
  }, [timerOn]);
  useEffect(() => {
    if (timerOn && remaining <= 0) setTimerOn(false);
  }, [timerOn, remaining]);
  const applySearch = (event) => {
    if (event) event.preventDefault();
    setQuery(queryInput.trim());
  };
  const patchPaper = async (id, patch, quiet = false) => {
    setBusy(id);
    setErr("");
    try {
      const data = await jsonFetch(`${API}/papers/progress`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, ...patch })
      });
      setStats(data.stats);
      setPapers((list) => list.map((item) => item.id === id ? {
        ...item,
        status: data.progress.status,
        star: data.progress.star,
        lastScore: data.progress.lastScore,
        bestScore: data.progress.bestScore,
        attempts: data.progress.attempts
      } : item));
      setPaper((current) => current && current.id === id ? { ...current, progress: data.progress } : current);
      setReloadKey((value) => value + 1);
      if (!quiet) {
        setMsg(patch.star !== void 0 ? patch.star ? "已收藏" : "已取消收藏" : patch.score !== void 0 ? "套题成绩已保存" : "学习状态已更新");
      }
      return data;
    } catch (e) {
      setErr(`更新套题状态失败：${e.message}`);
      return null;
    } finally {
      setBusy("");
    }
  };
  const paperPassages = paper?.reading?.passages || [];
  const questionRows = [];
  paperPassages.forEach((passage) => {
    passage.questions.forEach((question, qIndex) => {
      questionRows.push({ passage, question, qIndex, key: `${passage.id}:${question.id}` });
    });
  });
  const questionNumber = new Map(questionRows.map((row, index) => [row.key, index + 1]));
  const questionCount = questionRows.length;
  const answeredCount = questionRows.filter((row) => answers[row.key] !== void 0).length;
  const correctCount = submitted ? questionRows.reduce((sum, row) => sum + (answers[row.key] === row.question.answer ? 1 : 0), 0) : 0;
  const scorePct = submitted && questionCount ? Math.round(correctCount / questionCount * 100) : 0;
  const categoryColor = (id) => READING_LEVEL_COLORS[id] || "var(--ds-brand)";
  const accentStyle2 = { "--read-accent": categoryColor(paper?.category) };
  const selectedStar = paper?.progress?.star === true;
  const selectedStatus = paper?.progress?.status || "new";
  useListShortcuts({ items: papers, selectedId, onSelect: setSelectedId, disabled: Boolean(busy) });
  const clockText = formatClock(remaining);
  const totalSeconds = Math.max(1, Number(paper?.duration) || 80) * 60;
  const toggleSample = (key) => {
    setShowSample((current) => ({ ...current, [key]: !current[key] }));
  };
  const startTimer = () => {
    if (!paper) return;
    if (remaining <= 0) {
      setRemaining(totalSeconds);
      setElapsed(0);
    }
    setTimerOn(true);
  };
  const pauseTimer = () => setTimerOn(false);
  const resetTimer = () => {
    setTimerOn(false);
    setRemaining(totalSeconds);
    setElapsed(0);
  };
  const submitPaper = async () => {
    if (!paper || !questionCount) return;
    if (answeredCount < questionCount) {
      setMsg(`还有 ${questionCount - answeredCount} 道题没有作答`);
      return;
    }
    setBusy(paper.id);
    setErr("");
    try {
      const data = await jsonFetch(`${API}/papers/grade`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: paper.id, answers, duration: elapsed })
      });
      setTimerOn(false);
      setSubmitted(true);
      setStats(data.stats);
      setPapers((list) => list.map((item) => item.id === paper.id ? {
        ...item,
        status: data.progress.status,
        star: data.progress.star,
        lastScore: data.progress.lastScore,
        bestScore: data.progress.bestScore,
        attempts: data.progress.attempts
      } : item));
      setPaper((current) => current && current.id === paper.id ? { ...current, progress: data.progress } : current);
      setReloadKey((value) => value + 1);
      setMsg(`本次得分 ${data.score} 分（答对 ${data.correctCount} / ${data.total}），用时 ${formatClock(elapsed)}`);
    } catch (e) {
      setErr(`提交套题失败：${e.message}`);
    } finally {
      setBusy("");
    }
  };
  const retryPaper = () => {
    setAnswers({});
    setSubmitted(false);
    setShowSample({});
  };
  const paperMeta = (item) => {
    const parts = [];
    if (item.year) parts.push(`${item.year} 年${item.month ? ` ${item.month} 月` : ""}`);
    parts.push(paperKindLabel(item.kind));
    return parts.join(" · ");
  };
  return h(
    "div",
    { className: "ds-col" },
    stats ? h(
      "div",
      { className: "ds-stats" },
      h("span", { className: "ds-stat" }, "套题 ", h("b", null, stats.total)),
      h("span", { className: "ds-stat" }, "题目 ", h("b", null, stats.questions)),
      h("span", { className: "ds-stat" }, "未学 ", h("b", null, stats.new)),
      h("span", { className: "ds-stat" }, "学习中 ", h("b", null, stats.learning)),
      h("span", { className: "ds-stat" }, "已掌握 ", h("b", null, stats.mastered)),
      h("span", { className: "ds-stat" }, "收藏 ", h("b", null, stats.starred)),
      h("span", { className: "ds-stat" }, "平均分 ", h("b", null, stats.avgScore || 0)),
      h("span", { className: "ds-stat" }, "最好成绩 ", h("b", null, stats.bestScore || 0))
    ) : null,
    msg ? h("div", { className: "ds-msg" }, msg) : null,
    err ? h("div", { className: "ds-err", role: "alert" }, err) : null,
    h(
      "div",
      { className: "ds-paper" },
      h(
        "div",
        { className: "ds-card ds-paper-list" },
        h(
          "div",
          { className: "ds-row" },
          h("div", { className: "ds-card-title" }, "套题库"),
          h("span", { className: "ds-badge" }, `${total} 套`),
          h("span", { className: "ds-spacer" }),
          loading ? h("span", { className: "ds-hint" }, "读取中…") : null,
          h("span", { className: "ds-hint" }, `${catalog?.questionTotal || 0} 道题`)
        ),
        h(
          "form",
          { className: "ds-row", onSubmit: applySearch },
          h(
            "div",
            { className: "ds-search" },
            h(
              "svg",
              {
                className: "ds-search-icon",
                width: 15,
                height: 15,
                viewBox: "0 0 24 24",
                fill: "none",
                "aria-hidden": "true"
              },
              h("circle", { cx: 11, cy: 11, r: 7, stroke: "currentColor", strokeWidth: 2 }),
              h("path", { d: "M16.5 16.5 21 21", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" })
            ),
            h("input", {
              className: "ds-input",
              type: "search",
              placeholder: "搜索套题、原文、题干或解析",
              value: queryInput,
              onChange: (e) => setQueryInput(e.target.value),
              "aria-label": "搜索套题"
            })
          ),
          h("button", { className: "ds-btn", type: "submit" }, "搜索"),
          query ? h("button", {
            className: "ds-btn ds-btn2",
            type: "button",
            onClick: () => {
              setQuery("");
              setQueryInput("");
            }
          }, "清除") : null
        ),
        h(
          "div",
          { className: "ds-read-filters" },
          h(
            "div",
            { className: "ds-read-filter" },
            h("span", { className: "ds-read-filter-label" }, "套题分类"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              h("button", {
                type: "button",
                className: "ds-chip" + (!category ? " is-on" : ""),
                onClick: () => setCategory("")
              }, "全部"),
              (catalog?.categories || []).map((item) => h("button", {
                key: item.id,
                type: "button",
                className: "ds-chip" + (category === item.id ? " is-on" : ""),
                title: item.description || "",
                onClick: () => setCategory(item.id)
              }, `${item.name} ${item.count}`))
            )
          ),
          h(
            "div",
            { className: "ds-read-filter" },
            h("span", { className: "ds-read-filter-label" }, "学习状态"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              STATUS_FILTERS.map((item) => h("button", {
                key: item.id || "all",
                type: "button",
                className: "ds-chip" + (status === item.id ? " is-on" : ""),
                onClick: () => setStatus(item.id)
              }, item.label))
            )
          )
        ),
        loading && !papers.length ? h(
          "div",
          { className: "ds-skeleton", "aria-label": "正在读取套题库" },
          [0, 1, 2, 3, 4].map((item) => h("div", { key: item, className: "ds-sk" + (item % 3 === 1 ? " is-sm" : "") }))
        ) : papers.length ? h(
          "div",
          { className: "ds-paper-scroll" },
          papers.map((item) => h(
            "div",
            { key: item.id, className: "ds-word-row ds-read-row" },
            h(
              "button",
              {
                type: "button",
                className: "ds-read-item" + (selectedId === item.id ? " is-active" : ""),
                style: { "--item-accent": categoryColor(item.category) },
                onClick: () => setSelectedId(item.id),
                title: item.title
              },
              h(
                "div",
                { className: "ds-read-item-top" },
                h("span", { className: "ds-read-item-title" }, item.title),
                item.bestScore !== null ? h("span", { className: "ds-badge" }, `${item.bestScore} 分`) : null
              ),
              h(
                "div",
                { className: "ds-read-item-sub" },
                h("span", { className: "ds-read-lv is-" + item.category }, item.categoryName),
                h("span", { className: "ds-read-pill is-type" }, paperKindLabel(item.kind)),
                h("span", null, `${item.passageCount} 篇 · ${item.questionCount} 题`),
                h("span", null, `${item.duration} 分钟`),
                item.star ? h("span", { className: "ds-read-date" }, "★") : null
              )
            ),
            h("button", {
              type: "button",
              className: "ds-star-btn" + (item.star ? " is-on" : ""),
              title: item.star ? "取消收藏" : "收藏",
              "aria-label": item.star ? "取消收藏" : "收藏",
              disabled: Boolean(busy),
              onClick: () => patchPaper(item.id, { star: !item.star }, true)
            }, item.star ? "★" : "☆")
          ))
        ) : h("div", { className: "ds-empty" }, "没有匹配的套题"),
        catalog?.custom?.error ? h("div", { className: "ds-err" }, `自定义套题文件有误：${catalog.custom.error}`) : null,
        catalog?.custom?.count ? h("div", { className: "ds-paper-note" }, `已导入 ${catalog.custom.count} 套自定义套题：${catalog.custom.path}`) : null,
        catalog?.notice ? h("div", { className: "ds-paper-note" }, catalog.notice) : null
      ),
      h(
        "div",
        { className: "ds-card ds-read-detail ds-paper-detail", style: accentStyle2 },
        paper ? h(
          "div",
          { className: "ds-col" },
          h(
            "div",
            { className: "ds-read-head" },
            h("div", { className: "ds-read-kicker" }, `PAPER · ${paper.categoryName}`),
            h(
              "div",
              { className: "ds-row" },
              h("h3", { className: "ds-read-title" }, paper.title),
              h("span", { className: "ds-spacer" }),
              h("button", {
                type: "button",
                className: "ds-action" + (selectedStar ? " is-on" : ""),
                disabled: Boolean(busy),
                onClick: () => patchPaper(paper.id, { star: !selectedStar })
              }, selectedStar ? "★ 已收藏" : "☆ 收藏")
            ),
            h(
              "div",
              { className: "ds-read-meta" },
              h("span", { className: "ds-read-lv is-" + paper.category }, paper.categoryName),
              h("span", { className: "ds-read-pill is-type" }, paperKindLabel(paper.kind)),
              paper.year ? h("span", { className: "ds-read-pill" }, `${paper.year} 年${paper.month ? ` ${paper.month} 月` : ""}`) : null,
              h("span", { className: "ds-read-topic" }, paper.subtitle || paper.description)
            ),
            h(
              "div",
              { className: "ds-read-tools" },
              h(
                "span",
                { className: "ds-hint" },
                `${paper.passageCount} 篇 · ${paper.questionCount} 题 · 建议 ${paper.duration} 分钟 · ${paper.source}`
              ),
              h("span", { className: "ds-spacer" }),
              h("span", { className: "ds-hint" }, "字号"),
              [["small", "小"], ["normal", "中"], ["large", "大"]].map(([id, label]) => h("button", {
                key: id,
                type: "button",
                className: "ds-chip" + (fontSize === id ? " is-on" : ""),
                onClick: () => setFontSize(id)
              }, label))
            )
          ),
          h(
            "div",
            { className: "ds-paper-timerbar" },
            h("span", { className: "ds-paper-clock" + (remaining <= 300 ? " is-warn" : "") }, clockText),
            h(
              "span",
              { className: "ds-paper-timer-hint" },
              timerOn ? `计时中 · 已用 ${formatClock(elapsed)}` : remaining <= 0 ? "时间到，可继续作答或重开计时" : "尚未开始计时"
            ),
            h("span", { className: "ds-spacer" }),
            timerOn ? h("button", { type: "button", className: "ds-btn3", onClick: pauseTimer }, "暂停") : h("button", { type: "button", className: "ds-btn3", onClick: startTimer }, remaining <= 0 ? "重新计时" : "开始计时"),
            h("button", { type: "button", className: "ds-btn3", onClick: resetTimer }, "重置"),
            h(
              "span",
              { className: "ds-paper-timer-hint" },
              `写作 ${paper.writing?.minutes || 30} 分 · 阅读 ${paper.reading?.minutes || 40} 分 · 翻译 ${paper.translation?.minutes || 10} 分`
            )
          ),
          paper.writing ? h(
            "div",
            { className: "ds-paper-section" },
            h(
              "div",
              { className: "ds-paper-section-head" },
              h("span", { className: "ds-paper-section-title" }, "WRITING 写作"),
              h("span", { className: "ds-paper-section-meta" }, `${paper.writing.minutes} 分钟`),
              h("span", { className: "ds-spacer" }),
              paper.writing.sample ? h("button", {
                type: "button",
                className: "ds-btn3",
                onClick: () => toggleSample("writing")
              }, showSample.writing ? "收起范文" : "查看参考范文") : null
            ),
            h("div", { className: "ds-paper-prompt" }, paper.writing.prompt),
            showSample.writing && paper.writing.sample ? h("div", { className: "ds-paper-sample" }, paper.writing.sample) : null,
            paper.writing.tips.length ? h(
              "div",
              { className: "ds-read-tips" },
              paper.writing.tips.map((tip, index) => h("div", { key: index, className: "ds-read-tip" }, tip))
            ) : null
          ) : null,
          h(
            "div",
            { className: "ds-read-section" },
            h(
              "div",
              { className: "ds-read-label" },
              "READING",
              h("b", null, `${questionCount} 题`),
              h("span", { className: "ds-spacer" }),
              h(
                "span",
                { className: "ds-hint" },
                submitted ? `答对 ${correctCount} / ${questionCount}` : `已答 ${answeredCount} / ${questionCount}`
              )
            ),
            h(
              "div",
              { className: "ds-paper-nav" },
              paperPassages.map((passage, index) => h("span", { key: passage.id, className: "ds-chip" }, `阅读 ${index + 1}`))
            ),
            paperPassages.map((passage, pIndex) => h(
              "div",
              { key: passage.id, className: "ds-paper-passage" },
              h(
                "div",
                { className: "ds-paper-passage-title" },
                `Passage ${pIndex + 1} · ${passage.title}`,
                h("span", null, `${passage.wordCount} 词 · ${passage.questionCount} 题`)
              ),
              h(
                "div",
                { className: "ds-paper-passage-body" + (fontSize === "normal" ? "" : " is-" + fontSize) },
                passage.paragraphs.map((text, index) => h(
                  "p",
                  { key: index, className: "ds-read-para" },
                  h("span", { className: "ds-read-pnum" }, String(index + 1)),
                  text
                ))
              ),
              h(
                "div",
                { className: "ds-read-quiz" },
                passage.questions.map((question) => {
                  const key = `${passage.id}:${question.id}`;
                  const picked = answers[key];
                  const right = submitted && picked === question.answer;
                  return h(
                    "div",
                    {
                      key,
                      className: "ds-read-q" + (submitted ? right ? " is-right" : " is-wrong" : "")
                    },
                    h(
                      "div",
                      { className: "ds-read-q-head" },
                      h("span", { className: "ds-read-q-num" }, String(questionNumber.get(key))),
                      h("span", { className: "ds-read-q-stem" }, question.stem),
                      h("span", { className: "ds-read-pill is-type" }, question.typeName)
                    ),
                    question.options.map((option, oIndex) => {
                      const chosen = picked === oIndex;
                      let cls = "ds-read-opt";
                      if (!submitted && chosen) cls += " is-picked";
                      if (submitted && oIndex === question.answer) cls += " is-right";
                      else if (submitted && chosen) cls += " is-wrong";
                      return h(
                        "button",
                        {
                          key: oIndex,
                          type: "button",
                          className: cls,
                          disabled: submitted,
                          onClick: () => setAnswers((current) => ({ ...current, [key]: oIndex }))
                        },
                        h("span", { className: "ds-read-opt-key" }, String.fromCharCode(65 + oIndex)),
                        h("span", null, option + (submitted && oIndex === question.answer ? "  ✓" : ""))
                      );
                    }),
                    submitted && question.explain ? h("div", { className: "ds-read-explain" }, question.explain) : null
                  );
                })
              )
            ))
          ),
          submitted ? h(
            "div",
            { className: "ds-read-scorecard" },
            h(
              "div",
              {
                className: "ds-read-ring",
                style: { background: `conic-gradient(${categoryColor(paper.category)} ${scorePct * 3.6}deg, var(--ds-line) 0)` }
              },
              h(
                "div",
                { className: "ds-read-ring-inner" },
                h("b", null, scorePct),
                h("span", null, "分")
              )
            ),
            h(
              "div",
              { className: "ds-read-score-text" },
              h("b", null, scorePct >= 60 ? "整套完成得不错" : "复盘错题再练一遍"),
              h(
                "span",
                { className: "ds-hint" },
                `答对 ${correctCount} / ${questionCount}，用时 ${formatClock(elapsed)}，分数已写入套题进度`
              ),
              h(
                "div",
                { className: "ds-paper-breakdown" },
                paperPassages.map((passage) => {
                  const total2 = passage.questions.length;
                  const right = passage.questions.reduce((sum, question) => sum + (answers[`${passage.id}:${question.id}`] === question.answer ? 1 : 0), 0);
                  return h(
                    "div",
                    { key: passage.id },
                    `${passage.title}：答对 `,
                    h("b", null, `${right} / ${total2}`)
                  );
                })
              ),
              h("button", { type: "button", className: "ds-btn3", onClick: retryPaper }, "重做本套")
            )
          ) : h(
            "div",
            { className: "ds-row" },
            h("button", {
              type: "button",
              className: "ds-btn",
              disabled: Boolean(busy),
              onClick: submitPaper
            }, "提交整套答案"),
            h(
              "span",
              { className: "ds-hint" },
              "阅读题自动评分；写作与翻译对照参考范文自查"
            )
          ),
          paper.translation ? h(
            "div",
            { className: "ds-paper-section" },
            h(
              "div",
              { className: "ds-paper-section-head" },
              h("span", { className: "ds-paper-section-title" }, "TRANSLATION 翻译"),
              h("span", { className: "ds-paper-section-meta" }, `${paper.translation.minutes} 分钟`),
              h("span", { className: "ds-spacer" }),
              paper.translation.reference ? h("button", {
                type: "button",
                className: "ds-btn3",
                onClick: () => toggleSample("translation")
              }, showSample.translation ? "收起参考译文" : "查看参考译文") : null
            ),
            h("div", { className: "ds-paper-prompt" }, paper.translation.prompt),
            showSample.translation && paper.translation.reference ? h("div", { className: "ds-paper-sample" }, paper.translation.reference) : null,
            paper.translation.tips.length ? h(
              "div",
              { className: "ds-read-tips" },
              paper.translation.tips.map((tip, index) => h("div", { key: index, className: "ds-read-tip" }, tip))
            ) : null
          ) : null,
          h(
            "div",
            { className: "ds-actions" },
            h("span", { className: "ds-hint", style: { alignSelf: "center" } }, "学习状态"),
            STATUS_ACTIONS.map((item) => h("button", {
              key: item.id,
              type: "button",
              className: "ds-action" + (selectedStatus === item.id ? " is-on" : ""),
              disabled: Boolean(busy),
              onClick: () => patchPaper(paper.id, { status: item.id })
            }, item.label))
          ),
          h(
            "div",
            { className: "ds-meta" },
            `${paper.categoryName} · ${paperMeta(paper)}${paper.progress.attempts ? ` · 已练 ${paper.progress.attempts} 次` : ""}${paper.progress.bestScore !== null ? ` · 最好 ${paper.progress.bestScore} 分` : ""}`,
            h(ScoreTrend, { history: paper.progress.history })
          )
        ) : h(
          "div",
          { className: "ds-insert" },
          h("div", { className: "ds-insert-mark" }, "套"),
          h(
            "div",
            { className: "ds-insert-title" },
            loadingPaper ? "正在读取套题…" : "选一套题开始"
          ),
          h(
            "div",
            { className: "ds-insert-text" },
            "先开始计时，按写作 → 阅读 → 翻译的顺序完成；提交后查看整卷得分与逐题解析。"
          )
        )
      )
    ),
    h(
      "div",
      { className: "ds-hint" },
      "整套练习按四级 / 六级 / 考研分类，每套含写作、3 篇阅读（12 道题）和翻译；阅读题自动评分，写作与翻译提供参考范文。"
    ),
    h(
      "div",
      { className: "ds-hint" },
      "内置套题为原创模拟；历年真题原文受版权保护，如需练习自己合法获取的真题，可用 paper-import 导入本地 JSON。"
    )
  );
}

// client/politics.js
function XiGaiPanel() {
  return h(MathPanel, {
    moduleId: "xi-gai",
    subject: "politics",
    apiBase: `${API}/politicsdb`,
    title: "习概系统学习",
    hint: "导论 + 17 章 · 核心表述 · 材料分析",
    labels: {
      outline: "本章知识框架",
      examPoints: "常见考点",
      keypoints: "核心表述",
      examples: "材料分析",
      exercises: "课后思考",
      pitfalls: "易错点"
    }
  });
}

// client/exam408.js
var BASE = `${API}/exam408`;
var COURSE_META = {
  DS: { short: "DS", color: "#3b82f6", tagline: "线性结构 · 树与图 · 查找与排序" },
  CO: { short: "CO", color: "#8b5cf6", tagline: "数据表示 · 运算器 · 存储器 · 指令系统" },
  OS: { short: "OS", color: "#10b981", tagline: "进程线程 · 内存管理 · 文件与 I/O" },
  NW: { short: "NW", color: "#f59e0b", tagline: "体系结构 · 物理层 · 网络层 · 传输层" }
};
var STATUS_TEXT2 = { draft: "待审核内容", in_review: "审核中", approved: "已审核", published: "已发布" };
var DIFFICULTY_TEXT = { L1: "基础", L2: "简单", L3: "中等", L4: "较难", L5: "综合" };
var TAG_TEXT = { syllabus_core: "大纲核心", teaching_explanation: "教学讲解", platform_extension: "拓展内容" };
var css2 = `
.ds408{display:flex;flex-direction:column;gap:14px;color:var(--dsw-alias-label-primary,#20242b);min-width:0}
.ds408-toolbar{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
.ds408-input{flex:1;min-width:200px;height:38px;border-radius:10px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.25));background:transparent;color:inherit;padding:0 13px;font:inherit;font-size:13.5px;outline:none;transition:border-color .15s}
.ds408-input:focus{border-color:var(--dsw-alias-brand-primary,#5b8cff)}
.ds408-btn{border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.25));border-radius:9px;background:transparent;color:inherit;padding:8px 15px;font-size:13px;font-weight:550;cursor:pointer;transition:background .15s,border-color .15s,filter .15s}
.ds408-btn:hover{background:rgba(91,140,255,.08);border-color:rgba(91,140,255,.35)}
.ds408-btn.primary{background:var(--dsw-alias-brand-primary,#5b8cff);border-color:transparent;color:#fff;font-weight:650}
.ds408-btn.primary:hover{filter:brightness(1.06)}
.ds408-btn:disabled{opacity:.45;cursor:default}
/* 高优先级（.ds408 .ds408-select = 0,2,0）压过宿主主题的「类+元素」select 规则；对称 padding + 自适应高度保证文字垂直居中 */
.ds408 .ds408-select{height:auto;min-height:40px;line-height:1.5;border-radius:10px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.25));background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.05));color:inherit;font:inherit;font-size:13.5px;padding:8px 12px;margin:0;outline:none;cursor:pointer;width:100%;text-overflow:ellipsis;box-sizing:border-box}
.ds408 .ds408-select:focus{border-color:var(--dsw-alias-brand-primary,#5b8cff)}
.ds408-field{flex:1;min-width:180px;max-width:440px;display:flex;align-items:center;gap:8px}
.ds408-field-label{font-size:12px;font-weight:750;letter-spacing:1px;color:var(--dsw-alias-label-tertiary,#86909c);flex:none}
.ds408-entry-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
.ds408-entry{border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.2));background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.05));border-radius:15px;padding:18px;text-align:left;color:inherit;display:flex;flex-direction:column;gap:10px;cursor:pointer;min-width:0;transition:border-color .15s,transform .15s,box-shadow .15s}
.ds408-entry:hover,.ds408-entry.active{border-color:var(--course-color,var(--dsw-alias-brand-primary,#5b8cff));transform:translateY(-2px);box-shadow:0 10px 28px rgba(15,23,42,.10)}
.ds408-course-top{display:flex;align-items:center;gap:11px}
.ds408-entry-code{width:48px;height:48px;border-radius:13px;display:grid;place-items:center;font-size:15px;font-weight:800;background:var(--course-soft);color:var(--course-color);flex:none}
.ds408-entry-name{font-size:17px;font-weight:800;line-height:1.4}
.ds408-course-meta{font-size:12px;line-height:1.6;color:var(--dsw-alias-label-tertiary,#86909c)}
.ds408-entry-go{font-size:13px;font-weight:750;color:var(--course-color,var(--dsw-alias-brand-primary,#5b8cff))}
.ds408-progress{height:7px;background:rgba(127,127,127,.16);border-radius:8px;overflow:hidden}
.ds408-progress>i{display:block;height:100%;background:var(--course-color);border-radius:8px}
.ds408-tag{font-size:11px;padding:3.5px 10px;border-radius:99px;background:rgba(127,127,127,.12);color:var(--dsw-alias-label-secondary,#667085);white-space:nowrap}
.ds408-topbar{display:flex;align-items:center;gap:9px;flex-wrap:wrap;padding:12px 14px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.2));background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.04));border-radius:14px}
.ds408-topbar-title{font-size:15px;font-weight:800;flex:none}
.ds408-reader{border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.2));background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.04));border-radius:15px;padding:24px 28px;min-height:440px;min-width:0}
.ds408-reader .ds408-prose{font-size:16.5px;line-height:2}
.ds408-reader .ds408-block{padding:16px 18px;margin-top:14px}
.ds408-reader .ds408-label{font-size:12px;margin-bottom:8px}
.ds408-reader .ds408-option{font-size:14.5px}
.ds408-heading{font-size:24px;font-weight:800;line-height:1.4;margin:0}
.ds408-label{font-size:11.5px;font-weight:750;color:var(--dsw-alias-label-tertiary,#86909c);letter-spacing:1px;text-transform:uppercase;margin-bottom:7px}
.ds408-prose{font-size:14px;line-height:1.9;white-space:pre-wrap;color:var(--dsw-alias-label-secondary,#596273);min-width:0;word-break:break-word}
.ds408-block{padding:14px 16px;border-radius:12px;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.07));border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.16));margin-top:12px}
.ds408-tags{display:flex;gap:7px;flex-wrap:wrap}
.ds408-section{padding:18px 0;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.16))}
.ds408-section:last-child{border-bottom:0}
.ds408-section h4{font-size:17px;margin:0 0 10px;font-weight:750}
.ds408-kp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:9px;margin-top:10px}
.ds408-kp{display:flex;align-items:center;gap:9px;text-align:left;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.18));border-radius:11px;background:transparent;color:inherit;padding:12px 14px;cursor:pointer;font:inherit;transition:border-color .15s,background .15s}
.ds408-kp:hover{border-color:rgba(91,140,255,.4);background:rgba(91,140,255,.07)}
.ds408-kp-title{font-size:13.5px;font-weight:650;flex:1;min-width:0;line-height:1.5}
.ds408-id{font-size:11px;color:var(--dsw-alias-label-tertiary,#86909c);font-family:ui-monospace,monospace;flex:none}
.ds408-question{border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.2));border-radius:14px;padding:16px 18px;margin:10px 0;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.035))}
.ds408-option{display:block;text-align:left;width:100%;padding:11px 14px;border-radius:10px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.18));background:transparent;color:inherit;font:inherit;font-size:14px;line-height:1.6;margin-top:8px;cursor:pointer;transition:border-color .15s,background .15s}
.ds408-option:hover{border-color:rgba(91,140,255,.4)}
.ds408-option.selected{border-color:var(--dsw-alias-brand-primary,#5b8cff);background:rgba(91,140,255,.1);font-weight:600}
.ds408-option.correct{border-color:#16a34a;background:rgba(22,163,74,.10)}
.ds408-option.wrong{border-color:#dc5050;background:rgba(220,80,80,.08)}
.ds408-answer{border-left:3px solid #16a34a;border-radius:12px;padding:13px 16px;background:rgba(22,163,74,.07);margin-top:12px}
.ds408-answer.bad{border-left-color:#dc5050;background:rgba(220,80,80,.06)}
.ds408-empty{padding:40px 14px;text-align:center;color:var(--dsw-alias-label-tertiary,#86909c);font-size:13.5px;line-height:1.8}
.ds408-error{padding:11px 14px;border-radius:10px;background:rgba(220,80,80,.1);color:#dc5050;font-size:13px;line-height:1.6}
@media(max-width:680px){.ds408-entry-grid{grid-template-columns:1fr}.ds408-reader{padding:16px}.ds408-heading{font-size:20px}}
`;
async function getJson2(path) {
  const response = await fetch(path, { headers: { accept: "application/json" } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.ok === false) throw new Error(data.error || `请求失败（${response.status}）`);
  return data;
}
async function postJson2(path, body) {
  const response = await fetch(path, { method: "POST", headers: { accept: "application/json", "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.ok === false) throw new Error(data.error || `请求失败（${response.status}）`);
  return data;
}
function Chip({ children }) {
  return h("span", { className: "ds408-tag" }, children);
}
function PanelTitle({ eyebrow, children, right }) {
  return h(
    "div",
    { className: "ds408-toolbar" },
    h(
      "div",
      { style: { flex: 1, minWidth: 0 } },
      h("div", { className: "ds408-label" }, eyebrow),
      h("div", { style: { fontSize: 18, fontWeight: 800 } }, children)
    ),
    right || null
  );
}
function Exam408Panel() {
  useStyleOnce();
  useEffect(() => {
    if (typeof document === "undefined") return;
    let style = document.getElementById("dsh-study/exam408.css");
    if (!style) {
      style = document.createElement("style");
      style.id = "dsh-study/exam408.css";
      document.head.appendChild(style);
    }
    if (style.textContent !== css2) style.textContent = css2;
  }, []);
  const [courses, setCourses] = useState([]);
  const [progress, setProgress] = useState(null);
  const [mistakes, setMistakes] = useState([]);
  const [gradedAttempt, setGradedAttempt] = useState(null);
  const [selfAssessment, setSelfAssessment] = useState("");
  const [courseId, setCourseId] = useState("DS");
  const [chapters, setChapters] = useState([]);
  const [chapterId, setChapterId] = useState("");
  const [chapter, setChapter] = useState(null);
  const [knowledge, setKnowledge] = useState(null);
  const [questionType, setQuestionType] = useState("example");
  const [questions, setQuestions] = useState([]);
  const [question, setQuestion] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [showAnswer, setShowAnswer] = useState(false);
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");
  const [view, setView] = useState("home");
  const loadProgress = useCallback(async () => {
    try {
      const [p, m] = await Promise.all([getJson2(`${BASE}/progress`), getJson2(`${BASE}/mistakes`)]);
      setProgress(p);
      setMistakes(m.mistakes || []);
    } catch (e) {
      setError(`读取学习记录失败：${e.message}`);
    }
  }, []);
  const savePosition = async (id, knowledgeId = null, nextView = "catalog") => {
    try {
      await postJson2(`${BASE}/progress/position`, { course_id: courseId, chapter_id: id, knowledge_id: knowledgeId, view: nextView });
    } catch (e) {
      setError(`保存学习位置失败：${e.message}`);
    }
  };
  const updateKnowledgeStatus = async (status) => {
    if (!knowledge) return;
    try {
      await postJson2(`${BASE}/progress/knowledge`, { id: knowledge.id, status });
      await loadProgress();
    } catch (e) {
      setError(`保存知识点进度失败：${e.message}`);
    }
  };
  const submitAttempt = async () => {
    if (!question || !selectedAnswer) return;
    try {
      const result = await postJson2(`${BASE}/progress/attempt`, { question_id: question.id, selected_answer: selectedAnswer, ...!(question.options || []).length ? { self_assessment: selfAssessment === "correct" } : {} });
      setGradedAttempt(result.attempt);
      setShowAnswer(true);
      await loadProgress();
    } catch (e) {
      setError(`保存作答记录失败：${e.message}`);
    }
  };
  const resolveWrong = async (id) => {
    try {
      await postJson2(`${BASE}/mistakes/resolve`, { question_id: id, resolved: true });
      await loadProgress();
    } catch (e) {
      setError(`更新错题状态失败：${e.message}`);
    }
  };
  const loadHome = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const courseData = await getJson2(`${BASE}/courses`);
      setCourses(courseData.courses || []);
    } catch (e) {
      setError(`读取 408 课程失败：${e.message}`);
    } finally {
      setLoading(false);
    }
  }, []);
  const loadChapters = useCallback(async (id) => {
    setDetailLoading(true);
    setError("");
    setChapter(null);
    setKnowledge(null);
    setQuestion(null);
    try {
      const data = await getJson2(`${BASE}/chapters?course=${encodeURIComponent(id)}`);
      setChapters(data.chapters || []);
      const first = (data.chapters || []).find((x) => x.content_available);
      setChapterId(first?.id || "");
      if (first) {
        const detail = await getJson2(`${BASE}/chapter?id=${encodeURIComponent(first.id)}`);
        setChapter(detail.chapter || null);
      }
    } catch (e) {
      setError(`读取章节目录失败：${e.message}`);
    } finally {
      setDetailLoading(false);
    }
  }, []);
  const openChapter = async (id) => {
    setChapterId(id);
    setKnowledge(null);
    setQuestion(null);
    setDetailLoading(true);
    setError("");
    try {
      const data = await getJson2(`${BASE}/chapter?id=${encodeURIComponent(id)}`);
      setChapter(data.chapter || null);
      await savePosition(id);
    } catch (e) {
      setChapter(null);
      setError(`该章节正文尚未录入或读取失败：${e.message}`);
    } finally {
      setDetailLoading(false);
    }
  };
  const openKnowledge = async (id) => {
    setDetailLoading(true);
    setError("");
    setQuestion(null);
    try {
      const data = await getJson2(`${BASE}/knowledge?id=${encodeURIComponent(id)}`);
      setKnowledge(data.knowledge || null);
      await savePosition(data.knowledge?.chapter_id || chapterId, id, "knowledge");
      document.querySelector(".ds408-reader")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) {
      setError(`读取知识点失败：${e.message}`);
    } finally {
      setDetailLoading(false);
    }
  };
  const loadQuestions = async (type) => {
    setView("questions");
    setQuestionType(type);
    setQuestion(null);
    setShowAnswer(false);
    setSelectedAnswer("");
    setGradedAttempt(null);
    setSelfAssessment("");
    setDetailLoading(true);
    setError("");
    try {
      const data = await getJson2(`${BASE}/questions?type=${type}&chapter=${encodeURIComponent(chapterId)}&page=1&pageSize=50`);
      setQuestions(data.items || []);
    } catch (e) {
      setError(`读取题目失败：${e.message}`);
    } finally {
      setDetailLoading(false);
    }
  };
  const runSearch = async () => {
    if (!query.trim()) {
      setSearchResults(null);
      return;
    }
    setDetailLoading(true);
    setError("");
    try {
      const data = await getJson2(`${BASE}/search?q=${encodeURIComponent(query.trim())}&page=1&pageSize=50`);
      setSearchResults(data.items || []);
      setView("search");
    } catch (e) {
      setError(`搜索失败：${e.message}`);
    } finally {
      setDetailLoading(false);
    }
  };
  const openQuestion = async (id) => {
    setDetailLoading(true);
    setError("");
    setShowAnswer(false);
    setSelectedAnswer("");
    setGradedAttempt(null);
    setSelfAssessment("");
    setView("questions");
    try {
      const data = await getJson2(`${BASE}/question?id=${encodeURIComponent(id)}`);
      setQuestion(data.question || null);
    } catch (e) {
      setError(`读取题目详情失败：${e.message}`);
    } finally {
      setDetailLoading(false);
    }
  };
  useEffect(() => {
    loadHome();
    loadProgress();
  }, [loadHome, loadProgress]);
  useEffect(() => {
    if (courseId) loadChapters(courseId);
  }, [courseId, loadChapters]);
  const selectedCourse = courses.find((x) => x.id === courseId);
  const loadedChapters = chapters.filter((x) => x.content_available).length;
  const knowledgeItems = useMemo(() => chapter?.knowledge || [], [chapter]);
  const orderedKnowledgeIds = useMemo(() => {
    const ids = (chapter?.sections || []).flatMap((s) => s.knowledgeIds || []);
    return ids.length ? ids : knowledgeItems.map((k) => k.id);
  }, [chapter, knowledgeItems]);
  const knowledgeIndex = knowledge ? orderedKnowledgeIds.indexOf(knowledge.id) : -1;
  const chooseCourse = (id) => {
    setCourseId(id);
    setView("course");
    setKnowledge(null);
    setQuestion(null);
    setSearchResults(null);
  };
  const backToHome = () => {
    setView("home");
    setKnowledge(null);
    setQuestion(null);
    setSearchResults(null);
  };
  const backToCourse = () => {
    setView("course");
    setQuestion(null);
    setSearchResults(null);
  };
  const closeKnowledge = () => {
    setKnowledge(null);
    setShowAnswer(false);
  };
  useEffect(() => {
    if (view !== "course" || !knowledge || knowledgeIndex < 0) return;
    const onKey = (e) => {
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (e.key === "ArrowRight" && knowledgeIndex < orderedKnowledgeIds.length - 1) {
        e.preventDefault();
        openKnowledge(orderedKnowledgeIds[knowledgeIndex + 1]);
      } else if (e.key === "ArrowLeft" && knowledgeIndex > 0) {
        e.preventDefault();
        openKnowledge(orderedKnowledgeIds[knowledgeIndex - 1]);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        updateKnowledgeStatus("learning");
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        updateKnowledgeStatus("mastered");
      } else if (e.key === "Escape") {
        e.preventDefault();
        closeKnowledge();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, knowledge, knowledgeIndex, orderedKnowledgeIds]);
  const entryCards = courses.map((course) => {
    const meta = COURSE_META[course.id] || { short: course.id, color: "#64748b", tagline: "" };
    const available = course.id === "DS" ? loadedChapters : 0;
    return h(
      "button",
      {
        type: "button",
        key: course.id,
        className: "ds408-entry" + (courseId === course.id ? " active" : ""),
        onClick: () => chooseCourse(course.id),
        style: { "--course-color": meta.color, "--course-soft": `${meta.color}20` }
      },
      h(
        "div",
        { className: "ds408-course-top" },
        h("span", { className: "ds408-entry-code" }, meta.short),
        h(
          "div",
          { style: { flex: 1, minWidth: 0 } },
          h("div", { className: "ds408-entry-name" }, course.name),
          h("div", { className: "ds408-course-meta" }, meta.tagline)
        ),
        h("span", { className: "ds408-tag" }, course.id)
      ),
      h("div", { className: "ds408-progress" }, h("i", { style: { width: `${course.chapter_count ? available / course.chapter_count * 100 : 0}%` } })),
      h("div", { className: "ds408-course-meta" }, `${course.chapter_count} 章 · ${course.section_count} 节 · ${course.knowledge_count} 个规划知识点` + (course.id === "DS" ? ` · 已录入 ${available} 章` : "")),
      h("div", { className: "ds408-entry-go" }, `进入 ${course.name} 学习 →`)
    );
  });
  const homeView = h(
    "div",
    null,
    h(PanelTitle, { eyebrow: "POSTGRADUATE 408 · COURSES" }, "选择课程，进入对应学习系统"),
    h(
      "div",
      { className: "ds408-toolbar" },
      h("input", { className: "ds408-input", value: query, placeholder: "搜索全部章节、知识点或题目…", onChange: (e) => setQuery(e.target.value), onKeyDown: (e) => {
        if (e.key === "Enter") runSearch();
      }, "aria-label": "搜索 408 知识库" }),
      h("button", { className: "ds408-btn primary", type: "button", onClick: runSearch, disabled: detailLoading || !query.trim() }, "搜索"),
      h("button", { className: "ds408-btn", type: "button", onClick: () => setView("mistakes") }, `错题本 ${mistakes.length}`)
    ),
    loading ? h("div", { className: "ds408-empty" }, "正在读取课程目录…") : h("div", { className: "ds408-entry-grid" }, entryCards)
  );
  const knowledgeView = knowledge ? h(
    "div",
    null,
    h(
      "div",
      { className: "ds408-toolbar", style: { marginBottom: 10 } },
      h("button", { className: "ds408-btn", type: "button", onClick: closeKnowledge }, "← 返回章节"),
      h("span", { className: "ds408-tag" }, "快捷键 ←/→ 切换 · ↑ 学习中 · ↓ 已掌握 · Esc 返回"),
      h("span", { style: { flex: 1 } }),
      h("button", { className: "ds408-btn", type: "button", disabled: knowledgeIndex <= 0, onClick: () => openKnowledge(orderedKnowledgeIds[knowledgeIndex - 1]) }, "← 上一个"),
      h("span", { className: "ds408-id", style: { fontSize: 12.5 } }, `${knowledgeIndex + 1} / ${orderedKnowledgeIds.length}`),
      h("button", { className: "ds408-btn", type: "button", disabled: knowledgeIndex < 0 || knowledgeIndex >= orderedKnowledgeIds.length - 1, onClick: () => openKnowledge(orderedKnowledgeIds[knowledgeIndex + 1]) }, "下一个 →")
    ),
    h(
      "div",
      { className: "ds408-tags", style: { marginBottom: 10 } },
      h(Chip, null, TAG_TEXT[knowledge.tags?.[0]] || knowledge.tags?.[0] || "教学内容"),
      h(Chip, null, DIFFICULTY_TEXT[knowledge.difficulty] || knowledge.difficulty),
      h(Chip, null, knowledge.id),
      h(Chip, null, STATUS_TEXT2[knowledge.reviewStatus] || "未标注")
    ),
    h("h2", { className: "ds408-heading" }, knowledge.title),
    h("div", { className: "ds408-block", style: { borderLeft: "3px solid var(--dsw-alias-brand-primary,#5b8cff)" } }, h("div", { className: "ds408-label" }, "核心定义"), h("div", { className: "ds408-prose" }, knowledge.definition || "尚未录入")),
    h("div", { className: "ds408-block" }, h("div", { className: "ds408-label" }, "详细解释"), h("div", { className: "ds408-prose" }, knowledge.explanation || "尚未录入")),
    knowledge.derivation?.length ? h("div", { className: "ds408-block" }, h("div", { className: "ds408-label" }, "推导过程"), knowledge.derivation.map((x, i) => h("div", { className: "ds408-prose", key: i }, typeof x === "string" ? x : x.text || JSON.stringify(x)))) : null,
    knowledge.formulas?.length ? h("div", { className: "ds408-block" }, h("div", { className: "ds408-label" }, "公式"), knowledge.formulas.map((x, i) => h("div", { className: "ds408-prose", key: i }, typeof x === "string" ? x : x.expression || x.name || JSON.stringify(x)))) : null,
    knowledge.pitfalls?.length ? h("div", { className: "ds408-block" }, h("div", { className: "ds408-label" }, "易错点"), knowledge.pitfalls.map((x, i) => h("div", { className: "ds408-prose", key: i }, typeof x === "string" ? x : x.point || JSON.stringify(x)))) : null,
    h("div", { className: "ds408-block" }, h("div", { className: "ds408-label" }, "我的学习状态（快捷键 ↑ 学习中 · ↓ 已掌握）"), h("div", { className: "ds408-toolbar" }, h("button", { className: "ds408-btn" + (progress?.knowledge?.[knowledge.id]?.status === "learning" ? " primary" : ""), type: "button", onClick: () => updateKnowledgeStatus("learning") }, "学习中"), h("button", { className: "ds408-btn" + (progress?.knowledge?.[knowledge.id]?.status === "mastered" ? " primary" : ""), type: "button", onClick: () => updateKnowledgeStatus("mastered") }, "已掌握"), h("button", { className: "ds408-btn", type: "button", onClick: () => updateKnowledgeStatus("not_started") }, "重置状态")))
  ) : null;
  const chapterOverview = chapter ? h(
    "div",
    null,
    h("div", { className: "ds408-label" }, `${chapter.course?.title || selectedCourse?.name || ""} · ${chapter.chapter?.id || chapterId}`),
    h("h2", { className: "ds408-heading" }, chapter.chapter?.title || chapterId),
    h("p", { className: "ds408-prose" }, chapter.chapter?.summary || ""),
    (chapter.chapter?.examPoints || []).length ? h("div", { className: "ds408-tags", style: { marginTop: 8 } }, (chapter.chapter?.examPoints || []).map((x, i) => h(Chip, { key: i }, `考点 · ${x}`))) : null,
    (chapter.sections || []).map((section) => h(
      "section",
      { className: "ds408-section", key: section.id },
      h("h4", null, section.title),
      section.summary ? h("div", { className: "ds408-prose" }, section.summary) : null,
      h(
        "div",
        { className: "ds408-kp-grid" },
        (section.knowledgeIds || []).map((id) => {
          const item = knowledgeItems.find((k) => k.id === id);
          return h(
            "button",
            { className: "ds408-kp", type: "button", key: id, onClick: () => openKnowledge(id) },
            h("span", { className: "ds408-id" }, id),
            h("span", { className: "ds408-kp-title" }, item?.title || id),
            h("span", { className: "ds408-tag" }, item ? DIFFICULTY_TEXT[item.difficulty] || item.difficulty : "待补充")
          );
        })
      )
    ))
  ) : h("div", { className: "ds408-empty" }, "从上方筛选器选择章节开始学习。");
  const courseView = h(
    "div",
    null,
    h(
      "div",
      { className: "ds408-topbar" },
      h("button", { className: "ds408-btn", type: "button", onClick: backToHome }, "← 课程"),
      h("span", { className: "ds408-topbar-title" }, selectedCourse?.name || ""),
      h(
        "label",
        { className: "ds408-field" },
        h("span", { className: "ds408-field-label" }, "章节"),
        h(
          "select",
          { style: { height: "auto", minHeight: "40px", padding: "8px 12px", lineHeight: 1.5, boxSizing: "border-box" }, className: "ds408-select", value: chapterId, onChange: (e) => {
            if (e.target.value) openChapter(e.target.value);
          }, "aria-label": "选择章节" },
          h("option", { value: "" }, "选择章节"),
          chapters.map((item) => h("option", { key: item.id, value: item.id }, `${item.content_available ? "✓" : "·"} ${item.id} ${item.title}`))
        )
      ),
      h(
        "label",
        { className: "ds408-field" },
        h("span", { className: "ds408-field-label" }, "知识点"),
        h(
          "select",
          { style: { height: "auto", minHeight: "40px", padding: "8px 12px", lineHeight: 1.5, boxSizing: "border-box" }, className: "ds408-select", value: knowledge?.id || "", onChange: (e) => {
            e.target.value ? openKnowledge(e.target.value) : closeKnowledge();
          }, "aria-label": "选择知识点", disabled: !chapter },
          h("option", { value: "" }, "选择知识点"),
          knowledgeItems.map((item) => h("option", { key: item.id, value: item.id }, `${item.id} ${item.title}`))
        )
      ),
      h("span", { style: { flex: 1 } }),
      h("button", { className: "ds408-btn" + (questionType === "example" ? " primary" : ""), type: "button", onClick: () => loadQuestions("example"), disabled: !chapterId }, "例题"),
      h("button", { className: "ds408-btn" + (questionType === "exercise" ? " primary" : ""), type: "button", onClick: () => loadQuestions("exercise"), disabled: !chapterId }, "练习")
    ),
    h(
      "main",
      { className: "ds408-reader" },
      detailLoading ? h("div", { className: "ds408-empty" }, "正在读取内容…") : view === "course" && knowledge ? knowledgeView : chapter ? chapterOverview : h("div", { className: "ds408-empty" }, chapterId ? "本章目前只有目录规划，正文尚未录入，请从筛选器切换其他章节。" : "从上方筛选器选择章节开始学习。")
    )
  );
  const searchView = h(
    "section",
    { className: "ds408-reader" },
    h(
      "div",
      { className: "ds408-toolbar", style: { marginBottom: 12 } },
      h("button", { className: "ds408-btn", type: "button", onClick: backToHome }, "← 返回课程"),
      h("div", { style: { fontSize: 16, fontWeight: 800 } }, `搜索结果（${searchResults?.length || 0}）`)
    ),
    searchResults?.length ? h("div", { className: "ds408-kp-grid" }, searchResults.map((item) => h("button", {
      key: `${item.type}:${item.id}`,
      className: "ds408-kp",
      type: "button",
      onClick: () => item.type === "knowledge" ? openKnowledge(item.id) : item.type === "example" || item.type === "exercise" ? openQuestion(item.id) : item.chapter_id ? item.course_id === courseId ? openChapter(item.chapter_id) : chooseCourse(item.course_id) : null
    }, h(Chip, null, item.type), h("span", { className: "ds408-kp-title" }, item.title), h("span", { className: "ds408-id" }, item.id)))) : h("div", { className: "ds408-empty" }, "没有匹配结果。")
  );
  const questionView = h(
    "section",
    { className: "ds408-reader" },
    h(
      "div",
      { className: "ds408-toolbar", style: { marginBottom: 12 } },
      h("button", { className: "ds408-btn", type: "button", onClick: backToCourse }, "← 返回课程"),
      h("button", { className: "ds408-btn" + (questionType === "example" ? " primary" : ""), type: "button", onClick: () => loadQuestions("example") }, "例题"),
      h("button", { className: "ds408-btn" + (questionType === "exercise" ? " primary" : ""), type: "button", onClick: () => loadQuestions("exercise") }, "练习")
    ),
    question ? h(
      "div",
      { className: "ds408-question" },
      h("div", { className: "ds408-label" }, `${question.id} · ${DIFFICULTY_TEXT[question.difficulty] || question.difficulty} · ${STATUS_TEXT2[question.reviewStatus] || "待审核"}`),
      h("div", { className: "ds408-prose", style: { fontWeight: 650, color: "inherit" } }, question.stem),
      (question.options || []).length ? (question.options || []).map((option, i) => h("button", {
        key: i,
        type: "button",
        className: "ds408-option" + (selectedAnswer === option.key ? " selected" : "") + (showAnswer && gradedAttempt ? option.key === question.answer ? " correct" : option.key === selectedAnswer ? " wrong" : "" : ""),
        onClick: () => {
          setSelectedAnswer(option.key);
          setShowAnswer(false);
        }
      }, `${option.key}. ${option.text}`)) : h(
        "div",
        { className: "ds408-block" },
        h("textarea", { className: "ds408-input", style: { width: "100%", minHeight: 90, padding: 10, resize: "vertical" }, value: selectedAnswer, placeholder: "输入你的解答或关键步骤…", onChange: (e) => {
          setSelectedAnswer(e.target.value);
          setShowAnswer(false);
        } }),
        h(
          "div",
          { className: "ds408-toolbar", style: { marginTop: 8 } },
          h("button", { className: "ds408-btn" + (selfAssessment === "correct" ? " primary" : ""), type: "button", onClick: () => setSelfAssessment("correct") }, "自评正确"),
          h("button", { className: "ds408-btn" + (selfAssessment === "wrong" ? " primary" : ""), type: "button", onClick: () => setSelfAssessment("wrong") }, "自评错误")
        )
      ),
      h("button", { className: "ds408-btn primary", type: "button", style: { marginTop: 10 }, onClick: submitAttempt, disabled: !selectedAnswer.trim() || !(question.options || []).length && !selfAssessment }, "提交并查看解析"),
      showAnswer ? h(
        "div",
        { className: "ds408-answer" + (gradedAttempt?.is_correct ? "" : " bad") },
        h("div", { className: "ds408-label" }, gradedAttempt?.is_correct ? "回答正确 · 已保存记录" : `回答错误 · 参考答案：${question.answer}`),
        (question.explanation || []).map((step, i) => h("div", { className: "ds408-prose", key: i, style: { marginTop: 7 } }, typeof step === "string" ? `${i + 1}. ${step}` : `${i + 1}. ${step.step || ""} ${step.reason || ""}`)),
        h("div", { className: "ds408-prose", style: { marginTop: 8 } }, `本次作答已保存；累计作答 ${progress?.summary?.attempts ?? "—"} 次，未解决错题 ${progress?.summary?.unresolved_mistakes ?? "—"} 道。`)
      ) : null
    ) : questions.length ? h("div", { className: "ds408-kp-grid" }, questions.map((item) => h(
      "button",
      { key: item.id, type: "button", className: "ds408-kp", onClick: () => openQuestion(item.id) },
      h("span", { className: "ds408-id" }, item.id),
      h("span", { className: "ds408-kp-title" }, item.stem),
      h("span", { className: "ds408-tag" }, DIFFICULTY_TEXT[item.difficulty] || item.difficulty)
    ))) : h("div", { className: "ds408-empty" }, detailLoading ? "正在读取题目…" : "点击上方「例题」或「练习」加载本章题目。")
  );
  const mistakesView = h(
    "section",
    { className: "ds408-reader" },
    h(
      "div",
      { className: "ds408-toolbar", style: { marginBottom: 12 } },
      h("button", { className: "ds408-btn", type: "button", onClick: backToCourse }, "← 返回课程"),
      h("div", { style: { fontSize: 16, fontWeight: 800 } }, `错题本（${mistakes.length}）`)
    ),
    mistakes.length ? mistakes.map((item) => h(
      "div",
      { className: "ds408-toolbar", key: item.question_id, style: { padding: "10px 0", borderBottom: "1px solid var(--dsw-alias-border-l2)" } },
      h("div", { style: { flex: 1, minWidth: 0 } }, h("div", { className: "ds408-id" }, `${item.question_id} · 错误 ${item.wrong_count} 次`), h("div", { className: "ds408-prose" }, `最近答案：${item.selected_answer}；参考答案：${item.correct_answer}`)),
      h("button", { className: "ds408-btn", type: "button", onClick: () => openQuestion(item.question_id) }, "重新练习"),
      h("button", { className: "ds408-btn", type: "button", onClick: () => resolveWrong(item.question_id) }, "标记已解决")
    )) : h("div", { className: "ds408-empty" }, "目前没有未解决错题。")
  );
  return h(
    "div",
    { className: "ds408" },
    error ? h("div", { className: "ds408-error", role: "alert" }, error) : null,
    loading ? h("div", { className: "ds408-empty" }, "正在读取课程目录…") : view === "home" ? homeView : view === "search" ? searchView : view === "questions" ? questionView : view === "mistakes" ? mistakesView : courseView
  );
}

// client/settings.js
function StudySettings() {
  useStyleOnce();
  const [cfg, setCfg] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await jsonFetch(`${API}/settings`);
        if (!alive) return;
        setCfg(data.config);
        setSubjects(data.subjects || []);
      } catch (e) {
        if (alive) setErr(`读取配置失败：${e.message}`);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);
  const patch = (value) => setCfg((prev) => ({ ...prev, ...value }));
  const save = async () => {
    if (!cfg) return;
    setBusy("save");
    setErr("");
    setMsg("");
    try {
      const data = await jsonFetch(`${API}/settings`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ config: cfg })
      });
      setCfg(data.config);
      setSubjects(data.subjects || []);
      setMsg("设置已保存");
    } catch (e) {
      setErr(`保存失败：${e.message}`);
    } finally {
      setBusy("");
    }
  };
  const reset = async () => {
    if (busy) return;
    let ok = true;
    try {
      if (typeof window !== "undefined" && typeof window.confirm === "function") {
        ok = window.confirm("恢复默认设置？默认科目、每日目标、笔记目录和模型都会重置。");
      }
    } catch {
      ok = true;
    }
    if (!ok) return;
    setBusy("reset");
    setErr("");
    setMsg("");
    try {
      const data = await jsonFetch(`${API}/settings`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reset: true })
      });
      setCfg(data.config);
      setSubjects(data.subjects || []);
      setMsg("已恢复默认设置");
    } catch (e) {
      setErr(`恢复默认失败：${e.message}`);
    } finally {
      setBusy("");
    }
  };
  return h(
    "div",
    { className: "ds" },
    h(
      "div",
      { className: "ds-hero" },
      h("div", { className: "ds-hero-head" }, h("h2", { className: "ds-title" }, "学习")),
      h(
        "p",
        { className: "ds-intro" },
        "智能学习系统的基础设置。学习内容在侧边栏「智能学习」里按「科目 → 模块 → 学习内容」浏览。"
      )
    ),
    !cfg ? h("div", { className: "ds-card" }, err ? h("div", { className: "ds-err" }, err) : h("div", { className: "ds-empty" }, "读取中…")) : h(
      "div",
      null,
      h("div", { className: "ds-group" }, "默认科目与节奏"),
      h(
        "div",
        { className: "ds-card" },
        h(
          "div",
          { className: "ds-row" },
          h("span", { className: "ds-label" }, "默认科目"),
          h("select", {
            className: "ds-select",
            value: cfg.defaultSubject || "",
            onChange: (e) => patch({ defaultSubject: e.target.value })
          }, subjects.map((s) => h("option", { key: s.id, value: s.id }, s.name))),
          h("span", { className: "ds-label" }, "每日目标（分钟）"),
          h("input", {
            className: "ds-input",
            type: "number",
            min: 5,
            max: 480,
            step: 5,
            style: { width: "120px", minWidth: "90px" },
            value: cfg.dailyGoalMin ?? 30,
            onChange: (e) => patch({ dailyGoalMin: e.target.value })
          })
        ),
        h(
          "div",
          { className: "ds-hint" },
          "每日目标用于首页「今日学习」的完成度与连续天数，不限制使用；科目列表来自 lib/subjects.js 的注册表。"
        )
      ),
      h("div", { className: "ds-group" }, "数据与模型"),
      h(
        "div",
        { className: "ds-card" },
        h(
          "div",
          { className: "ds-row" },
          h("span", { className: "ds-label" }, "笔记根目录"),
          h("input", {
            className: "ds-input ds-wide",
            placeholder: "留空 = ~/.dsh/study/notebooks",
            value: cfg.notebookDir || "",
            onChange: (e) => patch({ notebookDir: e.target.value })
          })
        ),
        h(
          "div",
          { className: "ds-hint" },
          "目录下按「科目 / 模块 / 日期-标题.md」存放笔记；改动后新笔记写入新目录。"
        ),
        h(
          "div",
          { className: "ds-row" },
          h("span", { className: "ds-label" }, "模型 provider"),
          h("input", {
            className: "ds-input",
            value: cfg.model?.provider || "",
            onChange: (e) => patch({ model: { ...cfg.model || {}, provider: e.target.value } })
          }),
          h("span", { className: "ds-label" }, "模型"),
          h("input", {
            className: "ds-input",
            value: cfg.model?.model || "",
            onChange: (e) => patch({ model: { ...cfg.model || {}, model: e.target.value } })
          })
        ),
        h(
          "div",
          { className: "ds-hint" },
          "模型路由预留给后续「AI 生成学习计划 / 批改」功能，当前框架不主动调用。"
        )
      ),
      h(
        "div",
        { className: "ds-row", style: { marginTop: "12px" } },
        h(
          "button",
          { className: "ds-btn", onClick: save, disabled: !!busy },
          busy === "save" ? "保存中…" : "保存设置"
        ),
        h(
          "button",
          { className: "ds-btn ds-btn2", onClick: reset, disabled: !!busy },
          busy === "reset" ? "恢复中…" : "恢复默认"
        ),
        h("span", { className: "ds-spacer" }),
        h(
          "span",
          { className: "ds-hint" },
          "数据目录：",
          h("code", null, "~/.dsh/study/")
        )
      )
    ),
    msg ? h("div", { className: "ds-msg" }, msg) : null,
    err ? h("div", { className: "ds-err" }, err) : null
  );
}

// client/writing.js
var countDraftWords = (text) => {
  const matches = String(text ?? "").match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g);
  return matches ? matches.length : 0;
};
var draftTime = (iso) => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("zh-CN", { hour12: false });
};
function WritingPanel() {
  useStyleOnce();
  const [catalog, setCatalog] = useState(null);
  const [stats, setStats] = useState(null);
  const [topics, setTopics] = useState([]);
  const [total, setTotal] = useState(0);
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  const [type, setType] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useLastId("writing");
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingTopic, setLoadingTopic] = useState(false);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [draft, setDraft] = useState("");
  const [showSample, setShowSample] = useState(false);
  const [scoreInput, setScoreInput] = useState("");
  useEffect(() => {
    if (!msg) return void 0;
    const timer = setTimeout(() => setMsg(""), 2400);
    return () => clearTimeout(timer);
  }, [msg]);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await jsonFetch(`${API}/writing/stats`);
        if (!alive) return;
        setCatalog(data.catalog);
        setStats(data.stats);
      } catch (e) {
        if (alive) setErr(`读取写作数据库失败：${e.message}`);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setErr("");
    (async () => {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (level) params.set("level", level);
      if (type) params.set("type", type);
      if (difficulty) params.set("difficulty", difficulty);
      if (status) params.set("status", status);
      params.set("pageSize", "200");
      try {
        const data = await jsonFetch(`${API}/writing/topics?${params.toString()}`);
        if (!alive) return;
        const list = data.topics || [];
        setCatalog(data.catalog);
        setTopics(list);
        setTotal(data.total || 0);
        setSelectedId((prev) => list.some((item) => item.id === prev) ? prev : list[0]?.id || "");
        setLoading(false);
      } catch (e) {
        if (alive) {
          setErr(`读取写作题目失败：${e.message}`);
          setLoading(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [query, level, type, difficulty, status, reloadKey]);
  useEffect(() => {
    setShowSample(false);
    setScoreInput("");
    setErr("");
    if (!selectedId) {
      setTopic(null);
      setDraft("");
      setLoadingTopic(false);
      return void 0;
    }
    let alive = true;
    setLoadingTopic(true);
    setTopic(null);
    (async () => {
      try {
        const data = await jsonFetch(`${API}/writing/topic?id=${encodeURIComponent(selectedId)}`);
        if (!alive) return;
        setTopic(data.topic);
        setDraft(data.topic?.draft?.text || "");
        setLoadingTopic(false);
      } catch (e) {
        if (alive) {
          setErr(`读取写作题目失败：${e.message}`);
          setLoadingTopic(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [selectedId]);
  const applySearch = (event) => {
    if (event) event.preventDefault();
    setQuery(queryInput.trim());
  };
  const saveDraftText = async (text, quiet = false) => {
    if (!topic) return null;
    setBusy("draft");
    setErr("");
    try {
      const data = await jsonFetch(`${API}/writing/draft`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: topic.id, text })
      });
      setTopic((current) => current && current.id === topic.id ? { ...current, draft: data.draft } : current);
      setDraft(data.draft.text);
      if (!quiet) {
        setMsg(data.draft.text ? `草稿已保存（${data.draft.wordCount} 词）` : "草稿已清空");
      }
      return data.draft;
    } catch (e) {
      setErr(`保存草稿失败：${e.message}`);
      return null;
    } finally {
      setBusy("");
    }
  };
  const patchTopic = async (id, patch, quiet = false) => {
    if (topic && topic.id === id && draft !== (topic.draft?.text || "")) {
      await saveDraftText(draft, true);
    }
    setBusy(id);
    setErr("");
    try {
      const data = await jsonFetch(`${API}/writing/progress`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, ...patch })
      });
      setStats(data.stats);
      setTopics((list) => list.map((item) => item.id === id ? { ...item, status: data.progress.status, star: data.progress.star, lastScore: data.progress.lastScore } : item));
      setTopic((current) => current && current.id === id ? { ...current, progress: data.progress } : current);
      setReloadKey((value) => value + 1);
      if (!quiet) {
        setMsg(patch.star !== void 0 ? patch.star ? "已收藏" : "已取消收藏" : patch.score !== void 0 ? "自评分已保存" : "学习状态已更新");
      }
      return data;
    } catch (e) {
      setErr(`更新写作状态失败：${e.message}`);
      return null;
    } finally {
      setBusy("");
    }
  };
  const selectTopic = async (id) => {
    if (id === selectedId) return;
    if (topic && draft !== (topic.draft?.text || "")) {
      const saved = await saveDraftText(draft, true);
      if (!saved) return;
    }
    setSelectedId(id);
  };
  const submitScore = async () => {
    if (!topic) return;
    const score = Number(scoreInput);
    if (String(scoreInput).trim() === "" || !Number.isFinite(score) || score < 0 || score > 100) {
      setMsg("请输入 0–100 的自评分");
      return;
    }
    if (draft !== (topic.draft?.text || "")) await saveDraftText(draft, true);
    const data = await patchTopic(topic.id, {
      score: Math.round(score),
      words: countDraftWords(draft),
      historyRecord: { score: Math.round(score) }
    }, true);
    if (data) setMsg(`已记录自评分 ${Math.round(score)} 分`);
  };
  useListShortcuts({ items: topics, selectedId, onSelect: selectTopic, disabled: Boolean(busy) });
  const levelColor = (id) => READING_LEVEL_COLORS[id] || "var(--ds-brand)";
  const selectedStatus = topic?.progress?.status || "new";
  const selectedStar = topic?.progress?.star === true;
  const words = countDraftWords(draft);
  const accentStyle2 = { "--read-accent": levelColor(topic?.level) };
  const section = (label, extra, ...children) => h(
    "div",
    { className: "ds-read-section" },
    h("div", { className: "ds-read-label" }, label, extra || null),
    ...children
  );
  return h(
    "div",
    { className: "ds-col" },
    stats ? h(
      "div",
      { className: "ds-stats" },
      h("span", { className: "ds-stat" }, "题目 ", h("b", null, stats.total)),
      h("span", { className: "ds-stat" }, "未学 ", h("b", null, stats.new)),
      h("span", { className: "ds-stat" }, "学习中 ", h("b", null, stats.learning)),
      h("span", { className: "ds-stat" }, "已掌握 ", h("b", null, stats.mastered)),
      h("span", { className: "ds-stat" }, "收藏 ", h("b", null, stats.starred)),
      h("span", { className: "ds-stat" }, "练习 ", h("b", null, stats.attempts)),
      h("span", { className: "ds-stat" }, "平均分 ", h("b", null, stats.avgScore || 0))
    ) : null,
    msg ? h("div", { className: "ds-msg" }, msg) : null,
    err ? h("div", { className: "ds-err", role: "alert" }, err) : null,
    h(
      "div",
      { className: "ds-read" },
      h(
        "div",
        { className: "ds-card ds-read-list" },
        h(
          "div",
          { className: "ds-row" },
          h("div", { className: "ds-card-title" }, "写作题目"),
          h("span", { className: "ds-badge" }, `${total} 题`),
          h("span", { className: "ds-spacer" }),
          loading ? h("span", { className: "ds-hint" }, "读取中…") : null,
          h("span", { className: "ds-hint" }, "原创模拟")
        ),
        h(
          "form",
          { className: "ds-row", onSubmit: applySearch },
          h(
            "div",
            { className: "ds-search" },
            h(
              "svg",
              {
                className: "ds-search-icon",
                width: 15,
                height: 15,
                viewBox: "0 0 24 24",
                fill: "none",
                "aria-hidden": "true"
              },
              h("circle", { cx: 11, cy: 11, r: 7, stroke: "currentColor", strokeWidth: 2 }),
              h("path", { d: "M16.5 16.5 21 21", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" })
            ),
            h("input", {
              className: "ds-input",
              type: "search",
              placeholder: "搜索标题、要求、提纲或关键词",
              value: queryInput,
              onChange: (e) => setQueryInput(e.target.value),
              "aria-label": "搜索写作题目"
            })
          ),
          h("button", { className: "ds-btn", type: "submit" }, "搜索"),
          query ? h("button", {
            className: "ds-btn ds-btn2",
            type: "button",
            onClick: () => {
              setQuery("");
              setQueryInput("");
            }
          }, "清除") : null
        ),
        h(
          "div",
          { className: "ds-read-filters" },
          h(
            "div",
            { className: "ds-read-filter" },
            h("span", { className: "ds-read-filter-label" }, "英语等级"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              h("button", {
                type: "button",
                className: "ds-chip" + (!level ? " is-on" : ""),
                onClick: () => setLevel("")
              }, "全部"),
              (catalog?.levels || []).map((item) => h("button", {
                key: item.id,
                type: "button",
                className: "ds-chip" + (level === item.id ? " is-on" : ""),
                title: item.description || "",
                onClick: () => setLevel(item.id)
              }, `${item.name} ${item.count}`))
            )
          ),
          h(
            "div",
            { className: "ds-read-filter" },
            h("span", { className: "ds-read-filter-label" }, "难度"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              h("button", {
                type: "button",
                className: "ds-chip" + (!difficulty ? " is-on" : ""),
                onClick: () => setDifficulty("")
              }, "全部"),
              ["简单", "中等", "困难"].map((item) => h("button", {
                key: item,
                type: "button",
                className: "ds-chip" + (difficulty === item ? " is-on" : ""),
                onClick: () => setDifficulty(item)
              }, item))
            )
          ),
          h(
            "div",
            { className: "ds-read-filter" },
            h("span", { className: "ds-read-filter-label" }, "题型"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              h("button", {
                type: "button",
                className: "ds-chip" + (!type ? " is-on" : ""),
                onClick: () => setType("")
              }, "全部"),
              (catalog?.types || []).map((item) => h("button", {
                key: item.id,
                type: "button",
                className: "ds-chip" + (type === item.id ? " is-on" : ""),
                title: item.description || "",
                onClick: () => setType(item.id)
              }, `${item.name} ${item.count}`))
            )
          ),
          h(
            "div",
            { className: "ds-read-filter" },
            h("span", { className: "ds-read-filter-label" }, "学习状态"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              STATUS_FILTERS.map((item) => h("button", {
                key: item.id || "all",
                type: "button",
                className: "ds-chip" + (status === item.id ? " is-on" : ""),
                onClick: () => setStatus(item.id)
              }, item.label))
            )
          )
        ),
        loading && !topics.length ? h(
          "div",
          { className: "ds-skeleton", "aria-label": "正在读取写作数据库" },
          [0, 1, 2, 3, 4, 5].map((item) => h("div", { key: item, className: "ds-sk" + (item % 3 === 1 ? " is-sm" : "") }))
        ) : topics.length ? h(
          "div",
          { className: "ds-read-scroll" },
          topics.map((item) => h(
            "div",
            { key: item.id, className: "ds-word-row ds-read-row" },
            h(
              "button",
              {
                type: "button",
                className: "ds-read-item" + (selectedId === item.id ? " is-active" : ""),
                style: { "--item-accent": levelColor(item.level) },
                onClick: () => selectTopic(item.id),
                title: item.title
              },
              h(
                "div",
                { className: "ds-read-item-top" },
                h("span", { className: "ds-read-item-title" }, item.title),
                Number.isFinite(item.lastScore) ? h("span", { className: "ds-badge" }, `${item.lastScore} 分`) : null
              ),
              h(
                "div",
                { className: "ds-read-item-sub" },
                h("span", { className: "ds-read-lv is-" + item.level }, item.levelName),
                h("span", { className: "ds-read-pill is-diff-" + item.difficulty }, item.difficulty),
                h("span", { className: "ds-read-pill is-type" }, item.typeName),
                h("span", null, `${item.minutes} 分钟 · ${item.wordLimit || "120+ 词"}`),
                item.star ? h("span", { className: "ds-read-date" }, "★") : null
              )
            ),
            h("button", {
              type: "button",
              className: "ds-star-btn" + (item.star ? " is-on" : ""),
              title: item.star ? "取消收藏" : "收藏",
              "aria-label": item.star ? "取消收藏" : "收藏",
              disabled: Boolean(busy),
              onClick: () => patchTopic(item.id, { star: !item.star }, true)
            }, item.star ? "★" : "☆")
          ))
        ) : h("div", { className: "ds-empty" }, "没有匹配的写作题目")
      ),
      h(
        "div",
        { className: "ds-card ds-read-detail", style: accentStyle2 },
        topic ? h(
          "div",
          { className: "ds-col" },
          h(
            "div",
            { className: "ds-read-head" },
            h("div", { className: "ds-read-kicker" }, `WRITING · ${topic.levelName}`),
            h(
              "div",
              { className: "ds-row" },
              h("h3", { className: "ds-read-title" }, topic.title),
              h("span", { className: "ds-spacer" }),
              h("button", {
                type: "button",
                className: "ds-action" + (selectedStar ? " is-on" : ""),
                disabled: Boolean(busy),
                onClick: () => patchTopic(topic.id, { star: !selectedStar })
              }, selectedStar ? "★ 已收藏" : "☆ 收藏")
            ),
            h(
              "div",
              { className: "ds-read-meta" },
              h("span", { className: "ds-read-lv is-" + topic.level }, topic.levelName),
              h("span", { className: "ds-read-pill is-diff-" + topic.difficulty }, topic.difficulty),
              h("span", { className: "ds-read-pill is-type" }, topic.typeName),
              topic.zhTitle ? h("span", { className: "ds-read-topic" }, topic.zhTitle) : null
            ),
            h(
              "div",
              { className: "ds-read-tools" },
              h(
                "span",
                { className: "ds-hint" },
                `建议 ${topic.minutes} 分钟 · ${topic.wordLimit || "词数不限"} · 参考范文 ${topic.sampleWords} 词`
              )
            )
          ),
          section(
            "WRITING TASK",
            null,
            h("div", { className: "ds-paper-prompt" }, topic.prompt),
            topic.situation ? h("div", { className: "ds-hint" }, topic.situation) : null
          ),
          topic.outline.length ? section(
            "OUTLINE",
            h("b", null, `${topic.outline.length} 点`),
            h(
              "div",
              { className: "ds-write-outline" },
              topic.outline.map((line, index) => h("div", { key: index }, line))
            )
          ) : null,
          section(
            "YOUR DRAFT",
            h("b", null, `${words} 词`),
            h("span", { className: "ds-spacer" }),
            topic.draft?.updatedAt ? h("span", { className: "ds-hint" }, `上次保存 ${draftTime(topic.draft.updatedAt)}`) : null,
            h(
              "div",
              { className: "ds-write-editor" },
              h("textarea", {
                className: "ds-write-textarea",
                value: draft,
                spellCheck: false,
                placeholder: "在这里写作文：先列提纲，再逐段展开，最后留两分钟检查语法与搭配。",
                onChange: (e) => setDraft(e.target.value),
                "aria-label": "作文草稿"
              }),
              h(
                "div",
                { className: "ds-write-bar" },
                h(
                  "span",
                  { className: "ds-write-count" + (words > 300 ? " is-over" : "") },
                  `${words} 词${topic.wordLimit ? ` · 目标 ${topic.wordLimit}` : ""}`
                ),
                h("span", { className: "ds-spacer" }),
                h("button", {
                  type: "button",
                  className: "ds-btn3",
                  disabled: busy === "draft",
                  onClick: () => saveDraftText(draft)
                }, busy === "draft" ? "保存中…" : "保存草稿"),
                draft ? h("button", {
                  type: "button",
                  className: "ds-btn3",
                  disabled: busy === "draft",
                  onClick: () => saveDraftText("")
                }, "清空") : null
              )
            )
          ),
          topic.structure.length ? section(
            "STRUCTURE",
            null,
            h(
              "div",
              { className: "ds-write-grid" },
              topic.structure.map((entry, index) => h(
                "div",
                { key: index, className: "ds-write-card" },
                h("b", null, entry.name),
                h("code", null, entry.pattern),
                entry.note ? h("span", null, entry.note) : null
              ))
            )
          ) : null,
          section(
            "SAMPLE",
            h("b", null, `${topic.sampleWords} 词`),
            h("span", { className: "ds-spacer" }),
            h("button", {
              type: "button",
              className: "ds-btn3",
              onClick: () => setShowSample((value) => !value)
            }, showSample ? "收起参考范文" : "显示参考范文"),
            h(
              "div",
              { className: "ds-write-samples" },
              showSample ? h("div", { className: "ds-write-sample-text" }, topic.sample) : h("div", { className: "ds-hint" }, "建议先独立完成，再对照范文检查结构与表达。")
            )
          ),
          topic.sentences.length ? section(
            "USEFUL SENTENCES",
            null,
            h(
              "div",
              { className: "ds-write-grid" },
              topic.sentences.map((entry, index) => h(
                "div",
                { key: index, className: "ds-write-row" },
                h("b", null, entry.en),
                h("span", null, entry.zh)
              ))
            )
          ) : null,
          topic.expressions.length ? section(
            "EXPRESSIONS",
            null,
            h(
              "div",
              { className: "ds-read-vocab" },
              topic.expressions.map((entry, index) => h(
                "span",
                { key: index, className: "ds-read-vocab-chip" },
                h("b", null, entry.en),
                h("span", null, entry.zh)
              ))
            )
          ) : null,
          topic.pitfalls.length ? section(
            "PITFALLS",
            null,
            h(
              "div",
              { className: "ds-read-tips" },
              topic.pitfalls.map((tip, index) => h("div", { key: index, className: "ds-read-tip" }, tip))
            )
          ) : null,
          topic.checklist.length ? section(
            "CHECKLIST",
            null,
            h(
              "div",
              { className: "ds-trans-check" },
              topic.checklist.map((item, index) => h("div", { key: index }, item))
            )
          ) : null,
          section(
            "SELF ASSESSMENT",
            h("b", null, topic.progress.attempts ? `已评 ${topic.progress.attempts} 次` : ""),
            h("span", { className: "ds-spacer" }),
            Number.isFinite(topic.progress.lastScore) ? h("span", { className: "ds-hint" }, `最近 ${topic.progress.lastScore} 分`) : null,
            h(
              "div",
              { className: "ds-write-score" },
              h("input", {
                type: "number",
                min: 0,
                max: 100,
                value: scoreInput,
                placeholder: "0–100",
                onChange: (e) => setScoreInput(e.target.value),
                "aria-label": "写作自评分"
              }),
              h("button", {
                type: "button",
                className: "ds-btn",
                disabled: Boolean(busy),
                onClick: submitScore
              }, "记录自评分"),
              h("span", { className: "ds-spacer" }),
              [60, 70, 80, 90].map((value) => h("button", {
                key: value,
                type: "button",
                className: "ds-chip" + (String(value) === String(scoreInput) ? " is-on" : ""),
                onClick: () => setScoreInput(String(value))
              }, String(value)))
            )
          ),
          h(
            "div",
            { className: "ds-actions" },
            h("span", { className: "ds-hint", style: { alignSelf: "center" } }, "学习状态"),
            STATUS_ACTIONS.map((item) => h("button", {
              key: item.id,
              type: "button",
              className: "ds-action" + (selectedStatus === item.id ? " is-on" : ""),
              disabled: Boolean(busy),
              onClick: () => patchTopic(topic.id, { status: item.id })
            }, item.label))
          ),
          h(
            "div",
            { className: "ds-meta" },
            `${topic.levelName} · ${topic.difficulty} · ${topic.typeName}${topic.progress.attempts ? ` · 已评 ${topic.progress.attempts} 次` : ""}${Number.isFinite(topic.progress.lastScore) ? ` · 最近 ${topic.progress.lastScore} 分` : ""}`,
            h(ScoreTrend, { history: topic.progress.history })
          )
        ) : h(
          "div",
          { className: "ds-insert" },
          h("div", { className: "ds-insert-mark" }, "写"),
          h(
            "div",
            { className: "ds-insert-title" },
            loadingTopic ? "正在读写作题目…" : "选一道题开始写"
          ),
          h(
            "div",
            { className: "ds-insert-text" },
            "先按提纲列骨架，限时成文，再用自查清单逐项检查；草稿会保存在本机。"
          )
        )
      )
    ),
    h(
      "div",
      { className: "ds-hint" },
      "写作题库覆盖四级、六级与考研，按议论文、建议、书信、通知、图表、图画六类组织，全部为原创模拟题。"
    ),
    h(
      "div",
      { className: "ds-hint" },
      "草稿与自评分只保存在本机；切换题目时未保存的修改会自动写入草稿。"
    )
  );
}

// client/speaking.js
function SpeakingPanel() {
  useStyleOnce();
  const [catalog, setCatalog] = useState(null);
  const [stats, setStats] = useState(null);
  const [topics, setTopics] = useState([]);
  const [total, setTotal] = useState(0);
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  const [type, setType] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useLastId("speaking");
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingTopic, setLoadingTopic] = useState(false);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [note, setNote] = useState("");
  const [showSample, setShowSample] = useState(false);
  const [scoreInput, setScoreInput] = useState("");
  useEffect(() => {
    if (!msg) return void 0;
    const timer = setTimeout(() => setMsg(""), 2400);
    return () => clearTimeout(timer);
  }, [msg]);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await jsonFetch(`${API}/speaking/stats`);
        if (!alive) return;
        setCatalog(data.catalog);
        setStats(data.stats);
      } catch (e) {
        if (alive) setErr(`读取口语数据库失败：${e.message}`);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setErr("");
    (async () => {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (level) params.set("level", level);
      if (type) params.set("type", type);
      if (difficulty) params.set("difficulty", difficulty);
      if (status) params.set("status", status);
      params.set("pageSize", "200");
      try {
        const data = await jsonFetch(`${API}/speaking/topics?${params.toString()}`);
        if (!alive) return;
        const list = data.topics || [];
        setCatalog(data.catalog);
        setTopics(list);
        setTotal(data.total || 0);
        setSelectedId((prev) => list.some((item) => item.id === prev) ? prev : list[0]?.id || "");
        setLoading(false);
      } catch (e) {
        if (alive) {
          setErr(`读取口语话题失败：${e.message}`);
          setLoading(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [query, level, type, difficulty, status, reloadKey]);
  useEffect(() => {
    setShowSample(false);
    setScoreInput("");
    setErr("");
    if (!selectedId) {
      setTopic(null);
      setNote("");
      setLoadingTopic(false);
      return void 0;
    }
    let alive = true;
    setLoadingTopic(true);
    setTopic(null);
    (async () => {
      try {
        const data = await jsonFetch(`${API}/speaking/topic?id=${encodeURIComponent(selectedId)}`);
        if (!alive) return;
        setTopic(data.topic);
        setNote(data.topic?.note?.text || "");
        setLoadingTopic(false);
      } catch (e) {
        if (alive) {
          setErr(`读取口语话题失败：${e.message}`);
          setLoadingTopic(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [selectedId]);
  const applySearch = (event) => {
    if (event) event.preventDefault();
    setQuery(queryInput.trim());
  };
  const saveNoteText = async (text, quiet = false) => {
    if (!topic) return null;
    setBusy("note");
    setErr("");
    try {
      const data = await jsonFetch(`${API}/speaking/note`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: topic.id, text })
      });
      setTopic((current) => current && current.id === topic.id ? { ...current, note: data.note } : current);
      setNote(data.note.text);
      if (!quiet) {
        setMsg(data.note.text ? `复盘笔记已保存（${data.note.wordCount} 词）` : "复盘笔记已清空");
      }
      return data.note;
    } catch (e) {
      setErr(`保存复盘笔记失败：${e.message}`);
      return null;
    } finally {
      setBusy("");
    }
  };
  const patchTopic = async (id, patch, quiet = false) => {
    if (topic && topic.id === id && note !== (topic.note?.text || "")) {
      await saveNoteText(note, true);
    }
    setBusy(id);
    setErr("");
    try {
      const data = await jsonFetch(`${API}/speaking/progress`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, ...patch })
      });
      setStats(data.stats);
      setTopics((list) => list.map((item) => item.id === id ? { ...item, status: data.progress.status, star: data.progress.star, lastScore: data.progress.lastScore } : item));
      setTopic((current) => current && current.id === id ? { ...current, progress: data.progress } : current);
      setReloadKey((value) => value + 1);
      if (!quiet) {
        setMsg(patch.star !== void 0 ? patch.star ? "已收藏" : "已取消收藏" : patch.score !== void 0 ? "自评分已保存" : "学习状态已更新");
      }
      return data;
    } catch (e) {
      setErr(`更新口语状态失败：${e.message}`);
      return null;
    } finally {
      setBusy("");
    }
  };
  const selectTopic = async (id) => {
    if (id === selectedId) return;
    if (topic && note !== (topic.note?.text || "")) {
      const saved = await saveNoteText(note, true);
      if (!saved) return;
    }
    setSelectedId(id);
  };
  const submitScore = async () => {
    if (!topic) return;
    const score = Number(scoreInput);
    if (String(scoreInput).trim() === "" || !Number.isFinite(score) || score < 0 || score > 100) {
      setMsg("请输入 0–100 的自评分");
      return;
    }
    if (note !== (topic.note?.text || "")) await saveNoteText(note, true);
    const data = await patchTopic(topic.id, {
      score: Math.round(score),
      words: countDraftWords(note),
      historyRecord: { score: Math.round(score) }
    }, true);
    if (data) setMsg(`已记录自评分 ${Math.round(score)} 分`);
  };
  useListShortcuts({ items: topics, selectedId, onSelect: selectTopic, disabled: Boolean(busy) });
  const levelColor = (id) => READING_LEVEL_COLORS[id] || "var(--ds-brand)";
  const selectedStatus = topic?.progress?.status || "new";
  const selectedStar = topic?.progress?.star === true;
  const words = countDraftWords(note);
  const accentStyle2 = { "--read-accent": levelColor(topic?.level) };
  const section = (label, extra, ...children) => h(
    "div",
    { className: "ds-read-section" },
    h("div", { className: "ds-read-label" }, label, extra || null),
    ...children
  );
  return h(
    "div",
    { className: "ds-col" },
    stats ? h(
      "div",
      { className: "ds-stats" },
      h("span", { className: "ds-stat" }, "话题 ", h("b", null, stats.total)),
      h("span", { className: "ds-stat" }, "未学 ", h("b", null, stats.new)),
      h("span", { className: "ds-stat" }, "学习中 ", h("b", null, stats.learning)),
      h("span", { className: "ds-stat" }, "已掌握 ", h("b", null, stats.mastered)),
      h("span", { className: "ds-stat" }, "收藏 ", h("b", null, stats.starred)),
      h("span", { className: "ds-stat" }, "自评 ", h("b", null, stats.attempts)),
      h("span", { className: "ds-stat" }, "平均分 ", h("b", null, stats.avgScore || 0))
    ) : null,
    msg ? h("div", { className: "ds-msg" }, msg) : null,
    err ? h("div", { className: "ds-err", role: "alert" }, err) : null,
    h(
      "div",
      { className: "ds-read" },
      h(
        "div",
        { className: "ds-card ds-read-list" },
        h(
          "div",
          { className: "ds-row" },
          h("div", { className: "ds-card-title" }, "口语话题卡"),
          h("span", { className: "ds-badge" }, `${total} 题`),
          h("span", { className: "ds-spacer" }),
          loading ? h("span", { className: "ds-hint" }, "读取中…") : null,
          h("span", { className: "ds-hint" }, "原创模拟")
        ),
        h(
          "form",
          { className: "ds-row", onSubmit: applySearch },
          h(
            "div",
            { className: "ds-search" },
            h(
              "svg",
              {
                className: "ds-search-icon",
                width: 15,
                height: 15,
                viewBox: "0 0 24 24",
                fill: "none",
                "aria-hidden": "true"
              },
              h("circle", { cx: 11, cy: 11, r: 7, stroke: "currentColor", strokeWidth: 2 }),
              h("path", { d: "M16.5 16.5 21 21", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" })
            ),
            h("input", {
              className: "ds-input",
              type: "search",
              placeholder: "搜索话题、要点或表达",
              value: queryInput,
              onChange: (e) => setQueryInput(e.target.value),
              "aria-label": "搜索口语话题"
            })
          ),
          h("button", { className: "ds-btn", type: "submit" }, "搜索"),
          query ? h("button", {
            className: "ds-btn ds-btn2",
            type: "button",
            onClick: () => {
              setQuery("");
              setQueryInput("");
            }
          }, "清除") : null
        ),
        h(
          "div",
          { className: "ds-read-filters" },
          h(
            "div",
            { className: "ds-read-filter" },
            h("span", { className: "ds-read-filter-label" }, "英语等级"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              h("button", {
                type: "button",
                className: "ds-chip" + (!level ? " is-on" : ""),
                onClick: () => setLevel("")
              }, "全部"),
              (catalog?.levels || []).map((item) => h("button", {
                key: item.id,
                type: "button",
                className: "ds-chip" + (level === item.id ? " is-on" : ""),
                title: item.description || "",
                onClick: () => setLevel(item.id)
              }, `${item.name} ${item.count}`))
            )
          ),
          h(
            "div",
            { className: "ds-read-filter" },
            h("span", { className: "ds-read-filter-label" }, "题型"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              h("button", {
                type: "button",
                className: "ds-chip" + (!type ? " is-on" : ""),
                onClick: () => setType("")
              }, "全部"),
              (catalog?.types || []).map((item) => h("button", {
                key: item.id,
                type: "button",
                className: "ds-chip" + (type === item.id ? " is-on" : ""),
                title: item.description || "",
                onClick: () => setType(item.id)
              }, `${item.name} ${item.count}`))
            )
          ),
          h(
            "div",
            { className: "ds-read-filter" },
            h("span", { className: "ds-read-filter-label" }, "难度"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              h("button", {
                type: "button",
                className: "ds-chip" + (!difficulty ? " is-on" : ""),
                onClick: () => setDifficulty("")
              }, "全部"),
              ["简单", "中等", "困难"].map((item) => h("button", {
                key: item,
                type: "button",
                className: "ds-chip" + (difficulty === item ? " is-on" : ""),
                onClick: () => setDifficulty(item)
              }, item))
            )
          ),
          h(
            "div",
            { className: "ds-read-filter" },
            h("span", { className: "ds-read-filter-label" }, "学习状态"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              STATUS_FILTERS.map((item) => h("button", {
                key: item.id || "all",
                type: "button",
                className: "ds-chip" + (status === item.id ? " is-on" : ""),
                onClick: () => setStatus(item.id)
              }, item.label))
            )
          )
        ),
        loading && !topics.length ? h(
          "div",
          { className: "ds-skeleton", "aria-label": "正在读取口语数据库" },
          [0, 1, 2, 3, 4, 5].map((item) => h("div", { key: item, className: "ds-sk" + (item % 3 === 1 ? " is-sm" : "") }))
        ) : topics.length ? h(
          "div",
          { className: "ds-read-scroll" },
          topics.map((item) => h(
            "div",
            { key: item.id, className: "ds-word-row ds-read-row" },
            h(
              "button",
              {
                type: "button",
                className: "ds-read-item" + (selectedId === item.id ? " is-active" : ""),
                style: { "--item-accent": levelColor(item.level) },
                onClick: () => selectTopic(item.id),
                title: item.title
              },
              h(
                "div",
                { className: "ds-read-item-top" },
                h("span", { className: "ds-read-item-title" }, item.title),
                Number.isFinite(item.lastScore) ? h("span", { className: "ds-badge" }, `${item.lastScore} 分`) : null
              ),
              h(
                "div",
                { className: "ds-read-item-sub" },
                h("span", { className: "ds-read-lv is-" + item.level }, item.levelName),
                h("span", { className: "ds-read-pill is-diff-" + item.difficulty }, item.difficulty),
                h("span", { className: "ds-read-pill is-type" }, item.typeName),
                h("span", null, `${item.minutes} 分钟`),
                item.star ? h("span", { className: "ds-read-date" }, "★") : null
              )
            ),
            h("button", {
              type: "button",
              className: "ds-star-btn" + (item.star ? " is-on" : ""),
              title: item.star ? "取消收藏" : "收藏",
              "aria-label": item.star ? "取消收藏" : "收藏",
              disabled: Boolean(busy),
              onClick: () => patchTopic(item.id, { star: !item.star }, true)
            }, item.star ? "★" : "☆")
          ))
        ) : h("div", { className: "ds-empty" }, "没有匹配的口语话题")
      ),
      h(
        "div",
        { className: "ds-card ds-read-detail", style: accentStyle2 },
        topic ? h(
          "div",
          { className: "ds-col" },
          h(
            "div",
            { className: "ds-read-head" },
            h("div", { className: "ds-read-kicker" }, `SPEAKING · ${topic.levelName}`),
            h(
              "div",
              { className: "ds-row" },
              h("h3", { className: "ds-read-title" }, topic.title),
              h("span", { className: "ds-spacer" }),
              h("button", {
                type: "button",
                className: "ds-action" + (selectedStar ? " is-on" : ""),
                disabled: Boolean(busy),
                onClick: () => patchTopic(topic.id, { star: !selectedStar })
              }, selectedStar ? "★ 已收藏" : "☆ 收藏")
            ),
            h(
              "div",
              { className: "ds-read-meta" },
              h("span", { className: "ds-read-lv is-" + topic.level }, topic.levelName),
              h("span", { className: "ds-read-pill is-diff-" + topic.difficulty }, topic.difficulty),
              h("span", { className: "ds-read-pill is-type" }, topic.typeName),
              topic.zhTitle ? h("span", { className: "ds-read-topic" }, topic.zhTitle) : null
            ),
            h(
              "div",
              { className: "ds-read-tools" },
              h(
                "span",
                { className: "ds-hint" },
                `建议 ${topic.minutes} 分钟 · 示范回答 ${topic.sampleWords} 词`
              )
            )
          ),
          section(
            "TASK",
            null,
            h("div", { className: "ds-paper-prompt" }, topic.prompt),
            topic.situation ? h("div", { className: "ds-hint" }, topic.situation) : null
          ),
          topic.outline.length ? section(
            "PREPARE",
            h("b", null, `${topic.outline.length} 点`),
            h(
              "div",
              { className: "ds-write-outline" },
              topic.outline.map((line, index) => h("div", { key: index }, line))
            )
          ) : null,
          topic.framework.length ? section(
            "FRAMEWORK",
            null,
            h(
              "div",
              { className: "ds-write-grid ds-speak-framework" },
              topic.framework.map((entry, index) => h(
                "div",
                { key: index, className: "ds-write-card" },
                h("b", null, entry.name),
                h("code", null, entry.pattern),
                entry.note ? h("span", null, entry.note) : null
              ))
            )
          ) : null,
          section(
            "MODEL ANSWER",
            h("b", null, `${topic.sampleWords} 词`),
            h("span", { className: "ds-spacer" }),
            h("button", {
              type: "button",
              className: "ds-btn3",
              onClick: () => setShowSample((value) => !value)
            }, showSample ? "收起示范回答" : "显示示范回答"),
            h(
              "div",
              { className: "ds-write-samples" },
              showSample ? h("div", { className: "ds-write-sample-text" }, topic.sample) : h("div", { className: "ds-hint" }, "建议先开口说完一遍，再对照示范回答调整结构与表达。")
            )
          ),
          topic.sentences.length ? section(
            "USEFUL SENTENCES",
            null,
            h(
              "div",
              { className: "ds-write-grid" },
              topic.sentences.map((entry, index) => h(
                "div",
                { key: index, className: "ds-write-row" },
                h("b", null, entry.en),
                h("span", null, entry.zh)
              ))
            )
          ) : null,
          topic.expressions.length ? section(
            "EXPRESSIONS",
            null,
            h(
              "div",
              { className: "ds-read-vocab" },
              topic.expressions.map((entry, index) => h(
                "span",
                { key: index, className: "ds-read-vocab-chip" },
                h("b", null, entry.en),
                h("span", null, entry.zh)
              ))
            )
          ) : null,
          topic.pitfalls.length ? section(
            "PITFALLS",
            null,
            h(
              "div",
              { className: "ds-read-tips" },
              topic.pitfalls.map((tip, index) => h("div", { key: index, className: "ds-read-tip" }, tip))
            )
          ) : null,
          section(
            "RECORD REVIEW",
            h("b", null, `${words} 词`),
            h("span", { className: "ds-spacer" }),
            topic.note?.updatedAt ? h("span", { className: "ds-hint" }, `上次保存 ${draftTime(topic.note.updatedAt)}`) : null,
            topic.checklist.length ? h(
              "div",
              { className: "ds-trans-check" },
              topic.checklist.map((item, index) => h("div", { key: index }, item))
            ) : null,
            h(
              "div",
              { className: "ds-write-editor ds-speak-note" },
              h("textarea", {
                className: "ds-write-textarea",
                value: note,
                spellCheck: false,
                placeholder: "录音后在这里复盘：卡顿点、口头禅、语法错，以及想重说的更流畅版本。",
                onChange: (e) => setNote(e.target.value),
                "aria-label": "口语复盘笔记"
              }),
              h(
                "div",
                { className: "ds-write-bar" },
                h("span", { className: "ds-write-count" }, `${words} 词`),
                h("span", { className: "ds-spacer" }),
                h("button", {
                  type: "button",
                  className: "ds-btn3",
                  disabled: busy === "note",
                  onClick: () => saveNoteText(note)
                }, busy === "note" ? "保存中…" : "保存笔记"),
                note ? h("button", {
                  type: "button",
                  className: "ds-btn3",
                  disabled: busy === "note",
                  onClick: () => saveNoteText("")
                }, "清空") : null
              )
            )
          ),
          section(
            "SELF ASSESSMENT",
            h("b", null, topic.progress.attempts ? `已评 ${topic.progress.attempts} 次` : ""),
            h("span", { className: "ds-spacer" }),
            Number.isFinite(topic.progress.lastScore) ? h("span", { className: "ds-hint" }, `最近 ${topic.progress.lastScore} 分`) : null,
            h(
              "div",
              { className: "ds-write-score" },
              h("input", {
                type: "number",
                min: 0,
                max: 100,
                value: scoreInput,
                placeholder: "0–100",
                onChange: (e) => setScoreInput(e.target.value),
                "aria-label": "口语自评分"
              }),
              h("button", {
                type: "button",
                className: "ds-btn",
                disabled: Boolean(busy),
                onClick: submitScore
              }, "记录自评分"),
              h("span", { className: "ds-spacer" }),
              [60, 70, 80, 90].map((value) => h("button", {
                key: value,
                type: "button",
                className: "ds-chip" + (String(value) === String(scoreInput) ? " is-on" : ""),
                onClick: () => setScoreInput(String(value))
              }, String(value)))
            )
          ),
          h(
            "div",
            { className: "ds-actions" },
            h("span", { className: "ds-hint", style: { alignSelf: "center" } }, "学习状态"),
            STATUS_ACTIONS.map((item) => h("button", {
              key: item.id,
              type: "button",
              className: "ds-action" + (selectedStatus === item.id ? " is-on" : ""),
              disabled: Boolean(busy),
              onClick: () => patchTopic(topic.id, { status: item.id })
            }, item.label))
          ),
          h(
            "div",
            { className: "ds-meta" },
            `${topic.levelName} · ${topic.difficulty} · ${topic.typeName}${topic.progress.attempts ? ` · 已评 ${topic.progress.attempts} 次` : ""}${Number.isFinite(topic.progress.lastScore) ? ` · 最近 ${topic.progress.lastScore} 分` : ""}`,
            h(ScoreTrend, { history: topic.progress.history })
          )
        ) : h(
          "div",
          { className: "ds-insert" },
          h("div", { className: "ds-insert-mark" }, "说"),
          h(
            "div",
            { className: "ds-insert-title" },
            loadingTopic ? "正在读口语话题…" : "选一张话题卡开始练"
          ),
          h(
            "div",
            { className: "ds-insert-text" },
            "抽卡后先准备要点，按表达框架开口说满时间，再用复盘清单自查并记下卡顿点。"
          )
        ),
        h(
          "div",
          { className: "ds-hint" },
          "口语话题卡覆盖四级口语、六级口语与考研复试，按自我介绍、观点陈述、经历叙述、情景应对、描述描绘、辩论反驳六类组织。"
        ),
        h(
          "div",
          { className: "ds-hint" },
          "复盘笔记与自评分只保存在本机；切换话题时未保存的修改会自动写入笔记。"
        )
      )
    )
  );
}

// client/translation.js
function TranslationPanel() {
  useStyleOnce();
  const [catalog, setCatalog] = useState(null);
  const [stats, setStats] = useState(null);
  const [passages, setPassages] = useState([]);
  const [total, setTotal] = useState(0);
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  const [type, setType] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useLastId("translation");
  const [passage, setPassage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingPassage, setLoadingPassage] = useState(false);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [draft, setDraft] = useState("");
  const [showReference, setShowReference] = useState(false);
  const [scoreInput, setScoreInput] = useState("");
  useEffect(() => {
    if (!msg) return void 0;
    const timer = setTimeout(() => setMsg(""), 2400);
    return () => clearTimeout(timer);
  }, [msg]);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await jsonFetch(`${API}/translation/stats`);
        if (!alive) return;
        setCatalog(data.catalog);
        setStats(data.stats);
      } catch (e) {
        if (alive) setErr(`读取翻译数据库失败：${e.message}`);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setErr("");
    (async () => {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (level) params.set("level", level);
      if (type) params.set("type", type);
      if (difficulty) params.set("difficulty", difficulty);
      if (status) params.set("status", status);
      params.set("pageSize", "200");
      try {
        const data = await jsonFetch(`${API}/translation/passages?${params.toString()}`);
        if (!alive) return;
        const list = data.passages || [];
        setCatalog(data.catalog);
        setPassages(list);
        setTotal(data.total || 0);
        setSelectedId((prev) => list.some((item) => item.id === prev) ? prev : list[0]?.id || "");
        setLoading(false);
      } catch (e) {
        if (alive) {
          setErr(`读取翻译段落失败：${e.message}`);
          setLoading(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [query, level, type, difficulty, status, reloadKey]);
  useEffect(() => {
    setShowReference(false);
    setScoreInput("");
    setErr("");
    if (!selectedId) {
      setPassage(null);
      setDraft("");
      setLoadingPassage(false);
      return void 0;
    }
    let alive = true;
    setLoadingPassage(true);
    setPassage(null);
    (async () => {
      try {
        const data = await jsonFetch(`${API}/translation/passage?id=${encodeURIComponent(selectedId)}`);
        if (!alive) return;
        setPassage(data.passage);
        setDraft(data.passage?.draft?.text || "");
        setLoadingPassage(false);
      } catch (e) {
        if (alive) {
          setErr(`读取翻译段落失败：${e.message}`);
          setLoadingPassage(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [selectedId]);
  const applySearch = (event) => {
    if (event) event.preventDefault();
    setQuery(queryInput.trim());
  };
  const saveDraftText = async (text, quiet = false) => {
    if (!passage) return null;
    setBusy("draft");
    setErr("");
    try {
      const data = await jsonFetch(`${API}/translation/draft`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: passage.id, text })
      });
      setPassage((current) => current && current.id === passage.id ? { ...current, draft: data.draft } : current);
      setDraft(data.draft.text);
      if (!quiet) {
        setMsg(data.draft.text ? `译文已保存（${data.draft.wordCount} 词）` : "译文草稿已清空");
      }
      return data.draft;
    } catch (e) {
      setErr(`保存译文失败：${e.message}`);
      return null;
    } finally {
      setBusy("");
    }
  };
  const patchPassage = async (id, patch, quiet = false) => {
    if (passage && passage.id === id && draft !== (passage.draft?.text || "")) {
      await saveDraftText(draft, true);
    }
    setBusy(id);
    setErr("");
    try {
      const data = await jsonFetch(`${API}/translation/progress`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, ...patch })
      });
      setStats(data.stats);
      setPassages((list) => list.map((item) => item.id === id ? { ...item, status: data.progress.status, star: data.progress.star, lastScore: data.progress.lastScore } : item));
      setPassage((current) => current && current.id === id ? { ...current, progress: data.progress } : current);
      setReloadKey((value) => value + 1);
      if (!quiet) {
        setMsg(patch.star !== void 0 ? patch.star ? "已收藏" : "已取消收藏" : patch.score !== void 0 ? "自评分已保存" : "学习状态已更新");
      }
      return data;
    } catch (e) {
      setErr(`更新翻译状态失败：${e.message}`);
      return null;
    } finally {
      setBusy("");
    }
  };
  const selectPassage = async (id) => {
    if (id === selectedId) return;
    if (passage && draft !== (passage.draft?.text || "")) {
      const saved = await saveDraftText(draft, true);
      if (!saved) return;
    }
    setSelectedId(id);
  };
  const submitScore = async () => {
    if (!passage) return;
    const score = Number(scoreInput);
    if (String(scoreInput).trim() === "" || !Number.isFinite(score) || score < 0 || score > 100) {
      setMsg("请输入 0–100 的自评分");
      return;
    }
    if (draft !== (passage.draft?.text || "")) await saveDraftText(draft, true);
    const data = await patchPassage(passage.id, {
      score: Math.round(score),
      historyRecord: { score: Math.round(score) }
    }, true);
    if (data) setMsg(`已记录自评分 ${Math.round(score)} 分`);
  };
  useListShortcuts({ items: passages, selectedId, onSelect: selectPassage, disabled: Boolean(busy) });
  const levelColor = (id) => READING_LEVEL_COLORS[id] || "var(--ds-brand)";
  const selectedStatus = passage?.progress?.status || "new";
  const selectedStar = passage?.progress?.star === true;
  const words = countDraftWords(draft);
  const accentStyle2 = { "--read-accent": levelColor(passage?.level) };
  const section = (label, extra, ...children) => h(
    "div",
    { className: "ds-read-section" },
    h("div", { className: "ds-read-label" }, label, extra || null),
    ...children
  );
  return h(
    "div",
    { className: "ds-col" },
    stats ? h(
      "div",
      { className: "ds-stats" },
      h("span", { className: "ds-stat" }, "段落 ", h("b", null, stats.total)),
      h("span", { className: "ds-stat" }, "原文 ", h("b", null, `${stats.chars} 字`)),
      h("span", { className: "ds-stat" }, "未学 ", h("b", null, stats.new)),
      h("span", { className: "ds-stat" }, "学习中 ", h("b", null, stats.learning)),
      h("span", { className: "ds-stat" }, "已掌握 ", h("b", null, stats.mastered)),
      h("span", { className: "ds-stat" }, "收藏 ", h("b", null, stats.starred)),
      h("span", { className: "ds-stat" }, "平均分 ", h("b", null, stats.avgScore || 0))
    ) : null,
    msg ? h("div", { className: "ds-msg" }, msg) : null,
    err ? h("div", { className: "ds-err", role: "alert" }, err) : null,
    h(
      "div",
      { className: "ds-read" },
      h(
        "div",
        { className: "ds-card ds-read-list" },
        h(
          "div",
          { className: "ds-row" },
          h("div", { className: "ds-card-title" }, "翻译段落"),
          h("span", { className: "ds-badge" }, `${total} 段`),
          h("span", { className: "ds-spacer" }),
          loading ? h("span", { className: "ds-hint" }, "读取中…") : null,
          h("span", { className: "ds-hint" }, `${catalog?.charTotal || 0} 字`)
        ),
        h(
          "form",
          { className: "ds-row", onSubmit: applySearch },
          h(
            "div",
            { className: "ds-search" },
            h(
              "svg",
              {
                className: "ds-search-icon",
                width: 15,
                height: 15,
                viewBox: "0 0 24 24",
                fill: "none",
                "aria-hidden": "true"
              },
              h("circle", { cx: 11, cy: 11, r: 7, stroke: "currentColor", strokeWidth: 2 }),
              h("path", { d: "M16.5 16.5 21 21", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" })
            ),
            h("input", {
              className: "ds-input",
              type: "search",
              placeholder: "搜索标题、原文或关键词",
              value: queryInput,
              onChange: (e) => setQueryInput(e.target.value),
              "aria-label": "搜索翻译段落"
            })
          ),
          h("button", { className: "ds-btn", type: "submit" }, "搜索"),
          query ? h("button", {
            className: "ds-btn ds-btn2",
            type: "button",
            onClick: () => {
              setQuery("");
              setQueryInput("");
            }
          }, "清除") : null
        ),
        h(
          "div",
          { className: "ds-read-filters" },
          h(
            "div",
            { className: "ds-read-filter" },
            h("span", { className: "ds-read-filter-label" }, "英语等级"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              h("button", {
                type: "button",
                className: "ds-chip" + (!level ? " is-on" : ""),
                onClick: () => setLevel("")
              }, "全部"),
              (catalog?.levels || []).map((item) => h("button", {
                key: item.id,
                type: "button",
                className: "ds-chip" + (level === item.id ? " is-on" : ""),
                title: item.description || "",
                onClick: () => setLevel(item.id)
              }, `${item.name} ${item.count}`))
            )
          ),
          h(
            "div",
            { className: "ds-read-filter" },
            h("span", { className: "ds-read-filter-label" }, "难度"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              h("button", {
                type: "button",
                className: "ds-chip" + (!difficulty ? " is-on" : ""),
                onClick: () => setDifficulty("")
              }, "全部"),
              ["简单", "中等", "困难"].map((item) => h("button", {
                key: item,
                type: "button",
                className: "ds-chip" + (difficulty === item ? " is-on" : ""),
                onClick: () => setDifficulty(item)
              }, item))
            )
          ),
          h(
            "div",
            { className: "ds-read-filter" },
            h("span", { className: "ds-read-filter-label" }, "话题"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              h("button", {
                type: "button",
                className: "ds-chip" + (!type ? " is-on" : ""),
                onClick: () => setType("")
              }, "全部"),
              (catalog?.types || []).map((item) => h("button", {
                key: item.id,
                type: "button",
                className: "ds-chip" + (type === item.id ? " is-on" : ""),
                title: item.description || "",
                onClick: () => setType(item.id)
              }, `${item.name} ${item.count}`))
            )
          ),
          h(
            "div",
            { className: "ds-read-filter" },
            h("span", { className: "ds-read-filter-label" }, "学习状态"),
            h(
              "div",
              { className: "ds-chipbar is-wrap" },
              STATUS_FILTERS.map((item) => h("button", {
                key: item.id || "all",
                type: "button",
                className: "ds-chip" + (status === item.id ? " is-on" : ""),
                onClick: () => setStatus(item.id)
              }, item.label))
            )
          )
        ),
        loading && !passages.length ? h(
          "div",
          { className: "ds-skeleton", "aria-label": "正在读取翻译数据库" },
          [0, 1, 2, 3, 4, 5].map((item) => h("div", { key: item, className: "ds-sk" + (item % 3 === 1 ? " is-sm" : "") }))
        ) : passages.length ? h(
          "div",
          { className: "ds-read-scroll" },
          passages.map((item) => h(
            "div",
            { key: item.id, className: "ds-word-row ds-read-row" },
            h(
              "button",
              {
                type: "button",
                className: "ds-read-item" + (selectedId === item.id ? " is-active" : ""),
                style: { "--item-accent": levelColor(item.level) },
                onClick: () => selectPassage(item.id),
                title: item.title
              },
              h(
                "div",
                { className: "ds-read-item-top" },
                h("span", { className: "ds-read-item-title" }, item.title),
                Number.isFinite(item.lastScore) ? h("span", { className: "ds-badge" }, `${item.lastScore} 分`) : null
              ),
              h(
                "div",
                { className: "ds-read-item-sub" },
                h("span", { className: "ds-read-lv is-" + item.level }, item.levelName),
                h("span", { className: "ds-read-pill is-diff-" + item.difficulty }, item.difficulty),
                h("span", { className: "ds-read-pill is-type" }, item.typeName),
                h("span", null, `${item.charCount} 字 · ${item.minutes} 分钟`),
                item.star ? h("span", { className: "ds-read-date" }, "★") : null
              )
            ),
            h("button", {
              type: "button",
              className: "ds-star-btn" + (item.star ? " is-on" : ""),
              title: item.star ? "取消收藏" : "收藏",
              "aria-label": item.star ? "取消收藏" : "收藏",
              disabled: Boolean(busy),
              onClick: () => patchPassage(item.id, { star: !item.star }, true)
            }, item.star ? "★" : "☆")
          ))
        ) : h("div", { className: "ds-empty" }, "没有匹配的翻译段落")
      ),
      h(
        "div",
        { className: "ds-card ds-read-detail", style: accentStyle2 },
        passage ? h(
          "div",
          { className: "ds-col" },
          h(
            "div",
            { className: "ds-read-head" },
            h("div", { className: "ds-read-kicker" }, `TRANSLATION · ${passage.levelName}`),
            h(
              "div",
              { className: "ds-row" },
              h("h3", { className: "ds-read-title" }, passage.title),
              h("span", { className: "ds-spacer" }),
              h("button", {
                type: "button",
                className: "ds-action" + (selectedStar ? " is-on" : ""),
                disabled: Boolean(busy),
                onClick: () => patchPassage(passage.id, { star: !selectedStar })
              }, selectedStar ? "★ 已收藏" : "☆ 收藏")
            ),
            h(
              "div",
              { className: "ds-read-meta" },
              h("span", { className: "ds-read-lv is-" + passage.level }, passage.levelName),
              h("span", { className: "ds-read-pill is-diff-" + passage.difficulty }, passage.difficulty),
              h("span", { className: "ds-read-pill is-type" }, passage.typeName),
              h("span", { className: "ds-read-topic" }, passage.source)
            ),
            h(
              "div",
              { className: "ds-read-tools" },
              h(
                "span",
                { className: "ds-hint" },
                `${passage.charCount} 字 · 建议 ${passage.minutes} 分钟 · 参考译文 ${passage.referenceWords} 词`
              )
            )
          ),
          section(
            "SOURCE",
            null,
            h(
              "div",
              { className: "ds-trans-src" },
              passage.paragraphs.map((text, index) => h("p", { key: index }, text))
            )
          ),
          section(
            "YOUR TRANSLATION",
            h("b", null, `${words} 词`),
            h("span", { className: "ds-spacer" }),
            passage.draft?.updatedAt ? h("span", { className: "ds-hint" }, `上次保存 ${draftTime(passage.draft.updatedAt)}`) : null,
            h(
              "div",
              { className: "ds-write-editor" },
              h("textarea", {
                className: "ds-write-textarea",
                value: draft,
                spellCheck: false,
                placeholder: "先拆中文长句的主干，再补充修饰成分；注意时态、单复数和固定搭配。",
                onChange: (e) => setDraft(e.target.value),
                "aria-label": "译文草稿"
              }),
              h(
                "div",
                { className: "ds-write-bar" },
                h("span", { className: "ds-write-count" }, `${words} 词`),
                h("span", { className: "ds-spacer" }),
                h("button", {
                  type: "button",
                  className: "ds-btn3",
                  disabled: busy === "draft",
                  onClick: () => saveDraftText(draft)
                }, busy === "draft" ? "保存中…" : "保存译文"),
                draft ? h("button", {
                  type: "button",
                  className: "ds-btn3",
                  disabled: busy === "draft",
                  onClick: () => saveDraftText("")
                }, "清空") : null
              )
            )
          ),
          section(
            "REFERENCE",
            h("span", { className: "ds-spacer" }),
            h("button", {
              type: "button",
              className: "ds-btn3",
              onClick: () => setShowReference((value) => !value)
            }, showReference ? "隐藏参考译文" : "显示参考译文"),
            showReference ? h(
              "div",
              { className: "ds-col" },
              h("div", { className: "ds-trans-ref" }, passage.reference),
              passage.segments.length ? h(
                "div",
                { className: "ds-read-section" },
                h("div", { className: "ds-read-label" }, "SEGMENTS", h("b", null, `${passage.segments.length} 句`)),
                passage.segments.map((entry, index) => h(
                  "div",
                  { key: index, className: "ds-trans-seg" },
                  h("div", { className: "ds-trans-seg-zh" }, entry.zh),
                  h("div", { className: "ds-trans-seg-en" }, entry.en),
                  entry.note ? h("div", { className: "ds-trans-seg-note" }, entry.note) : null
                ))
              ) : null
            ) : h("div", { className: "ds-hint" }, "先独立翻译，再展开参考译文与逐句拆解。")
          ),
          passage.phrases.length ? section(
            "PHRASES",
            null,
            h(
              "div",
              { className: "ds-write-grid" },
              passage.phrases.map((entry, index) => h(
                "div",
                { key: index, className: "ds-trans-phrase" },
                h("b", null, entry.zh),
                h("span", null, entry.en)
              ))
            )
          ) : null,
          passage.structures.length ? section(
            "STRUCTURES",
            null,
            h(
              "div",
              { className: "ds-write-grid" },
              passage.structures.map((entry, index) => h(
                "div",
                { key: index, className: "ds-write-card" },
                h("b", null, entry.pattern),
                entry.example ? h("code", null, entry.example) : null,
                entry.note ? h("span", null, entry.note) : null
              ))
            )
          ) : null,
          passage.tips.length ? section(
            "TIPS",
            null,
            h(
              "div",
              { className: "ds-read-tips" },
              passage.tips.map((tip, index) => h("div", { key: index, className: "ds-read-tip" }, tip))
            )
          ) : null,
          passage.pitfalls.length ? section(
            "PITFALLS",
            null,
            h(
              "div",
              { className: "ds-read-tips" },
              passage.pitfalls.map((tip, index) => h("div", { key: index, className: "ds-read-tip" }, tip))
            )
          ) : null,
          passage.checklist.length ? section(
            "CHECKLIST",
            null,
            h(
              "div",
              { className: "ds-trans-check" },
              passage.checklist.map((item, index) => h("div", { key: index }, item))
            )
          ) : null,
          section(
            "SELF ASSESSMENT",
            h("b", null, passage.progress.attempts ? `已评 ${passage.progress.attempts} 次` : ""),
            h("span", { className: "ds-spacer" }),
            Number.isFinite(passage.progress.lastScore) ? h("span", { className: "ds-hint" }, `最近 ${passage.progress.lastScore} 分`) : null,
            h(
              "div",
              { className: "ds-write-score" },
              h("input", {
                type: "number",
                min: 0,
                max: 100,
                value: scoreInput,
                placeholder: "0–100",
                onChange: (e) => setScoreInput(e.target.value),
                "aria-label": "翻译自评分"
              }),
              h("button", {
                type: "button",
                className: "ds-btn",
                disabled: Boolean(busy),
                onClick: submitScore
              }, "记录自评分"),
              h("span", { className: "ds-spacer" }),
              [60, 70, 80, 90].map((value) => h("button", {
                key: value,
                type: "button",
                className: "ds-chip" + (String(value) === String(scoreInput) ? " is-on" : ""),
                onClick: () => setScoreInput(String(value))
              }, String(value)))
            )
          ),
          h(
            "div",
            { className: "ds-actions" },
            h("span", { className: "ds-hint", style: { alignSelf: "center" } }, "学习状态"),
            STATUS_ACTIONS.map((item) => h("button", {
              key: item.id,
              type: "button",
              className: "ds-action" + (selectedStatus === item.id ? " is-on" : ""),
              disabled: Boolean(busy),
              onClick: () => patchPassage(passage.id, { status: item.id })
            }, item.label))
          ),
          h(
            "div",
            { className: "ds-meta" },
            `${passage.levelName} · ${passage.difficulty} · ${passage.typeName}${passage.progress.attempts ? ` · 已评 ${passage.progress.attempts} 次` : ""}${Number.isFinite(passage.progress.lastScore) ? ` · 最近 ${passage.progress.lastScore} 分` : ""}`,
            h(ScoreTrend, { history: passage.progress.history })
          )
        ) : h(
          "div",
          { className: "ds-insert" },
          h("div", { className: "ds-insert-mark" }, "译"),
          h(
            "div",
            { className: "ds-insert-title" },
            loadingPassage ? "正在读取翻译段落…" : "选一段开始翻译"
          ),
          h(
            "div",
            { className: "ds-insert-text" },
            "先划分意群、确定主干，再处理修饰与衔接；参考译文默认隐藏，写完再对照。"
          )
        )
      )
    ),
    h(
      "div",
      { className: "ds-hint" },
      "翻译题库覆盖四级、六级与考研，按文化、社会、教育、科技、生态、经济、历史与生活八类话题组织，全部为原创模拟。"
    ),
    h(
      "div",
      { className: "ds-hint" },
      "译文草稿与自评分只保存在本机；切换段落时未保存的修改会自动写入草稿。"
    )
  );
}

// client/vocabulary.js
function VocabularyPanel() {
  useStyleOnce();
  const savedLastRef = useRef(null);
  if (savedLastRef.current === null) {
    savedLastRef.current = (() => {
      try {
        return JSON.parse(localStorage.getItem(VOCAB_LAST_KEY) || "null") || {};
      } catch {
        return {};
      }
    })();
  }
  const [books, setBooks] = useState([]);
  const [bookId, setBookId] = useState(() => {
    try {
      return localStorage.getItem(VOCAB_BOOK_KEY) || "";
    } catch {
      return "";
    }
  });
  const [stats, setStats] = useState(null);
  const [words, setWords] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(() => {
    const savedPage = Number(savedLastRef.current?.page);
    return Number.isFinite(savedPage) && savedPage >= 1 ? Math.floor(savedPage) : 1;
  });
  const [pages, setPages] = useState(1);
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState("");
  const [status, setStatus] = useState("");
  const [order, setOrder] = useState("asc");
  const [seed, setSeed] = useState("");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [playing, setPlaying] = useState("");
  const pendingSelectRef = useRef("");
  const restoreDoneRef = useRef(false);
  useEffect(() => {
    try {
      localStorage.setItem(VOCAB_LAST_KEY, JSON.stringify({ book: bookId, page, w: selected?.w || "" }));
    } catch {
    }
  }, [bookId, page, selected]);
  useEffect(() => () => stopPlayback(), []);
  useEffect(() => {
    if (!msg) return void 0;
    const timer = setTimeout(() => setMsg(""), 2200);
    return () => clearTimeout(timer);
  }, [msg]);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await jsonFetch(`${API}/vocab/books`);
        if (!alive) return;
        const list = data.books || [];
        setBooks(list);
        setBookId((prev) => list.some((book) => book.id === prev) ? prev : list[0]?.id || "");
      } catch (e) {
        if (alive) {
          setErr(`读取词库失败：${e.message}`);
          setLoading(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, []);
  const bookInitRef = useRef(false);
  useEffect(() => {
    if (!bookId) return;
    try {
      localStorage.setItem(VOCAB_BOOK_KEY, bookId);
    } catch {
    }
    if (!bookInitRef.current) {
      bookInitRef.current = true;
      return;
    }
    stopPlayback();
    setPlaying("");
    setPage(1);
    setQuery("");
    setQueryInput("");
    setLetter("");
    setStatus("");
    setOrder("asc");
    setSeed("");
    setSelected(null);
  }, [bookId]);
  const loadStats = useCallback(async () => {
    if (!bookId) return;
    try {
      const data = await jsonFetch(`${API}/vocab/stats?book=${encodeURIComponent(bookId)}`);
      setStats(data.stats);
    } catch (e) {
      setErr(`读取词库统计失败：${e.message}`);
    }
  }, [bookId]);
  useEffect(() => {
    loadStats();
  }, [loadStats]);
  useEffect(() => {
    if (!bookId) return;
    let alive = true;
    setLoading(true);
    setErr("");
    const params = new URLSearchParams({ book: bookId, page: String(page), pageSize: "50" });
    if (query) params.set("q", query);
    if (letter) params.set("letter", letter);
    if (status) params.set("status", status);
    if (order) params.set("order", order);
    if (order === "random" && seed) params.set("seed", seed);
    jsonFetch(`${API}/vocab/words?${params.toString()}`).then((data) => {
      if (!alive) return;
      const list = data.words || [];
      setWords(list);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
      if (data.page && data.page !== page) setPage(data.page);
      const pending = pendingSelectRef.current;
      if (pending && list.length) {
        pendingSelectRef.current = "";
        const pick = pending === "last" ? list[list.length - 1] : list[0];
        if (pick?.w) openWord(pick.w);
      }
      if (!restoreDoneRef.current) {
        restoreDoneRef.current = true;
        const savedWord = savedLastRef.current?.w;
        if (savedWord && savedLastRef.current?.book === bookId && list.length && !selected) {
          openWord(savedWord);
        }
      }
    }).catch((e) => {
      if (alive) setErr(`读取词条失败：${e.message}`);
    }).finally(() => {
      if (alive) setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [bookId, query, letter, status, page, order, seed]);
  const openWord = async (name) => {
    setBusy("word");
    setErr("");
    try {
      const data = await jsonFetch(`${API}/vocab/word?book=${encodeURIComponent(bookId)}&w=${encodeURIComponent(name)}`);
      setSelected(data.word);
    } catch (e) {
      setErr(`读取词条失败：${e.message}`);
    } finally {
      setBusy("");
    }
  };
  const openRandom = () => {
    if (!words.length) return;
    const pick = words[Math.floor(Math.random() * words.length)];
    if (pick?.w) openWord(pick.w);
  };
  const stepWord = (delta) => {
    if (!words.length || busy) return;
    const index = selected ? words.findIndex((word) => word.w === selected.w) : -1;
    const next = index + delta;
    if (next >= 0 && next < words.length) {
      openWord(words[next].w);
      return;
    }
    if (next >= words.length && page < pages) {
      pendingSelectRef.current = "first";
      setPage(page + 1);
    } else if (next < 0 && page > 1) {
      pendingSelectRef.current = "last";
      setPage(page - 1);
    }
  };
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        stepWord(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepWord(-1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (selected) playWord(selected, "us");
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        if (selected) playWord(selected, "uk");
      } else if (event.key === "n" || event.key === "N") {
        if (page < pages && !busy) {
          pendingSelectRef.current = "first";
          setPage(page + 1);
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [words, selected, page, pages, busy, playing]);
  const playWord = (item, accent) => {
    const name = item?.w;
    if (!name || !bookId) return;
    const key = `${name}:${accent}`;
    if (playing === key) {
      stopPlayback();
      setPlaying("");
      return;
    }
    stopPlayback();
    setPlaying(key);
    let audio = null;
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      if (getActiveAudio() === audio) setActiveAudio(null);
      setPlaying((prev) => prev === key ? "" : prev);
    };
    const fallback = () => {
      if (finished) return;
      done();
      speakFallback(name, accent, () => {
      });
    };
    try {
      const url = `${API}/vocab/audio?book=${encodeURIComponent(bookId)}&w=${encodeURIComponent(name)}&accent=${encodeURIComponent(accent)}`;
      audio = new Audio(url);
      setActiveAudio(audio);
      audio.onended = done;
      audio.onerror = fallback;
      const started = audio.play();
      if (started && typeof started.catch === "function") started.catch(fallback);
    } catch {
      fallback();
    }
  };
  const statusOf = (item) => item?.status || item?.progress?.status || "new";
  const starredOf = (item) => Boolean(item?.star ?? item?.progress?.star);
  const patchWord = async (item, patch) => {
    if (!item || !bookId) return;
    const name = item.w;
    setBusy(`mark:${name}`);
    setErr("");
    try {
      const data = await jsonFetch(`${API}/vocab/progress`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ book: bookId, word: name, ...patch })
      });
      const progress = data.progress;
      setStats(data.stats);
      setWords((prev) => prev.map((word) => word.w === name ? { ...word, status: progress.status, star: progress.star } : word));
      setSelected((prev) => prev && prev.w === name ? { ...prev, progress } : prev);
      setMsg(`已更新：${name}`);
    } catch (e) {
      setErr(`更新失败：${e.message}`);
    } finally {
      setBusy("");
    }
  };
  const applySearch = (event) => {
    if (event) event.preventDefault();
    const text = queryInput.trim();
    if (/^[a-zA-Z]$/.test(text)) {
      setQuery("");
      setLetter(text.toUpperCase());
    } else {
      setLetter("");
      setQuery(text);
    }
    setPage(1);
  };
  const clearSearch = () => {
    setQuery("");
    setQueryInput("");
    setLetter("");
    setPage(1);
  };
  const switchOrder = (next) => {
    if (next === "random") {
      setSeed(`${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);
    } else {
      setSeed("");
    }
    setOrder(next);
    setPage(1);
  };
  const selectedStatus = statusOf(selected);
  const selectedStar = starredOf(selected);
  return h(
    "div",
    { className: "ds-col" },
    h(
      "div",
      { className: "ds-books" },
      books.map((book) => h("button", {
        key: book.id,
        type: "button",
        className: "ds-book" + (book.id === bookId ? " is-active" : ""),
        onClick: () => setBookId(book.id),
        title: book.description
      }, book.name.replace(/（[^）]*）$/, ""), h("span", { className: "ds-book-count" }, book.count)))
    ),
    stats ? h(
      "div",
      { className: "ds-stats" },
      h("span", { className: "ds-stat" }, "总词数 ", h("b", null, stats.total)),
      h("span", { className: "ds-stat" }, "未学 ", h("b", null, stats.new)),
      h("span", { className: "ds-stat" }, "学习中 ", h("b", null, stats.learning)),
      h("span", { className: "ds-stat" }, "已掌握 ", h("b", null, stats.mastered)),
      h("span", { className: "ds-stat" }, "收藏 ", h("b", null, stats.starred))
    ) : null,
    msg ? h("div", { className: "ds-msg" }, msg) : null,
    err ? h("div", { className: "ds-err", role: "alert" }, err) : null,
    h(
      "div",
      { className: "ds-vocab" },
      h(
        "div",
        { className: "ds-card ds-vocab-list-card" },
        h(
          "div",
          { className: "ds-row" },
          h("div", { className: "ds-card-title" }, "词库浏览"),
          h("span", { className: "ds-badge" }, `${total} 词`),
          h("span", { className: "ds-spacer" }),
          loading ? h("span", { className: "ds-hint" }, "读取中…") : null,
          h(
            "span",
            { className: "ds-hint" },
            order === "asc" ? "正序 A-Z" : order === "random" ? "乱序" : "词库顺序"
          )
        ),
        h(
          "form",
          { className: "ds-row", onSubmit: applySearch },
          h(
            "div",
            { className: "ds-search" },
            h(
              "svg",
              {
                className: "ds-search-icon",
                width: 15,
                height: 15,
                viewBox: "0 0 24 24",
                fill: "none",
                "aria-hidden": "true"
              },
              h("circle", { cx: 11, cy: 11, r: 7, stroke: "currentColor", strokeWidth: 2 }),
              h("path", { d: "M16.5 16.5 21 21", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" })
            ),
            h("input", {
              className: "ds-input",
              type: "search",
              placeholder: "搜索单词 / 释义，输入单个字母按首字母筛选",
              value: queryInput,
              onChange: (e) => setQueryInput(e.target.value),
              "aria-label": "搜索单词"
            })
          ),
          h("button", { className: "ds-btn", type: "submit" }, "搜索"),
          query || letter ? h("button", { className: "ds-btn ds-btn2", type: "button", onClick: clearSearch }, "清除") : null
        ),
        h(
          "div",
          { className: "ds-filters" },
          h(
            "div",
            { className: "ds-filter", role: "group", "aria-label": "排序方式" },
            h("span", { className: "ds-filter-label" }, "排序"),
            h(
              "div",
              { className: "ds-chipbar" },
              h("button", {
                type: "button",
                className: "ds-chip" + (order === "asc" ? " is-on" : ""),
                title: "按英文单词 A-Z 正序排列",
                onClick: () => switchOrder("asc")
              }, "正序版"),
              h("button", {
                type: "button",
                className: "ds-chip" + (order === "random" ? " is-on" : ""),
                title: order === "random" ? "点击重新打乱" : "随机顺序；翻页不会重复或遗漏",
                onClick: () => switchOrder("random")
              }, order === "random" ? "乱序版 ↻" : "乱序版")
            )
          ),
          h(
            "div",
            { className: "ds-filter", role: "group", "aria-label": "按学习状态筛选" },
            h("span", { className: "ds-filter-label" }, "状态"),
            h(
              "div",
              { className: "ds-chipbar" },
              STATUS_FILTERS.map((item) => h("button", {
                key: item.id || "all",
                type: "button",
                className: "ds-chip" + (status === item.id ? " is-on" : ""),
                onClick: () => {
                  setStatus(item.id);
                  setPage(1);
                }
              }, item.label))
            )
          ),
          letter ? h(
            "div",
            { className: "ds-filter", role: "status" },
            h("span", { className: "ds-filter-label" }, "首字母"),
            h(
              "div",
              { className: "ds-chipbar" },
              h("button", {
                type: "button",
                className: "ds-chip is-on",
                title: "点击清除首字母筛选",
                onClick: () => {
                  setLetter("");
                  setPage(1);
                }
              }, `${letter} ×`)
            )
          ) : null
        ),
        loading && !words.length ? h(
          "div",
          { className: "ds-skeleton", "aria-label": "正在读取词库" },
          [0, 1, 2, 3, 4, 5].map((item) => h("div", { key: item, className: "ds-sk" + (item % 3 === 1 ? " is-sm" : "") }))
        ) : words.length ? h(
          "div",
          { className: "ds-word-list" },
          words.map((word) => h(
            "div",
            { key: word.w, className: "ds-word-row" },
            h(
              "button",
              {
                type: "button",
                className: "ds-word" + (selected?.w === word.w ? " is-active" : ""),
                onClick: () => openWord(word.w),
                title: (word.t || []).join("；")
              },
              h(
                "span",
                { className: "ds-word-main" },
                h("span", { className: "ds-word-name" }, word.w),
                h("span", { className: "ds-word-phone" }, word.p ? `/${word.p}/` : "")
              ),
              h("span", { className: "ds-word-trans" }, (word.t || []).join("；")),
              word.status === "new" ? h("span", {
                className: "ds-status-dot is-" + word.status,
                title: statusLabel(word.status),
                "aria-label": statusLabel(word.status)
              }) : h("span", {
                className: "ds-status is-" + word.status,
                title: statusLabel(word.status)
              }, statusLabel(word.status))
            ),
            h("button", {
              type: "button",
              className: "ds-speak-btn" + (playing === `${word.w}:us` ? " is-on" : ""),
              title: playing === `${word.w}:us` ? "停止播放美音" : "播放美音",
              "aria-label": `${word.w} 美音发音`,
              onClick: () => playWord(word, "us")
            }, playing === `${word.w}:us` ? "■" : "♪"),
            h("button", {
              type: "button",
              className: "ds-star-btn" + (word.star ? " is-on" : ""),
              title: word.star ? "取消收藏" : "收藏",
              onClick: () => patchWord(word, { star: !word.star })
            }, word.star ? "★" : "☆")
          ))
        ) : h(
          "div",
          { className: "ds-empty" },
          query ? "没有匹配的单词，换个关键词试试。" : "这个筛选下没有单词。"
        ),
        h(
          "div",
          { className: "ds-pager" },
          h("button", {
            className: "ds-btn ds-btn2",
            type: "button",
            disabled: page <= 1 || loading,
            onClick: () => {
              pendingSelectRef.current = "last";
              setPage((value) => Math.max(1, value - 1));
            }
          }, "上一页"),
          h("span", { className: "ds-hint" }, `第 ${page} / ${pages} 页 · 共 ${total} 词`),
          h("button", {
            className: "ds-btn ds-btn2",
            type: "button",
            disabled: page >= pages || loading,
            onClick: () => {
              pendingSelectRef.current = "first";
              setPage((value) => Math.min(pages, value + 1));
            }
          }, "下一页")
        ),
        h(
          "div",
          { className: "ds-hint" },
          "快捷键：→ / ← 切换单词，↑ 美音 / ↓ 英音，N 翻下一页并从本页第一个单词开始"
        )
      ),
      h(
        "div",
        { className: "ds-vocab-side" },
        h(
          "div",
          { className: "ds-card ds-detail-card" },
          selected ? h(
            "div",
            { className: "ds-col" },
            h("div", { className: "ds-detail-kicker" }, "WORD DETAIL"),
            h(
              "div",
              { className: "ds-word-title" },
              h("h3", null, selected.w),
              selected.p ? h("span", { className: "ds-phone" }, `/${selected.p}/`) : null,
              h("span", { className: "ds-badge" }, statusLabel(selectedStatus))
            ),
            h(
              "div",
              { className: "ds-detail-toolbar" },
              h("button", {
                type: "button",
                className: "ds-action" + (playing === `${selected.w}:us` ? " is-on" : ""),
                title: "播放美式发音",
                onClick: () => playWord(selected, "us")
              }, playing === `${selected.w}:us` ? "■ 美音" : "♪ 美音"),
              h("button", {
                type: "button",
                className: "ds-action" + (playing === `${selected.w}:uk` ? " is-on" : ""),
                title: "播放英式发音",
                onClick: () => playWord(selected, "uk")
              }, playing === `${selected.w}:uk` ? "■ 英音" : "♪ 英音"),
              h("span", { className: "ds-spacer" }),
              h("button", {
                type: "button",
                className: "ds-action" + (selectedStar ? " is-on" : ""),
                disabled: Boolean(busy),
                onClick: () => patchWord(selected, { star: !selectedStar })
              }, selectedStar ? "★ 已收藏" : "☆ 收藏")
            ),
            h(
              "div",
              { className: "ds-trans-list" },
              (selected.t || []).map((line, index) => h("div", { key: index }, line))
            ),
            selected.e?.en ? h(
              "div",
              { className: "ds-example" },
              h("p", { className: "en" }, selected.e.en),
              selected.e.zh ? h("p", { className: "zh" }, selected.e.zh) : null
            ) : null,
            selected.ph?.length ? h(
              "div",
              { className: "ds-col" },
              h("div", { className: "ds-label" }, "常用短语"),
              selected.ph.map((phrase, index) => h("div", { key: index, className: "ds-phrase" }, `${phrase.en}  ${phrase.zh || ""}`))
            ) : null,
            h(
              "div",
              { className: "ds-actions" },
              h("span", { className: "ds-hint", style: { alignSelf: "center" } }, "学习状态"),
              STATUS_ACTIONS.map((item) => h("button", {
                key: item.id,
                type: "button",
                className: "ds-action" + (selectedStatus === item.id ? " is-on" : ""),
                disabled: Boolean(busy),
                onClick: () => patchWord(selected, { status: item.id })
              }, item.label))
            ),
            h(
              "div",
              { className: "ds-meta" },
              `${selected.book?.name || ""}${selected.r ? " · 词频序 " + selected.r : ""}`
            )
          ) : h(
            "div",
            { className: "ds-insert" },
            h("div", { className: "ds-insert-mark" }, "Aa"),
            h("div", { className: "ds-insert-title" }, "选一个单词开始"),
            h(
              "div",
              { className: "ds-insert-text" },
              "查看音标、词性释义、例句和常用短语，并标记学习状态。"
            ),
            h("button", {
              type: "button",
              className: "ds-btn ds-btn2",
              disabled: !words.length || Boolean(busy),
              onClick: openRandom
            }, "随机看一个")
          )
        )
      )
    ),
    h(
      "div",
      { className: "ds-card ds-side-tip ds-side-tip-wide" },
      h("div", { className: "ds-card-title" }, "学习建议"),
      h("div", { className: "ds-tip-row" }, "每天 20 个新词，先读例句再标记状态"),
      h("div", { className: "ds-tip-row" }, "收藏词可在「收藏」筛选里集中复习"),
      h("div", { className: "ds-tip-row" }, "乱序模式使用固定种子，翻页不重复")
    ),
    h(
      "div",
      { className: "ds-hint" },
      books.length ? `${books.map((item) => `${item.name.replace(/（[^）]*）$/, "")} ${item.count} 词`).join(" · ")}；六级词库按大纲收录并包含四级基础词，与四级词书存在重叠，不是互斥的两本书。` : "六级词库按大纲收录并包含四级基础词。"
    ),
    h(
      "div",
      { className: "ds-hint" },
      "词库数据来自公开词典项目 ECDICT（cet6 标签）与 kajweb/dict，仅供个人学习使用；学习状态保存在 ~/.dsh/study/vocab-progress.json。"
    )
  );
}

// client/app.js
var PANEL_TAB_KEY = "dsh-study:panel:tab";
var RECORD_RANGE_KEY = "dsh-study:records:days";
var ACTIVITY_TYPE_LABEL = {
  task: "任务",
  note: "笔记",
  practice: "练习",
  review: "复习",
  answer: "答题",
  quiz: "测验",
  study: "学习"
};
var fmtMinutesText = (seconds) => {
  const total = Math.max(0, Math.round((Number(seconds) || 0) / 60));
  if (total < 60) return `${total} 分钟`;
  return `${Math.floor(total / 60)} 小时 ${total % 60} 分`;
};
function TrendChart({ list }) {
  if (!list || !list.length) return null;
  const W = 760;
  const H = 210;
  const PAD_L = 40;
  const PAD_R = 10;
  const PAD_T = 14;
  const PAD_B = 24;
  const innerW = W - PAD_L - PAD_R;
  const innerH = H - PAD_T - PAD_B;
  const max = Math.max(30, ...list.map((item) => item.minutes));
  const avg = Math.round(list.reduce((sum, item) => sum + item.minutes, 0) / list.length);
  const slot = innerW / list.length;
  const barW = Math.max(4, Math.min(28, slot * 0.62));
  const labelEvery = Math.max(1, Math.ceil(list.length / 8));
  const gridVals = [0.25, 0.5, 0.75, 1].map((p) => Math.round(max * p));
  const yOf = (value) => PAD_T + innerH - value / max * innerH;
  const today = list[list.length - 1]?.isToday ? list.length - 1 : -1;
  return h(
    "div",
    { className: "ds-trend-wrap" },
    h(
      "svg",
      {
        className: "ds-trend",
        viewBox: `0 0 ${W} ${H}`,
        role: "img",
        "aria-label": `近 ${list.length} 天学习时长趋势`
      },
      h(
        "defs",
        null,
        h(
          "linearGradient",
          { id: "ds-trend-grad", x1: 0, y1: 0, x2: 0, y2: 1 },
          h("stop", { offset: "0%", stopColor: "var(--ds-accent, var(--ds-brand))", stopOpacity: 0.95 }),
          h("stop", { offset: "100%", stopColor: "var(--ds-accent, var(--ds-brand))", stopOpacity: 0.35 })
        )
      ),
      gridVals.map((value) => h(
        "g",
        { key: value },
        h("line", { x1: PAD_L, x2: W - PAD_R, y1: yOf(value), y2: yOf(value), stroke: "var(--ds-line)", strokeDasharray: "3 4" }),
        h("text", { x: PAD_L - 6, y: yOf(value) + 3, textAnchor: "end" }, String(value))
      )),
      list.map((item, index) => {
        const barH = item.minutes ? Math.max(3, item.minutes / max * innerH) : 2;
        const x = PAD_L + index * slot + (slot - barW) / 2;
        const y = PAD_T + innerH - barH;
        const isLast = index === list.length - 1;
        return h("rect", {
          key: item.day,
          x,
          y,
          width: barW,
          height: barH,
          rx: Math.min(3.5, barW / 2),
          fill: item.minutes ? isLast ? "var(--ds-accent, var(--ds-brand))" : "url(#ds-trend-grad)" : "color-mix(in srgb, var(--ds-text) 10%, transparent)",
          opacity: item.minutes && !isLast ? 0.92 : 1
        }, h("title", null, `${item.day} · ${item.minutes} 分钟 · ${item.events} 次记录`));
      }),
      avg > 0 && avg < max ? h(
        "g",
        null,
        h("line", {
          x1: PAD_L,
          x2: W - PAD_R,
          y1: yOf(avg),
          y2: yOf(avg),
          stroke: "color-mix(in srgb, var(--ds-warn, #d97706) 75%, transparent)",
          strokeDasharray: "5 4",
          strokeWidth: 1.5
        }),
        h("text", { x: W - PAD_R, y: yOf(avg) - 4, textAnchor: "end", style: { fill: "var(--ds-warn, #d97706)" } }, `日均 ${avg}`)
      ) : null,
      h("line", { x1: PAD_L, x2: W - PAD_R, y1: PAD_T + innerH, y2: PAD_T + innerH, stroke: "var(--ds-line-strong)" }),
      list.map((item, index) => index % labelEvery === 0 || index === list.length - 1 ? h("text", {
        key: `x-${item.day}`,
        x: PAD_L + index * slot + slot / 2,
        y: H - 8,
        textAnchor: "middle",
        style: index === today ? { fill: "var(--ds-accent-ink, var(--ds-brand))", fontWeight: 600 } : void 0
      }, item.day.slice(5)) : null)
    )
  );
}
function Donut({ percent, size = 68 }) {
  const value = Math.min(100, Math.max(0, Math.round(Number(percent) || 0)));
  const stroke = 8;
  const r = (size - stroke) / 2 - 1;
  const c = 2 * Math.PI * r;
  const filled = c * value / 100;
  const cx = size / 2;
  return h(
    "svg",
    {
      width: size,
      height: size,
      viewBox: `0 0 ${size} ${size}`,
      role: "img",
      "aria-label": `完成度 ${value}%`
    },
    h("circle", { cx, cy: cx, r, fill: "none", stroke: "rgba(127,127,127,.2)", strokeWidth: stroke }),
    h("circle", {
      cx,
      cy: cx,
      r,
      fill: "none",
      stroke: "var(--ds-accent, var(--ds-brand))",
      strokeWidth: stroke,
      strokeLinecap: "round",
      strokeDasharray: `${filled} ${c - filled}`,
      transform: `rotate(-90 ${cx} ${cx})`,
      style: { transition: "stroke-dasharray .4s ease" }
    }),
    h("text", {
      x: cx,
      y: cx + 5,
      textAnchor: "middle",
      style: { fontSize: "15px", fontWeight: 700, fill: "var(--ds-text)" }
    }, `${value}%`)
  );
}
var heatLevelClass = (minutes) => {
  if (!minutes) return "";
  if (minutes < 15) return " l1";
  if (minutes < 30) return " l2";
  if (minutes < 60) return " l3";
  return " l4";
};
var WORD_TYPE_LABELS = { meaning: "词义记错", recall: "见过想不起", alien: "完全陌生" };
var QUESTION_TYPE_LABELS = { locate: "定位错", vocab: "词义错", grammar: "语法错", careless: "粗心" };
function TodaySession({ onExit }) {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [engagement, setEngagement] = useState(null);
  const [review, setReview] = useState(null);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [picked, setPicked] = useState(null);
  const [result, setResult] = useState(null);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [finished, setFinished] = useState(false);
  const [round, setRound] = useState(0);
  const load = useCallback(async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await jsonFetch(`${API}/today/queue?limit=12`);
      setItems(Array.isArray(res.items) ? res.items : []);
      setStats(res.stats || null);
      setEngagement(res.engagement || null);
      setReview(res.review || null);
      setIndex(0);
      setRevealed(false);
      setPicked(null);
      setResult(null);
      setTyped("");
      setFinished(false);
    } catch (e) {
      setErr(`加载今日学习失败：${e.message}`);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load, round]);
  const submit = async (payload) => {
    if (busy || result) return;
    setBusy(true);
    setErr("");
    try {
      const res = await jsonFetch(`${API}/today/answer`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload)
      });
      setResult(res.result || null);
      setStats(res.stats || null);
      setEngagement(res.engagement || null);
      setTyped(res.result?.errorType || "");
      setRevealed(true);
    } catch (e) {
      setErr(`提交失败：${e.message}`);
    } finally {
      setBusy(false);
    }
  };
  const pickType = async (errorType) => {
    if (!result || result.correct) return;
    const labels = current?.kind === "word" ? WORD_TYPE_LABELS : QUESTION_TYPE_LABELS;
    if (!labels[errorType]) return;
    setTyped(errorType);
    try {
      await jsonFetch(`${API}/today/mistake`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key: current.key, errorType })
      });
    } catch (e) {
      setErr(`错因归类失败：${e.message}`);
    }
  };
  const next = () => {
    if (!result) return;
    if (index + 1 >= items.length) {
      setFinished(true);
      return;
    }
    setIndex(index + 1);
    setRevealed(false);
    setPicked(null);
    setResult(null);
    setTyped("");
  };
  const accuracy = stats && stats.answered ? Math.round(Number(stats.correct) / Number(stats.answered) * 100) : 0;
  if (loading) {
    return h(
      "div",
      { className: "ds-session" },
      h("div", { className: "ds-card" }, h("div", { className: "ds-empty" }, "正在生成今日学习队列…"))
    );
  }
  if (!items.length) {
    return h(
      "div",
      { className: "ds-session" },
      h(
        "div",
        { className: "ds-card" },
        h("div", { className: "ds-card-title" }, "今日学习"),
        h("div", { className: "ds-empty" }, err || "暂时没有可学习的内容。"),
        h(
          "div",
          { className: "ds-session-actions" },
          h("button", { type: "button", className: "ds-btn ds-btn2", onClick: onExit }, "返回学习记录")
        )
      )
    );
  }
  const current = items[index];
  const head = h(
    "div",
    { className: "ds-session-head" },
    h("h2", { className: "ds-title" }, "今日学习"),
    h("span", { className: "ds-badge" }, `${Math.min(index + 1, items.length)} / ${items.length}`),
    h("span", { className: "ds-session-tag" }, `待复习 ${review?.dueTotal ?? 0} · 错题 ${review?.unresolvedMistakes ?? 0}`),
    h(
      "div",
      { className: "ds-session-track" },
      h("i", { style: { width: `${(index + (result ? 1 : 0)) / items.length * 100}%` } })
    ),
    h("button", { type: "button", className: "ds-btn ds-btn3", onClick: onExit }, "返回记录")
  );
  if (finished) {
    return h(
      "div",
      { className: "ds-session" },
      head,
      h(
        "div",
        { className: "ds-card ds-session-done" },
        h("div", { className: "ds-session-done-num" }, String(stats?.answered ?? 0)),
        h("div", { className: "ds-today-entry-title" }, "这一轮完成了"),
        h(
          "div",
          { className: "ds-today-entry-meta" },
          `今日累计作答 ${stats?.answered ?? 0} 项 · 新词 ${stats?.newWords ?? 0} 个 · 正确率 ${accuracy}% · 有效学习 ${engagement?.today?.actions ?? 0}/${engagement?.goal ?? 20} 次`
        ),
        h(
          "div",
          { className: "ds-session-actions" },
          h("button", { type: "button", className: "ds-btn", onClick: () => setRound((value) => value + 1) }, "再练一轮"),
          h("button", { type: "button", className: "ds-btn ds-btn2", onClick: onExit }, "返回学习记录")
        )
      )
    );
  }
  const sourceTag = h("span", {
    className: "ds-session-tag" + (current.source === "review" ? " is-review" : "")
  }, current.source === "review" ? "到期复习" : "新内容");
  const typeLabels = current.kind === "word" ? WORD_TYPE_LABELS : QUESTION_TYPE_LABELS;
  const feedback = result ? h(
    "div",
    { className: "ds-session-feedback" },
    h("b", null, result.correct ? "答对了" : "需要再练"),
    ` · ${current.kind === "word" ? result.status === "mastered" ? "已掌握" : "学习中" : `正确答案 ${String.fromCharCode(65 + result.answer)}`} · ${result.box} 档，${result.dueAt} 再见` + (!result.correct && typed ? ` · 错因：${typeLabels[typed] || typed}` : "") + (result.correct && result.errorType ? " · 错题已解决" : ""),
    current.kind === "question" && result.explain ? h("div", null, result.explain) : null
  ) : null;
  const typePicker = result && !result.correct ? h(
    "div",
    { className: "ds-type-pick" },
    h("span", { className: "ds-type-pick-label" }, "这次错在哪？"),
    Object.entries(typeLabels).map(([type, label]) => h("button", {
      key: type,
      type: "button",
      className: "ds-type-chip" + (typed === type ? " is-on" : ""),
      onClick: () => pickType(type)
    }, label))
  ) : null;
  const actions = result ? h(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: "10px", width: "100%" } },
    feedback,
    typePicker,
    h(
      "div",
      { className: "ds-session-actions" },
      h(
        "button",
        { type: "button", className: "ds-btn", disabled: busy, onClick: next },
        index + 1 >= items.length ? "查看结果" : "下一项"
      )
    )
  ) : null;
  return h(
    "div",
    { className: "ds-session" },
    head,
    err ? h("div", { className: "ds-err", role: "alert" }, err) : null,
    h(
      "div",
      { className: "ds-card" },
      h(
        "div",
        { className: "ds-session-body" },
        h(
          "div",
          { className: "ds-row" },
          sourceTag,
          h("span", { className: "ds-session-tag" }, current.label || ""),
          current.variant ? h("span", { className: "ds-session-tag is-review" }, `变式题 · ${current.variantScope || "同知识点"}`) : null,
          current.lapses ? h("span", { className: "ds-session-tag is-mistake" }, `错过 ${current.lapses} 次`) : null
        ),
        current.kind === "word" ? h(
          "div",
          null,
          h("div", { className: "ds-session-word" }, current.title),
          current.phonetic ? h("div", { className: "ds-session-phonetic" }, current.phonetic) : null,
          h(
            "div",
            { className: "ds-session-meanings" + (revealed ? "" : " ds-session-blur") },
            (current.meanings || []).map((meaning, i) => h("div", { key: i }, meaning))
          ),
          revealed && current.example?.en ? h(
            "div",
            { className: "ds-session-example" },
            h("span", null, current.example.en),
            current.example.zh ? h("span", null, current.example.zh) : null
          ) : null,
          !result && !revealed ? h(
            "div",
            { className: "ds-session-actions" },
            h("button", { type: "button", className: "ds-btn", onClick: () => setRevealed(true) }, "想好了，翻面")
          ) : null,
          !result && revealed ? h(
            "div",
            { className: "ds-session-actions" },
            h("span", { className: "ds-hint" }, "刚才想起来了吗？"),
            h("button", { type: "button", className: "ds-btn", disabled: busy, onClick: () => submit({ key: current.key, outcome: "known" }) }, "认识"),
            h("button", { type: "button", className: "ds-btn ds-btn2", disabled: busy, onClick: () => submit({ key: current.key, outcome: "fuzzy" }) }, "模糊"),
            h("button", { type: "button", className: "ds-btn ds-btn2", disabled: busy, onClick: () => submit({ key: current.key, outcome: "unknown" }) }, "不认识")
          ) : null,
          actions
        ) : h(
          "div",
          null,
          current.context ? h("div", { className: "ds-session-context" }, current.context) : null,
          h("div", { className: "ds-session-stem" }, current.stem),
          h(
            "div",
            { className: "ds-session-options" },
            (current.options || []).map((option, i) => {
              let cls = "ds-read-opt";
              if (picked === i) cls += " is-picked";
              if (result) {
                if (i === current.answer) cls += " is-right";
                else if (i === picked) cls += " is-wrong";
              }
              return h(
                "button",
                {
                  key: i,
                  type: "button",
                  className: cls,
                  disabled: Boolean(result) || busy,
                  onClick: () => setPicked(i)
                },
                h("span", { className: "ds-read-opt-key" }, String.fromCharCode(65 + i)),
                h("span", null, option)
              );
            })
          ),
          !result ? h(
            "div",
            { className: "ds-session-actions" },
            h("button", {
              type: "button",
              className: "ds-btn",
              disabled: picked === null || busy,
              onClick: () => submit({
                key: current.key,
                answer: picked,
                variantId: current.variantId || void 0,
                variantPassageId: current.variantPassageId || void 0
              })
            }, "提交答案")
          ) : null,
          actions
        )
      )
    )
  );
}
function ScoreTrend({ history, label = "最近成绩" }) {
  const scores = (Array.isArray(history) ? history : []).map((record) => Number(record?.score)).filter((score) => Number.isFinite(score)).slice(-12);
  if (!scores.length) return null;
  return h(
    "div",
    { className: "ds-trend", "aria-label": label },
    h("span", { className: "ds-trend-label" }, label),
    h(
      "div",
      { className: "ds-trend-bars" },
      scores.map((score, index) => h("div", {
        key: index,
        className: "ds-trend-bar",
        style: { height: `${Math.max(8, score)}%` },
        title: `第 ${index + 1} 次：${score} 分`
      }))
    ),
    h("span", { className: "ds-trend-label" }, `${scores.length} 次 · 最新 ${scores[scores.length - 1]} 分`)
  );
}
var MISTAKE_LABELS = { listening: "听力", reading: "阅读", papers: "套题" };
var MISTAKE_ACCENTS = { listening: 2, reading: 3, papers: 4 };
function MistakeReviewCard({ moduleId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const load = useCallback(async (silent) => {
    if (!silent) setLoading(true);
    try {
      const res = await jsonFetch(`${API}/mistakes?module=${encodeURIComponent(moduleId)}`);
      setData(res);
      setErr("");
    } catch (e) {
      setErr(`读取错题回顾失败：${e.message}`);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [moduleId]);
  useEffect(() => {
    load();
  }, [load]);
  const label = MISTAKE_LABELS[moduleId] || moduleId;
  const entries = data?.[moduleId] || [];
  const total = entries.reduce((n, entry) => n + entry.questions.length, 0);
  const accent = MISTAKE_ACCENTS[moduleId] || 0;
  return h(
    "div",
    { className: "ds-card", style: { marginTop: 14 } },
    h(
      "div",
      { className: "ds-card-title" },
      h("span", { className: "ds-session-tag", style: accentStyle("english", accent) }, `${label}错题回顾`),
      h("span", { className: "ds-rev-num" }, String(total), h("small", null, " 题待复盘")),
      h("div", { className: "ds-spacer" }),
      h(
        "button",
        { className: "ds-btn3", onClick: () => load(), disabled: loading },
        loading ? "刷新中…" : "刷新"
      )
    ),
    err ? h("div", { className: "ds-err", role: "alert" }, err) : null,
    loading && !data ? h("div", { className: "ds-empty" }, "正在读取错题…") : !entries.length ? h("div", { className: "ds-empty" }, "没有错题——最近一次作答全部答对，或者还没做过。继续加油！") : entries.map((entry) => h(
      "div",
      { className: "ds-mistake-entry", key: entry.id },
      h(
        "div",
        { className: "ds-mistake-head" },
        h("b", null, entry.title),
        h("span", { className: "ds-hint" }, `上次 ${entry.score} 分 · 答对 ${entry.correct}/${entry.total} · ${String(entry.at).slice(0, 10)}`)
      ),
      entry.questions.map((question) => h(
        "div",
        { className: "ds-mistake-q", key: question.key },
        h("p", { className: "ds-mistake-stem" }, question.stem),
        h(
          "div",
          { className: "ds-mistake-opts" },
          question.options.map((option, index) => h(
            "div",
            {
              key: index,
              className: "ds-mistake-opt" + (index === question.answer ? " is-answer" : "") + (question.picked === index && index !== question.answer ? " is-wrong" : "")
            },
            `${index + 1}. ${option}`,
            index === question.answer ? "  ✓ 正确答案" : null,
            question.picked === index && index !== question.answer ? "  ✗ 我的选择" : null
          ))
        ),
        question.explain ? h("p", { className: "ds-hint" }, `解析：${question.explain}`) : null
      ))
    ))
  );
}
function RecordsPage({ onContinue }) {
  const [days, setDays] = useState(() => {
    try {
      const saved = Number(localStorage.getItem(RECORD_RANGE_KEY));
      return [7, 30, 90].includes(saved) ? saved : 30;
    } catch {
      return 30;
    }
  });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [sessionOpen, setSessionOpen] = useState(false);
  const [taskSubject, setTaskSubject] = useState("");
  const [exam408Stats, setExam408Stats] = useState(null);
  const [exam408Progress, setExam408Progress] = useState(null);
  const load = useCallback(async (silent) => {
    if (!silent) setLoading(true);
    try {
      const res = await jsonFetch(`${API}/records?days=${days}`);
      setData(res);
      setErr("");
    } catch (e) {
      setErr(`读取学习记录失败：${e.message}`);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [days]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    jsonFetch(`${API}/exam408/stats`).then((res) => setExam408Stats(res.stats || null)).catch(() => {
    });
    jsonFetch(`${API}/exam408/progress`).then((res) => setExam408Progress(res.summary || null)).catch(() => {
    });
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(RECORD_RANGE_KEY, String(days));
    } catch {
    }
  }, [days]);
  useEffect(() => {
    if (!msg) return void 0;
    const timer = setTimeout(() => setMsg(""), 2e3);
    return () => clearTimeout(timer);
  }, [msg]);
  const activity = data?.activity || null;
  const series = data?.series || null;
  const subjects = data?.subjects || [];
  const subjectNames = Object.fromEntries(subjects.map((item) => [item.id, item.name]));
  const taskGroups = subjects.map((subject) => {
    const modules = (subject.modules || []).filter((mod) => (mod.tasks || []).length);
    const total = modules.reduce((sum, mod) => sum + mod.tasks.length, 0);
    const done = modules.reduce((sum, mod) => sum + mod.tasks.filter((task) => task.done).length, 0);
    return { id: subject.id, name: subject.name, modules, total, done };
  }).filter((group) => group.total > 0);
  const activeTaskGroup = taskGroups.find((group) => group.id === taskSubject) || taskGroups[0] || null;
  const toggleRecordTask = async (subjectId, moduleId, task) => {
    try {
      await jsonFetch(`${API}/progress`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ subject: subjectId, module: moduleId, task: task.id, done: !task.done })
      });
      await load(true);
      setMsg(`已更新任务：${task.title}`);
    } catch (e) {
      setErr(`更新任务失败：${e.message}`);
    }
  };
  const subjectDist = Object.entries(series?.subjectTotals || {}).map(([id, seconds]) => ({ id, seconds, name: subjectNames[id] || id })).sort((a, b) => b.seconds - a.seconds);
  const distMax = subjectDist[0]?.seconds || 1;
  const moduleRanks = subjects.flatMap((subject) => subject.modules.map((module2) => ({
    ...module2,
    subject: subject.name,
    subjectId: subject.id,
    percent: module2.total ? Math.round(module2.done / module2.total * 100) : 0
  }))).filter((item) => item.total > 0).sort((a, b) => b.percent - a.percent || b.done - a.done).slice(0, 8);
  const WEEK_NAMES = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  const week7 = series?.list?.slice(-7) || [];
  const weekPeak = Math.max(1800, ...week7.map((item) => Number(item.seconds) || 0));
  const weekLabel = (day) => {
    const [year, month, date] = String(day).split("-").map(Number);
    return WEEK_NAMES[new Date(year, month - 1, date).getDay()] || String(day).slice(5);
  };
  const avgMinutes = series?.days ? Math.round((series.totalMinutes || 0) / series.days) : 0;
  const topDay = (series?.list || []).reduce(
    (best, item) => item.minutes > (best?.minutes || 0) ? item : best,
    null
  );
  const lastAct = activity?.last && activity.last.subject && activity.last.module ? activity.last : null;
  const lastSub = lastAct ? subjects.find((item) => item.id === lastAct.subject) || null : null;
  const lastMod = lastSub && lastAct ? (lastSub.modules || []).find((item) => item.id === lastAct.module) || PROGRAMMING_LANG_BY_ID.get(lastAct.module) || null : null;
  const heatCells = [];
  if (series?.list?.length) {
    const [year, month, date] = String(series.list[0].day).split("-").map(Number);
    const lead = new Date(year, month - 1, date).getDay();
    for (let i = 0; i < lead; i += 1) {
      heatCells.push(h("span", { key: `pad-${i}`, className: "ds-heat-cell", style: { visibility: "hidden" } }));
    }
    for (const item of series.list) {
      heatCells.push(h("span", {
        key: item.day,
        className: "ds-heat-cell" + heatLevelClass(item.minutes),
        title: `${item.day} · ${item.minutes} 分钟`
      }));
    }
  }
  const todayBehavior = data?.engagement?.today || null;
  const todayGoal = Number(data?.engagement?.goal) || 20;
  const review = data?.review || null;
  const MISTAKE_TYPE_LABELS = {
    locate: "定位错",
    vocab: "词义错",
    grammar: "语法错",
    careless: "粗心",
    meaning: "词义记错",
    recall: "见过想不起",
    alien: "完全陌生",
    unclassified: "未归类"
  };
  const mistakeChips = Object.entries(review?.mistakesByType || {});
  const reviewTrend = Array.isArray(review?.trend) ? review.trend : [];
  const statCards = series ? [
    { value: fmtMinutesText(series.totalMinutes * 60), label: "累计学习", sub: `近 ${series.days} 天`, accent: ACCENTS[0][0] },
    { value: String(series.activeDays), suffix: " 天", label: "活跃天数", sub: `共 ${series.days} 天`, accent: ACCENTS[1][0] },
    { value: String(activity?.streak?.current ?? 0), suffix: " 天", label: "连续打卡", sub: `最佳 ${activity?.streak?.best ?? 0} 天`, accent: ACCENTS[3][0] },
    { value: String(todayBehavior?.actions ?? 0), suffix: `/${todayGoal}`, label: "有效学习", sub: `今日作答 ${todayBehavior?.answered ?? 0} 次 · 正确率 ${todayBehavior?.accuracy ?? 0}%`, accent: ACCENTS[1][0] },
    { value: String(review?.dueTotal ?? 0), suffix: " 项", label: "今日待复习", sub: `已复习 ${review?.reviewDone ?? 0} 项 · 完成率 ${review?.completionRate ?? 100}%`, accent: ACCENTS[4][0] },
    { value: String(review?.unresolvedMistakes ?? 0), suffix: " 个", label: "待解决错题", sub: `已掌握 ${review?.masteredWords ?? 0} 词 · 学习中 ${review?.learningWords ?? 0} 词`, accent: ACCENTS[2][0] }
  ] : [];
  if (sessionOpen) {
    return h(TodaySession, {
      onExit: () => {
        setSessionOpen(false);
        load(true);
      }
    });
  }
  return h(
    "div",
    { className: "ds" },
    h(
      "div",
      { className: "ds-hero" },
      h(
        "div",
        { className: "ds-hero-head" },
        h("h2", { className: "ds-title" }, "学习记录"),
        h("span", { className: "ds-badge" }, "RECORDS"),
        h("div", { className: "ds-spacer" }),
        h(
          "div",
          { className: "ds-range", role: "group", "aria-label": "统计范围" },
          [7, 30, 90].map((value) => h("button", {
            key: value,
            type: "button",
            className: "ds-tab" + (days === value ? " is-active" : ""),
            "aria-pressed": days === value,
            onClick: () => setDays(value)
          }, `近 ${value} 天`))
        ),
        h("button", {
          className: "ds-btn ds-btn2",
          disabled: loading,
          onClick: () => {
            load(true);
            setMsg("已刷新");
          }
        }, loading ? "刷新中…" : "刷新")
      ),
      h(
        "p",
        { className: "ds-intro" },
        "「今日待复习」「复习完成率」「掌握趋势」是主指标：答错的题记入错题库并归类错因，重做时出同知识点变式题。学习时长来自页面心跳，仅作参考。可在右上角切换统计范围。"
      )
    ),
    err ? h("div", { className: "ds-err", role: "alert" }, err) : null,
    msg ? h("div", { className: "ds-msg", role: "status" }, msg) : null,
    loading && !data ? h("div", { className: "ds-card" }, h("div", { className: "ds-empty" }, "正在读取学习记录…")) : !data ? h("div", { className: "ds-card" }, h("div", { className: "ds-empty" }, "暂无可展示的学习数据。")) : h(
      "div",
      { className: "ds-col", style: { gap: "12px" } },
      h(
        "div",
        { className: "ds-today-entry" },
        h(
          "div",
          { className: "ds-today-entry-main" },
          h("div", { className: "ds-today-entry-kicker" }, "TODAY · 今日学习"),
          h("div", { className: "ds-today-entry-title" }, "把到期复习、错题和新内容一次做完"),
          h(
            "div",
            { className: "ds-today-entry-meta" },
            `今日已作答 ${todayBehavior?.actions ?? 0}/${todayGoal} 次 · 新词 ${todayBehavior?.newWords ?? 0} 个 · 正确率 ${todayBehavior?.accuracy ?? 0}% · 先回忆再看答案`
          ),
          h(
            "div",
            { className: "ds-today-pips" },
            Array.from({ length: 10 }, (_, i) => h("span", {
              key: i,
              className: "ds-today-pip" + (i < Math.min(10, Math.ceil((Number(todayBehavior?.actions) || 0) / 2)) ? " is-on" : "")
            }))
          )
        ),
        h("button", {
          type: "button",
          className: "ds-btn",
          onClick: () => setSessionOpen(true)
        }, "开始今日学习")
      ),
      taskGroups.length ? h(
        "div",
        { className: "ds-card ds-task-hub", style: { gap: "10px" } },
        h(
          "div",
          { className: "ds-row" },
          h("div", { className: "ds-card-title" }, "学习任务"),
          h("span", { className: "ds-hint" }, "所有模块的学习任务集中在这里 · 勾选后自动保存"),
          h("span", { className: "ds-spacer" }),
          h(
            "span",
            { className: "ds-badge" },
            `${taskGroups.reduce((sum, g) => sum + g.done, 0)}/${taskGroups.reduce((sum, g) => sum + g.total, 0)}`
          )
        ),
        h(
          "div",
          { className: "ds-task-subjects" },
          taskGroups.map((group) => h(
            "button",
            {
              key: group.id,
              type: "button",
              className: "ds-task-subject" + (activeTaskGroup?.id === group.id ? " is-active" : ""),
              onClick: () => setTaskSubject(group.id)
            },
            h("span", null, group.name),
            h("small", null, `${group.done}/${group.total}`)
          ))
        ),
        activeTaskGroup ? h(
          "div",
          { className: "ds-task-modules" },
          activeTaskGroup.modules.map((mod) => {
            const modDone = mod.tasks.filter((task) => task.done).length;
            const modTotal = mod.tasks.length;
            const modPercent = modTotal ? Math.round(modDone / modTotal * 100) : 0;
            return h(
              "div",
              { key: mod.id, className: "ds-task-module" },
              h(
                "div",
                { className: "ds-task-module-head" },
                h("span", { className: "ds-task-module-name" }, mod.name),
                h("span", { className: "ds-spacer" }),
                h("span", { className: "ds-task-module-num" }, `${modDone}/${modTotal}`)
              ),
              h("div", {
                className: "ds-math-task-progress",
                role: "progressbar",
                "aria-valuemin": 0,
                "aria-valuemax": modTotal,
                "aria-valuenow": modDone
              }, h("i", {
                className: modDone === modTotal ? "is-done" : "",
                style: { width: `${modPercent}%` }
              })),
              h(
                "div",
                { className: "ds-task-list" },
                mod.tasks.map((task) => h(
                  "label",
                  {
                    key: task.id,
                    className: "ds-check ds-task-item" + (task.done ? " is-done" : "")
                  },
                  h("input", {
                    type: "checkbox",
                    checked: !!task.done,
                    onChange: () => toggleRecordTask(activeTaskGroup.id, mod.id, task)
                  }),
                  h("span", { className: task.done ? "is-done" : "" }, task.title)
                ))
              )
            );
          })
        ) : null
      ) : null,
      h(
        "div",
        { className: "ds-card", style: { gap: "12px" } },
        h(
          "div",
          { className: "ds-row" },
          h("div", { className: "ds-card-title" }, "复习队列"),
          h("span", { className: "ds-spacer" }),
          h("span", { className: "ds-hint" }, "答错的题记入错题库，重做时出同知识点变式题")
        ),
        h(
          "div",
          { className: "ds-rev-row" },
          h("span", { className: "ds-rev-num" }, String(review?.dueTotal ?? 0), h("small", null, " 项待复习")),
          h("span", { className: "ds-hint" }, `词 ${review?.dueByKind?.word ?? 0} · 题 ${review?.dueByKind?.question ?? 0}`)
        ),
        h(
          "div",
          { className: "ds-rev-bar" },
          h("i", { style: { width: `${Math.min(100, Number(review?.completionRate ?? 100))}%` } })
        ),
        h(
          "span",
          { className: "ds-hint" },
          `今日已复习 ${review?.reviewDone ?? 0} 项 · 复习完成率 ${review?.completionRate ?? 100}%`
        ),
        h(
          "div",
          { className: "ds-rev-row" },
          h("span", { className: "ds-rev-num" }, String(review?.unresolvedMistakes ?? 0), h("small", null, " 个待解决错题")),
          mistakeChips.length ? h(
            "div",
            { className: "ds-rev-types" },
            mistakeChips.map(([type, count]) => h("span", {
              key: type,
              className: "ds-rev-chip" + (type !== "unclassified" ? " is-warn" : "")
            }, `${MISTAKE_TYPE_LABELS[type] || type} × ${count}`))
          ) : h("span", { className: "ds-hint" }, "暂无待解决的错题"),
          h(
            "span",
            { className: "ds-hint" },
            `已掌握 ${review?.masteredWords ?? 0} 词 · 学习中 ${review?.learningWords ?? 0} 词`
          )
        ),
        reviewTrend.length ? h(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: "6px" } },
          h("span", { className: "ds-hint" }, "掌握趋势 · 近 7 日作答正确率"),
          h(
            "div",
            { className: "ds-rev-trend" },
            reviewTrend.map((point, i) => h(
              "div",
              {
                key: point.day,
                className: "ds-rev-trend-col" + (i === reviewTrend.length - 1 ? " is-today" : ""),
                title: `${point.day} · 作答 ${point.answered} 次 · 正确率 ${point.accuracy}%`
              },
              h(
                "div",
                { className: "ds-rev-trend-bar" },
                h("i", { style: { height: `${Math.max(4, Math.min(100, point.accuracy))}%` } })
              ),
              h("span", null, String(point.day).slice(5))
            ))
          )
        ) : null
      ),
      exam408Stats ? h(
        "div",
        { className: "ds-card", style: { gap: "12px" } },
        h(
          "div",
          { className: "ds-row" },
          h("div", { className: "ds-card-title" }, "考研 408 · 知识库与学习情况"),
          h(
            "span",
            { className: "ds-hint" },
            `${exam408Stats.loaded_chapters ?? 0}/${exam408Stats.chapters ?? 0} 章已录入正文 · ${exam408Stats.knowledge ?? 0} 个知识点`
          )
        ),
        h(
          "div",
          { className: "ds-stat-cards" },
          [
            ["已掌握知识点", exam408Progress?.mastered ?? 0, "#16a34a"],
            ["学习中", exam408Progress?.learning ?? 0, "#5b8cff"],
            ["累计作答", exam408Progress?.attempts ?? 0, "#8b5cf6"],
            ["待复习错题", exam408Progress?.unresolved_mistakes ?? 0, "#d97706"]
          ].map(([label, value, accent]) => h(
            "div",
            {
              key: label,
              className: "ds-stat-card",
              style: { "--ds-accent": accent }
            },
            h("b", null, String(value)),
            h("span", null, label)
          ))
        )
      ) : null,
      h(
        "div",
        { className: "ds-stat-cards" },
        statCards.map((item) => h(
          "div",
          {
            key: item.label,
            className: "ds-stat-card",
            style: { "--ds-accent": item.accent }
          },
          h("b", null, item.value, item.suffix ? h("small", null, item.suffix) : null),
          h("span", null, item.label),
          h("em", null, item.sub)
        ))
      ),
      h(
        "div",
        { className: "ds-rec-row" },
        h(
          "div",
          { className: "ds-card", style: { gap: "8px" } },
          h(
            "div",
            { className: "ds-row" },
            h("div", { className: "ds-card-title" }, "学习时长趋势"),
            h("span", { className: "ds-spacer" }),
            topDay && topDay.minutes > 0 ? h(
              "span",
              { className: "ds-hint" },
              `最活跃 ${String(topDay.day).slice(5)} · ${topDay.minutes} 分钟`
            ) : null
          ),
          h(TrendChart, { list: series.list }),
          h(
            "div",
            { className: "ds-trend-foot" },
            h("span", { className: "ds-trend-avg" }, h("i"), `日均 ${avgMinutes} 分钟`),
            h("span", null, `近 ${series.days} 天共学习 ${fmtMinutesText(series.totalMinutes * 60)}`)
          )
        ),
        activity ? h(
          "div",
          { className: "ds-card ds-activity" },
          h(
            "div",
            { className: "ds-activity-top" },
            h(
              "div",
              null,
              h("div", { className: "ds-activity-kicker" }, "今日学习"),
              h(
                "div",
                { className: "ds-activity-num" },
                h(
                  "b",
                  null,
                  activity.today.seconds > 0 && activity.today.minutes === 0 ? "不足 1" : activity.today.minutes
                ),
                h("span", null, "分钟"),
                h(
                  "span",
                  { className: "ds-activity-goal" },
                  activity.today.goalReached ? `已达成 ${activity.goalMin} 分钟目标` : `目标 ${activity.goalMin} 分钟`
                )
              )
            ),
            h(
              "div",
              {
                className: "ds-activity-streak" + (activity.streak.todayActive ? " is-on" : ""),
                title: `最佳连续 ${activity.streak.best} 天`
              },
              h("b", null, activity.streak.current),
              h("span", null, "天连续")
            )
          ),
          h(
            "div",
            { className: "ds-activity-bar" },
            h("div", {
              className: "ds-activity-fill" + (activity.today.goalReached ? " is-done" : ""),
              style: { width: activity.today.percent + "%" }
            })
          ),
          h(
            "div",
            { className: "ds-activity-week" },
            week7.map((item) => h(
              "div",
              {
                key: item.day,
                className: "ds-activity-day" + (item.day === activity.today.day ? " is-today" : "") + (item.seconds > 0 || item.events > 0 ? "" : " is-empty"),
                title: `${item.day} · ${item.minutes} 分钟 · ${item.events} 次记录`
              },
              h(
                "div",
                { className: "ds-activity-col" },
                h("span", {
                  style: {
                    height: Math.max(8, Math.round((Number(item.seconds) || 0) / weekPeak * 100)) + "%"
                  }
                })
              ),
              h(
                "span",
                { className: "ds-activity-label" },
                item.day === activity.today.day ? "今天" : weekLabel(item.day)
              )
            ))
          ),
          h(
            "div",
            { className: "ds-activity-last" },
            h(
              "div",
              { className: "ds-activity-last-title" },
              h("span", { className: "ds-hint" }, "上次学习"),
              h(
                "b",
                null,
                lastSub && lastMod ? `${lastSub.name} · ${lastMod.name}${lastAct.title ? " · " + lastAct.title : ""}` : `近 ${activity.month.days} 天完成 ${activity.month.minutes} 分钟`
              )
            ),
            lastSub && lastMod ? h("button", {
              type: "button",
              className: "ds-btn",
              onClick: () => onContinue && onContinue(lastSub.id, lastMod.id)
            }, "继续学习") : h(
              "span",
              { className: "ds-activity-foot" },
              `近 ${activity.month.days} 天 ${activity.month.activeDays} 天有学习`
            )
          )
        ) : null
      ),
      h(
        "div",
        { className: "ds-rec-row ds-rec-row-eq" },
        h(
          "div",
          { className: "ds-card" },
          h("div", { className: "ds-card-title" }, "科目时间分布"),
          subjectDist.length ? h(
            "div",
            { className: "ds-dist" },
            subjectDist.map((item) => h(
              "div",
              { key: item.id, className: "ds-dist-row", style: accentStyle(item.id) },
              h("span", { className: "ds-dist-name" }, item.name),
              h(
                "div",
                { className: "ds-dist-track" },
                h("div", { className: "ds-dist-fill", style: { width: Math.max(6, Math.round(item.seconds / distMax * 100)) + "%" } })
              ),
              h("span", { className: "ds-dist-num" }, fmtMinutesText(item.seconds))
            ))
          ) : h("div", { className: "ds-empty" }, "这个范围里还没有学习时长记录，进入「学习模块」开始学习吧。")
        ),
        h(
          "div",
          { className: "ds-card" },
          h("div", { className: "ds-card-title" }, "科目完成度"),
          subjects.length ? h(
            "div",
            { className: "ds-donuts" },
            subjects.map((subject, index) => {
              const percent = subject.stats.taskTotal ? Math.round(subject.stats.taskDone / subject.stats.taskTotal * 100) : 0;
              return h(
                "div",
                {
                  key: subject.id,
                  className: "ds-donut",
                  style: accentStyle(subject.id, index),
                  title: subject.description
                },
                h(Donut, { percent, size: 74 }),
                h(
                  "div",
                  { style: { minWidth: 0, maxWidth: "100%" } },
                  h("div", { className: "ds-donut-name" }, subject.name),
                  h(
                    "div",
                    { className: "ds-donut-sub" },
                    `${subject.stats.taskDone}/${subject.stats.taskTotal} 任务 · ${subject.stats.noteCount} 篇笔记`
                  )
                )
              );
            })
          ) : h("div", { className: "ds-empty" }, "还没有科目数据。")
        )
      ),
      h(
        "div",
        { className: "ds-rec-row ds-rec-row-eq" },
        h(
          "div",
          { className: "ds-card" },
          h("div", { className: "ds-card-title" }, "模块完成度排行"),
          moduleRanks.length ? h(
            "div",
            { className: "ds-rank" },
            moduleRanks.map((item) => h(
              "div",
              {
                key: `${item.subjectId}:${item.id}`,
                className: "ds-rank-row",
                style: accentStyle(item.id)
              },
              h("span", { className: "ds-rank-name" }, item.name, " ", h("small", null, item.subject)),
              h(
                "div",
                { className: "ds-rank-track" },
                h("div", {
                  className: "ds-rank-fill" + (item.percent >= 100 ? " is-done" : ""),
                  style: { width: Math.max(2, item.percent) + "%" }
                })
              ),
              h(
                "span",
                { className: "ds-rank-num" },
                `${item.percent}% · ${item.done}/${item.total}`
              )
            ))
          ) : h("div", { className: "ds-empty" }, "有任务进度的模块会出现在这里。")
        ),
        h(
          "div",
          { className: "ds-card" },
          h("div", { className: "ds-card-title" }, "打卡热力图"),
          h("div", { className: "ds-heat" }, heatCells),
          h(
            "div",
            { className: "ds-heat-foot" },
            "少",
            ["", " l1", " l2", " l3", " l4"].map((level) => h("span", { key: level || "l0", className: "ds-heat-cell" + level })),
            "多"
          )
        )
      ),
      h(
        "div",
        { className: "ds-card" },
        h("div", { className: "ds-card-title" }, "最近动态"),
        activity?.recent?.length ? h(
          "div",
          { className: "ds-feed" },
          activity.recent.map((item, index) => h(
            "div",
            {
              key: `${item.at}-${index}`,
              className: "ds-feed-item",
              style: accentStyle(item.module)
            },
            h("span", { className: "ds-feed-type" }, ACTIVITY_TYPE_LABEL[item.type] || item.type || "记录"),
            h(
              "span",
              { className: "ds-feed-title" },
              `${subjectNames[item.subject] || item.subject || "未知科目"} · ${item.module || "-"}` + (item.title ? ` · ${item.title}` : "") + (Number.isFinite(item.score) ? ` · ${item.score} 分` : "") + (item.status ? ` · ${statusLabel(item.status)}` : "")
            ),
            h(
              "span",
              { className: "ds-feed-time" },
              String(item.at || "").slice(5, 16).replace("T", " ")
            )
          ))
        ) : h("div", { className: "ds-empty" }, "最近没有学习动态，完成一次任务或练习后这里会出现记录。")
      )
    )
  );
}
var SETTINGS_NAV_GROUPS = [
  { id: "general", label: "通用", tone: "green", desc: "学习目标 · 记录统计 · 界面偏好" },
  { id: "login", label: "账号登录", tone: "blue", desc: "洛谷 · 蓝桥云课" },
  { id: "model", label: "AI 模型", tone: "purple", desc: "服务商与模型名称" },
  { id: "data", label: "数据存储", tone: "teal", desc: "笔记目录 · 磁盘占用" },
  { id: "about", label: "关于项目", tone: "orange", desc: "版本 · 恢复默认" }
];
var fmtBytes = (n) => {
  if (!Number.isFinite(n) || n <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  let v = n;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return (i === 0 || v >= 100 ? Math.round(v) : v.toFixed(1)) + " " + units[i];
};
function GlobalSettingsPage() {
  const [cfg, setCfg] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [version, setVersion] = useState("");
  const [usage, setUsage] = useState(null);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [uiTab, setUiTab] = useState(() => {
    try {
      const saved = localStorage.getItem(PANEL_TAB_KEY);
      return ["records", "mistakes", "modules", "settings"].includes(saved) ? saved : "records";
    } catch {
      return "records";
    }
  });
  const [uiRange, setUiRange] = useState(() => {
    try {
      const saved = Number(localStorage.getItem(RECORD_RANGE_KEY));
      return [7, 30, 90].includes(saved) ? saved : 30;
    } catch {
      return 30;
    }
  });
  const [activeSec, setActiveSec] = useState("general");
  const gotoSec = (id) => setActiveSec(id);
  const LOGIN_UI_SITES = [
    { id: "luogu", name: "洛谷" },
    { id: "lanqiao", name: "蓝桥云课" }
  ];
  const metaKey = (id) => "has" + id.charAt(0).toUpperCase() + id.slice(1) + "Cookie";
  const [siteMeta, setSiteMeta] = useState(null);
  const [cookieInputs, setCookieInputs] = useState({});
  const [loginJob, setLoginJob] = useState({ site: "", running: false, loggedIn: false, error: "", phase: "", message: "", qr: "" });
  const [loginBusy, setLoginBusy] = useState(false);
  const loginTimer = useRef(null);
  const refreshSiteMeta = useCallback(async () => {
    try {
      const data = await fetch(QAPI + "/bank/meta").then((r) => r.json());
      if (data && data.ok) setSiteMeta(data);
    } catch {
    }
  }, []);
  useEffect(() => {
    refreshSiteMeta();
    return () => {
      if (loginTimer.current) clearInterval(loginTimer.current);
    };
  }, [refreshSiteMeta]);
  const browserLogin = async (site) => {
    if (loginBusy || loginJob.running) return;
    setLoginBusy(true);
    setErr("");
    try {
      const start = await fetch(`${QAPI}/${site.id}/login`, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
        body: JSON.stringify({})
      }).then((r) => r.json());
      if (!start || !start.ok) throw new Error(start && start.error || "启动登录窗口失败");
      setLoginJob({ site: site.id, ...start.job });
      const finalJob = await new Promise((resolve) => {
        if (loginTimer.current) clearInterval(loginTimer.current);
        loginTimer.current = setInterval(async () => {
          try {
            const data = await fetch(`${QAPI}/${site.id}/login`).then((r) => r.json());
            const job = data && data.job;
            if (job) setLoginJob({ site: site.id, ...job });
            if (job && !job.running) {
              clearInterval(loginTimer.current);
              loginTimer.current = null;
              resolve(job);
            }
          } catch {
          }
        }, 1500);
      });
      await refreshSiteMeta();
      if (finalJob && finalJob.loggedIn) {
        setMsg(`✓ 浏览器登录成功，${site.name} Cookie 已自动保存`);
      } else if (finalJob && finalJob.error) {
        setErr(finalJob.error);
      } else {
        setErr(`${site.name}登录未完成，请重试或改用手动粘贴 Cookie`);
      }
    } catch (e) {
      setErr(String(e && e.message || e));
    } finally {
      setLoginBusy(false);
      setLoginJob({ site: "", running: false, loggedIn: false, error: "", phase: "", message: "", qr: "" });
    }
  };
  const saveSiteCookie = async (site) => {
    const cookie = String(cookieInputs[site.id] || "").trim();
    if (!cookie) {
      setErr(`请先粘贴${site.name} Cookie`);
      return;
    }
    setLoginBusy(true);
    setErr("");
    try {
      const data = await fetch(`${QAPI}/${site.id}/cookie`, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
        body: JSON.stringify({ cookie })
      }).then((r) => r.json());
      if (!data || !data.ok) throw new Error(data && data.error || "保存失败");
      setCookieInputs((prev) => ({ ...prev, [site.id]: "" }));
      await refreshSiteMeta();
      setMsg(`✓ ${site.name} Cookie 已保存`);
    } catch (e) {
      setErr(String(e && e.message || e));
    } finally {
      setLoginBusy(false);
    }
  };
  const clearSiteCookie = async (site) => {
    setLoginBusy(true);
    setErr("");
    try {
      const data = await fetch(`${QAPI}/${site.id}/cookie`, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
        body: JSON.stringify({ clear: true })
      }).then((r) => r.json());
      if (!data || !data.ok) throw new Error(data && data.error || "清除失败");
      await refreshSiteMeta();
      setMsg(`✓ ${site.name} Cookie 已清除`);
    } catch (e) {
      setErr(String(e && e.message || e));
    } finally {
      setLoginBusy(false);
    }
  };
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await jsonFetch(`${API}/settings`);
        if (!alive) return;
        setCfg(data.config);
        setSubjects(data.subjects || []);
        if (data.version) setVersion(data.version);
      } catch (e) {
        if (alive) setErr(`读取配置失败：${e.message}`);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    if (!msg) return void 0;
    const timer = setTimeout(() => setMsg(""), 2400);
    return () => clearTimeout(timer);
  }, [msg]);
  const patch = (value) => setCfg((prev) => ({ ...prev, ...value }));
  const patchUiTab = (value) => {
    setUiTab(value);
    try {
      localStorage.setItem(PANEL_TAB_KEY, value);
    } catch {
    }
    setMsg("界面偏好已保存到本地");
  };
  const patchUiRange = (value) => {
    setUiRange(value);
    try {
      localStorage.setItem(RECORD_RANGE_KEY, String(value));
    } catch {
    }
    setMsg("界面偏好已保存到本地");
  };
  const save = async () => {
    if (!cfg) return;
    setBusy("save");
    setErr("");
    setMsg("");
    try {
      const data = await jsonFetch(`${API}/settings`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ config: cfg })
      });
      setCfg(data.config);
      setSubjects(data.subjects || []);
      if (data.version) setVersion(data.version);
      setMsg("设置已保存");
    } catch (e) {
      setErr(`保存失败：${e.message}`);
    } finally {
      setBusy("");
    }
  };
  const reset = async () => {
    if (busy) return;
    let ok = true;
    try {
      if (typeof window !== "undefined" && typeof window.confirm === "function") {
        ok = window.confirm("恢复默认设置？默认科目、每日目标、心跳间隔、笔记目录和模型都会重置。");
      }
    } catch {
      ok = true;
    }
    if (!ok) return;
    setBusy("reset");
    setErr("");
    setMsg("");
    try {
      const data = await jsonFetch(`${API}/settings`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reset: true })
      });
      setCfg(data.config);
      setSubjects(data.subjects || []);
      if (data.version) setVersion(data.version);
      setMsg("已恢复默认设置");
    } catch (e) {
      setErr(`恢复默认失败：${e.message}`);
    } finally {
      setBusy("");
    }
  };
  const exportRecords = async () => {
    setBusy("export");
    setErr("");
    setMsg("");
    try {
      const data = await jsonFetch(`${API}/records?days=90`);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `dsh-study-records-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setMsg("学习记录已导出（近 90 天 JSON）");
    } catch (e) {
      setErr(`导出失败：${e.message}`);
    } finally {
      setBusy("");
    }
  };
  const loadUsage = useCallback(async () => {
    setBusy("usage");
    setErr("");
    try {
      const data = await jsonFetch(`${API}/settings/usage`);
      setUsage(data);
    } catch (e) {
      setErr(`读取数据占用失败：${e.message}`);
    }
  }, []);
  const setRow = (label, hint, control) => h(
    "div",
    { className: "ds-set-row" },
    h("div", { className: "ds-set-label" }, h("b", null, label), h("span", null, hint)),
    h("div", { className: "ds-set-control" }, control)
  );
  const setCard = (title, ...rows) => h(
    "div",
    { className: "ds-card ds-set-card" },
    title ? h("div", { className: "ds-card-title" }, title) : null,
    ...rows
  );
  const sectionDefs = cfg ? [
    {
      id: "login",
      label: "账号登录",
      hint: "登录态只保存在本机",
      view: setCard(
        "",
        ...LOGIN_UI_SITES.flatMap((site) => [
          setRow(
            `${site.name}账号`,
            site.id === "luogu" ? "推荐用浏览器登录：弹出洛谷登录窗口，登录成功后自动抓取 Cookie 并保存，窗口自动关闭；刷题工作台即可直连浏览洛谷完整题库" : "浏览器登录蓝桥云课，自动保存登录态；题库列表无需登录，登录后可在工作台直接打开蓝桥题面并保存草稿",
            h(
              "div",
              { style: { display: "flex", alignItems: "center", gap: "8px" } },
              h(
                "span",
                { className: "ds-hint" },
                siteMeta ? siteMeta[metaKey(site.id)] ? "已保存 Cookie ✓" : "未登录" : "…"
              ),
              h("button", {
                className: "ds-btn ds-btn2",
                disabled: loginBusy || loginJob.running,
                onClick: () => browserLogin(site)
              }, loginJob.running && loginJob.site === site.id ? "登录中…" : "浏览器登录")
            )
          ),
          setRow(
            `${site.name} Cookie`,
            site.id === "luogu" ? "不想开浏览器时手动粘贴：洛谷页面 → F12 → 网络 → 任一请求 → 请求标头 → 复制整串 Cookie（需含 __client_id）" : "手动粘贴蓝桥云课的 Cookie：页面 → F12 → 网络 → 任一请求 → 请求标头 → 复制整串 Cookie",
            h(
              "div",
              { style: { display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px" } },
              h("input", {
                className: "ds-input ds-wide",
                placeholder: siteMeta && siteMeta[metaKey(site.id)] ? "已保存（输入新值覆盖）" : `粘贴${site.name} Cookie`,
                value: cookieInputs[site.id] || "",
                onChange: (e) => setCookieInputs((prev) => ({ ...prev, [site.id]: e.target.value }))
              }),
              h(
                "div",
                { style: { display: "flex", gap: "8px" } },
                h("button", {
                  className: "ds-btn ds-btn2",
                  disabled: loginBusy || !String(cookieInputs[site.id] || "").trim(),
                  onClick: () => saveSiteCookie(site)
                }, "保存 Cookie"),
                siteMeta && siteMeta[metaKey(site.id)] ? h("button", { className: "ds-btn ds-btn2", disabled: loginBusy, onClick: () => clearSiteCookie(site) }, "清除") : null
              )
            )
          )
        ]),
        loginJob.running || loginJob.error ? h(
          "div",
          { className: loginJob.error ? "ds-err" : "ds-hint", style: { paddingLeft: "2px" } },
          loginJob.error || loginJob.message || "登录中…"
        ) : null,
        loginJob.running && loginJob.qr ? h(
          "div",
          { className: "ds-col", style: { alignItems: "center", gap: "6px", padding: "6px 0" } },
          h("img", {
            src: loginJob.qr,
            alt: "登录二维码",
            style: { width: "150px", height: "150px", borderRadius: "10px", border: "1px solid var(--ds-line)", background: "#fff" }
          }),
          h("span", { className: "ds-hint" }, "用手机 App 扫码登录（二维码来自登录页），登录成功后自动保存")
        ) : null
      )
    },
    {
      id: "general",
      label: "通用",
      hint: "学习目标 · 记录统计 · 界面偏好",
      view: [
        setCard(
          "学习目标",
          setRow(
            "默认科目",
            "打开学习模块页签时默认选中的科目",
            h("select", {
              className: "ds-select",
              value: cfg.defaultSubject || "",
              onChange: (e) => patch({ defaultSubject: e.target.value })
            }, subjects.map((s) => h("option", { key: s.id, value: s.id }, s.name)))
          ),
          setRow(
            "每日目标（分钟）",
            "用于学习记录页的打卡完成度与连续天数统计，不限制使用",
            h("input", {
              className: "ds-input ds-narrow",
              type: "number",
              min: 5,
              max: 480,
              step: 5,
              value: cfg.dailyGoalMin ?? 30,
              onChange: (e) => patch({ dailyGoalMin: e.target.value })
            })
          )
        ),
        setCard(
          "记录统计",
          setRow(
            "心跳上报间隔（秒）",
            "停留在学习页面时的计时上报频率，15–120 秒，间隔越小统计越精确",
            h("input", {
              className: "ds-input ds-narrow",
              type: "number",
              min: 15,
              max: 120,
              step: 5,
              value: cfg.activityPingSec ?? 30,
              onChange: (e) => patch({ activityPingSec: e.target.value })
            })
          ),
          setRow(
            "导出学习记录",
            "把近 90 天的时长序列、打卡与进度数据导出为 JSON 文件",
            h("button", {
              className: "ds-btn ds-btn2",
              disabled: !!busy,
              onClick: exportRecords
            }, busy === "export" ? "导出中…" : "导出 JSON")
          )
        ),
        setCard(
          "界面偏好",
          setRow(
            "默认打开页签",
            "打开智能学习面板时先显示哪个页面",
            h(
              "select",
              {
                className: "ds-select",
                value: uiTab,
                onChange: (e) => patchUiTab(e.target.value)
              },
              h("option", { value: "records" }, "学习记录"),
              h("option", { value: "modules" }, "学习模块"),
              h("option", { value: "settings" }, "设置")
            )
          ),
          setRow(
            "学习记录默认范围",
            "学习记录页初始的统计范围",
            h(
              "select",
              {
                className: "ds-select",
                value: uiRange,
                onChange: (e) => patchUiRange(Number(e.target.value))
              },
              h("option", { value: 7 }, "近 7 天"),
              h("option", { value: 30 }, "近 30 天"),
              h("option", { value: 90 }, "近 90 天")
            )
          )
        )
      ]
    },
    {
      id: "model",
      label: "AI 模型",
      hint: "预留给后续 AI 功能",
      view: setCard(
        "",
        setRow(
          "模型 provider",
          "模型服务商标识，与其它插件的模型路由保持一致",
          h("input", {
            className: "ds-input",
            value: cfg.model?.provider || "",
            onChange: (e) => patch({ model: { ...cfg.model || {}, provider: e.target.value } })
          })
        ),
        setRow(
          "模型名称",
          "预留给「AI 生成学习计划 / 批改」等后续功能，当前框架不主动调用",
          h("input", {
            className: "ds-input",
            value: cfg.model?.model || "",
            onChange: (e) => patch({ model: { ...cfg.model || {}, model: e.target.value } })
          })
        )
      )
    },
    {
      id: "data",
      label: "数据存储",
      hint: "全部数据只保存在本机，不会上传",
      view: [
        setCard(
          "笔记存储",
          setRow(
            "笔记根目录",
            "留空 = ~/.dsh/study/notebooks；目录下按「科目 / 模块 / 日期-标题.md」存放，保存后新笔记写入新目录",
            h("input", {
              className: "ds-input ds-wide",
              placeholder: "~/.dsh/study/notebooks",
              value: cfg.notebookDir || "",
              onChange: (e) => patch({ notebookDir: e.target.value })
            })
          )
        ),
        setCard(
          "数据目录",
          setRow(
            "本机数据占用",
            "列出各数据目录的磁盘占用；所有数据只保存在本机，不会上传到任何服务器",
            h("button", {
              className: "ds-btn ds-btn2",
              disabled: !!busy,
              onClick: loadUsage
            }, busy === "usage" ? "统计中…" : usage ? "重新统计" : "统计占用")
          ),
          usage && usage.items ? usage.items.map((item) => setRow(
            item.label,
            item.desc,
            h(
              "span",
              { className: "ds-hint", style: { textAlign: "right" } },
              item.exists ? fmtBytes(item.bytes) : "尚未创建",
              h("br", null),
              h("code", null, item.path)
            )
          )) : [setRow(
            "尚未统计",
            "点右上「统计占用」按钮，列出学习数据、笔记、题库缓存等目录的大小",
            h("span", { className: "ds-hint" }, "—")
          )],
          usage ? setRow("合计占用", "以上目录的总大小", h("b", null, fmtBytes(usage.totalBytes))) : null
        )
      ]
    },
    {
      id: "about",
      label: "关于项目",
      hint: "版本与恢复默认",
      view: setCard(
        "",
        setRow(
          "版本",
          "dsh-study 智能学习系统当前版本",
          h("span", { className: "ds-hint" }, version ? `v${version}` : "…")
        ),
        setRow(
          "数据说明",
          "所有学习数据、笔记、题库缓存与登录态都只保存在本机 ~/.dsh/ 目录，不会上传到任何服务器",
          h("span", { className: "ds-hint" }, "本机存储")
        ),
        setRow(
          "恢复默认设置",
          "默认科目、每日目标、心跳间隔、笔记目录和模型都会重置",
          h("button", {
            className: "ds-btn ds-btn2",
            disabled: !!busy,
            onClick: reset
          }, busy === "reset" ? "恢复中…" : "恢复默认")
        )
      )
    }
  ] : [];
  const activeSection = sectionDefs.find((item) => item.id === activeSec) || sectionDefs[0] || null;
  return h(
    "div",
    { className: "ds" },
    h(
      "div",
      { className: "ds-hero" },
      h(
        "div",
        { className: "ds-hero-head" },
        h("h2", { className: "ds-title" }, "设置"),
        h("span", { className: "ds-badge" }, "SETTINGS"),
        version ? h("span", { className: "ds-hint" }, `v${version}`) : null,
        h("div", { className: "ds-spacer" }),
        h(
          "button",
          { className: "ds-btn ds-btn2", onClick: save, disabled: !!busy },
          busy === "save" ? "保存中…" : "保存设置"
        )
      ),
      h(
        "p",
        { className: "ds-intro" },
        "项目设置：学习目标、站点账号、AI 模型与数据存储集中管理。左侧按分类切换，每个分类是独立界面；数据类设置修改后点右上角保存，界面偏好即时生效；所有数据只保存在本机。"
      )
    ),
    err ? h("div", { className: "ds-err", role: "alert" }, err) : null,
    msg ? h("div", { className: "ds-msg", role: "status" }, msg) : null,
    !cfg ? h("div", { className: "ds-card" }, h("div", { className: "ds-empty" }, "读取中…")) : h(
      "div",
      { className: "ds-set-layout" },
      // 左侧导航：5 个扁平大项，彩点 + 名称 + 灰色说明小字，层级一目了然
      h(
        "nav",
        { className: "ds-set-nav", "aria-label": "设置分类" },
        h("div", { className: "ds-set-nav-title" }, "设置"),
        SETTINGS_NAV_GROUPS.map((group) => h(
          "button",
          {
            key: group.id,
            type: "button",
            className: `ds-set-nav-item tone-${group.tone}` + (activeSec === group.id ? " is-active" : ""),
            "aria-current": activeSec === group.id ? "true" : void 0,
            onClick: () => gotoSec(group.id)
          },
          h("i", { "aria-hidden": "true" }),
          h(
            "span",
            { className: "ds-set-nav-main" },
            h("span", { className: "ds-set-nav-label" }, group.label),
            h("span", { className: "ds-set-nav-desc" }, group.desc)
          )
        ))
      ),
      // 右侧：只渲染当前分组的独立设置界面
      h(
        "div",
        { className: "ds-col", style: { gap: "10px", minWidth: 0 } },
        h(
          "div",
          { className: "ds-set-section" },
          h(
            "div",
            { className: "ds-set-sec-head" },
            h("h3", { className: "ds-set-sec-title" }, activeSection.label),
            h("span", { className: "ds-spacer" }),
            h("span", { className: "ds-hint" }, activeSection.hint)
          ),
          activeSection.view
        ),
        h(
          "div",
          { className: "ds-row", style: { padding: "4px 2px 0" } },
          h(
            "button",
            { className: "ds-btn", onClick: save, disabled: !!busy },
            busy === "save" ? "保存中…" : "保存设置"
          ),
          h("span", { className: "ds-spacer" }),
          h("span", { className: "ds-hint" }, "数据类设置修改后需点击保存；界面偏好即时生效")
        )
      )
    )
  );
}
function StudyPanel() {
  useStyleOnce();
  const [home, setHome] = useState(null);
  const [subjectId, setSubjectId] = useState("");
  const [overview, setOverview] = useState(null);
  const [view, setView] = useState("subjects");
  const [moduleId, setModuleId] = useState("");
  const [notes, setNotes] = useState([]);
  const [note, setNote] = useState(null);
  const [loadingHome, setLoadingHome] = useState(true);
  const [loadingSubject, setLoadingSubject] = useState(false);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [panelTab, setPanelTab] = useState(() => {
    try {
      const saved = localStorage.getItem(PANEL_TAB_KEY);
      return ["records", "modules", "settings"].includes(saved) ? saved : "records";
    } catch {
      return "records";
    }
  });
  const panelTabRef = useRef(panelTab);
  useEffect(() => {
    panelTabRef.current = panelTab;
    try {
      localStorage.setItem(PANEL_TAB_KEY, panelTab);
    } catch {
    }
  }, [panelTab]);
  const PANEL_TABS = [
    { id: "records", label: "学习记录" },
    { id: "modules", label: "学习模块" },
    { id: "settings", label: "设置" }
  ];
  const tabBar = h(
    "div",
    { className: "ds-tabs", role: "tablist", "aria-label": "智能学习" },
    PANEL_TABS.map((item) => h("button", {
      key: item.id,
      type: "button",
      role: "tab",
      className: "ds-tab" + (panelTab === item.id ? " is-active" : ""),
      "aria-selected": panelTab === item.id,
      onClick: () => setPanelTab(item.id)
    }, item.label))
  );
  const loadHome = useCallback(async (silent) => {
    if (!silent) setLoadingHome(true);
    try {
      const data = await jsonFetch(`${API}/home`);
      setHome(data);
    } catch (e) {
      setErr(`读取科目失败：${e.message}`);
    } finally {
      if (!silent) setLoadingHome(false);
    }
  }, []);
  useEffect(() => {
    loadHome();
  }, [loadHome]);
  const activityCtx = useRef({ subject: "", module: "" });
  const activityLast = useRef(Date.now());
  useEffect(() => {
    activityCtx.current = { subject: subjectId, module: moduleId };
    activityLast.current = Date.now();
  }, [subjectId, moduleId]);
  useEffect(() => {
    if (typeof document === "undefined") return void 0;
    const ping = () => {
      const now = Date.now();
      const ctx = activityCtx.current;
      const seconds = Math.round((now - activityLast.current) / 1e3);
      activityLast.current = now;
      if (document.visibilityState !== "visible" || panelTabRef.current !== "modules" || !ctx.subject) return;
      const pingSec = Math.max(15, Math.min(120, Math.round(Number(home?.pingSec) || 30)));
      if (seconds < 5 || seconds > pingSec * 3) return;
      jsonFetch(`${API}/activity/ping`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ subject: ctx.subject, module: ctx.module, seconds })
      }).then((data) => {
        if (data?.activity) setHome((prev) => prev ? { ...prev, activity: data.activity } : prev);
      }).catch(() => {
      });
    };
    const reset = () => {
      activityLast.current = Date.now();
    };
    const intervalMs = Math.max(15, Math.min(120, Math.round(Number(home?.pingSec) || 30))) * 1e3;
    const timer = setInterval(ping, intervalMs);
    document.addEventListener("visibilitychange", reset);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", reset);
    };
  }, [home?.pingSec]);
  useEffect(() => {
    if (!msg) return void 0;
    const timer = setTimeout(() => setMsg(""), 2400);
    return () => clearTimeout(timer);
  }, [msg]);
  const fetchOverview = useCallback(async () => {
    const data = await jsonFetch(`${API}/overview?subject=${encodeURIComponent(subjectId)}`);
    setOverview(data);
    return data;
  }, [subjectId]);
  useEffect(() => {
    if (!subjectId) {
      setOverview(null);
      return;
    }
    let alive = true;
    setLoadingSubject(true);
    setErr("");
    fetchOverview().catch((e) => {
      if (alive) setErr(`读取学习数据失败：${e.message}`);
    }).finally(() => {
      if (alive) setLoadingSubject(false);
    });
    return () => {
      alive = false;
    };
  }, [subjectId, fetchOverview]);
  const enterSubject = (id) => {
    setSubjectId(id);
    setView("subject");
    setModuleId("");
    setNotes([]);
    setNote(null);
    setErr("");
    setMsg("");
  };
  const goHome = () => {
    setView("subjects");
    setSubjectId("");
    setOverview(null);
    setModuleId("");
    setNotes([]);
    setNote(null);
    setErr("");
    setMsg("");
    loadHome(true);
  };
  const backToSubject = () => {
    setView("subject");
    setModuleId("");
    setNotes([]);
    setNote(null);
    setErr("");
    setMsg("");
  };
  const SELF_LOADING_MODULES = /* @__PURE__ */ new Set([
    "vocabulary",
    "grammar",
    "listening",
    "reading",
    "papers",
    "writing",
    "translation",
    "competition",
    "higher-math",
    "linear-algebra",
    "xi-gai",
    "programming"
  ]);
  const openModule = async (id, subjectOverride) => {
    const sid = String(subjectOverride || subjectId || "");
    setModuleId(id);
    setView("module");
    setNote(null);
    setNotes([]);
    setErr("");
    setMsg("");
    if (SELF_LOADING_MODULES.has(id) || C_MODULE_TAB[id] || CPP_MODULE_TAB[id] || PY_MODULE_TAB[id] || JAVA_MODULE_TAB[id] || GO_MODULE_TAB[id] || MYSQL_MODULE_TAB[id] || HTML_MODULE_TAB[id] || CSS_MODULE_TAB[id]) return;
    setBusy("notes");
    try {
      const data = await jsonFetch(
        `${API}/notes?subject=${encodeURIComponent(sid)}&module=${encodeURIComponent(id)}`
      );
      setNotes(data.notes || []);
    } catch (e) {
      setErr(`读取笔记失败：${e.message}`);
    } finally {
      setBusy("");
    }
  };
  const continueTo = (sid, mid) => {
    setPanelTab("modules");
    setSubjectId(String(sid || ""));
    setView("module");
    setModuleId(String(mid || ""));
    setNotes([]);
    setNote(null);
    setErr("");
    setMsg("");
    openModule(String(mid || ""), String(sid || ""));
  };
  const openNote = async (name) => {
    setBusy("note");
    setErr("");
    try {
      const data = await jsonFetch(
        `${API}/note?subject=${encodeURIComponent(subjectId)}&module=${encodeURIComponent(moduleId)}&name=${encodeURIComponent(name)}`
      );
      setNote(data.note);
    } catch (e) {
      setErr(`读取笔记失败：${e.message}`);
    } finally {
      setBusy("");
    }
  };
  const refresh = async () => {
    if (busy) return;
    if (view === "subjects") {
      await loadHome(true);
      setMsg("已刷新");
      return;
    }
    if (view === "subject") {
      setBusy("refresh");
      setErr("");
      try {
        await fetchOverview();
        setMsg("已刷新");
      } catch (e) {
        setErr(`刷新失败：${e.message}`);
      } finally {
        setBusy("");
      }
    }
  };
  const activeSubject = home?.subjects?.find((item) => item.id === subjectId) || overview?.subject || null;
  const activeModule = overview?.modules?.find((item) => item.id === moduleId) || PROGRAMMING_LANG_BY_ID.get(moduleId) || null;
  const modulePercent = (item) => {
    const totalTasks = Number(item?.progress?.total) || 0;
    const done = Number(item?.progress?.done) || 0;
    return totalTasks ? Math.round(done / totalTasks * 100) : 0;
  };
  const heroAccent = activeModule ? accentStyle(activeModule.id) : accentStyle(activeSubject?.id || "", 0);
  if (panelTab === "records") {
    return h(
      "div",
      { className: "ds-panel" },
      h("div", { className: "ds-panel-inner" }, tabBar, h(RecordsPage, { onContinue: continueTo }))
    );
  }
  if (panelTab === "settings") {
    return h(
      "div",
      { className: "ds-panel" },
      h("div", { className: "ds-panel-inner" }, tabBar, h(GlobalSettingsPage))
    );
  }
  if (view === "subjects") {
    return h(
      "div",
      { className: "ds-panel" },
      h(
        "div",
        { className: "ds-panel-inner" },
        tabBar,
        h(
          "div",
          { className: "ds-hero", style: accentStyle("", 0) },
          h("span", { className: "ds-hero-mark", "aria-hidden": "true" }, "学"),
          h("div", { className: "ds-hero-kicker" }, "STUDY CENTER"),
          h(
            "div",
            { className: "ds-hero-head" },
            h("h1", { className: "ds-title" }, "学习模块"),
            h("span", { className: "ds-badge" }, "MODULES"),
            h("div", { className: "ds-spacer" }),
            h(
              "button",
              { className: "ds-btn ds-btn2", onClick: refresh, disabled: !!busy || loadingHome },
              loadingHome ? "刷新中…" : "刷新"
            )
          ),
          h(
            "p",
            { className: "ds-intro" },
            "按科目组织学习内容。先选科目，再进模块：词汇模块提供四级 / 六级词库，其它模块用于任务清单和学习笔记。学习数据与图表在「学习记录」页查看。"
          )
        ),
        err ? h("div", { className: "ds-err", role: "alert" }, err) : null,
        msg ? h("div", { className: "ds-msg", role: "status" }, msg) : null,
        loadingHome && !home ? h("div", { className: "ds-card" }, h("div", { className: "ds-empty" }, "正在读取科目…")) : home?.subjects?.length ? h(
          "div",
          { className: "ds-subjects" },
          home.subjects.map((subject, index) => {
            const percent = subject.stats.taskTotal ? Math.round(subject.stats.taskDone / subject.stats.taskTotal * 100) : 0;
            return h(
              "button",
              {
                key: subject.id,
                type: "button",
                className: "ds-subject",
                style: accentStyle(subject.id, index),
                onClick: () => enterSubject(subject.id),
                title: subject.description
              },
              h(
                "div",
                { className: "ds-subject-head" },
                h("span", { className: "ds-badge-big" }, subject.badge),
                h("span", { className: "ds-subject-name" }, subject.name),
                h("span", { className: "ds-spacer" }),
                h(
                  "span",
                  { className: "ds-badge" },
                  subject.stats.moduleCount ? `${subject.stats.moduleCount} 个模块` : "内容建设中"
                )
              ),
              h("div", { className: "ds-subject-desc" }, subject.description),
              subject.modules.length ? h(
                "div",
                { className: "ds-subject-mods" },
                subject.modules.map((item) => h("span", { key: item.id, className: "ds-mini" }, item.name))
              ) : h(
                "div",
                { className: "ds-subject-mods" },
                h("span", { className: "ds-mini" }, "模块规划中")
              ),
              h(
                "div",
                { className: "ds-subject-stats" },
                h("span", null, "笔记 ", h("b", null, subject.stats.noteCount), " 篇"),
                h("span", null, "任务 ", h("b", null, `${subject.stats.taskDone}/${subject.stats.taskTotal}`))
              ),
              h(
                "div",
                { className: "ds-subject-foot" },
                subject.stats.taskTotal ? h(
                  "div",
                  { className: "ds-progress ds-subject-bar" },
                  h("div", {
                    className: "ds-progress-fill" + (percent >= 100 ? " is-done" : ""),
                    style: { width: percent + "%" }
                  })
                ) : h(
                  "span",
                  { className: "ds-hint" },
                  subject.stats.moduleCount ? "按模块推进学习" : "内容建设中"
                ),
                h(
                  "span",
                  { className: "ds-subject-arrow" },
                  !subject.stats.moduleCount ? "敬请期待" : subject.stats.taskTotal ? `${percent}% · 进入学习 →` : "进入学习 →"
                )
              )
            );
          })
        ) : h("div", { className: "ds-card" }, h("div", { className: "ds-empty" }, "没有可展示的科目。"))
      )
    );
  }
  const widePanel = view === "module" && (moduleId === "higher-math" || moduleId === "linear-algebra" || moduleId === "xi-gai");
  const fullPanel = view === "module" && moduleId === "competition";
  return h(
    "div",
    { className: "ds-panel" },
    h(
      "div",
      { className: "ds-panel-inner" + (widePanel ? " is-wide" : "") + (fullPanel ? " ds-full" : ""), style: heroAccent },
      tabBar,
      h(
        "div",
        { className: "ds-crumb" },
        h("button", { type: "button", className: "ds-crumb-btn", onClick: goHome }, "全部科目"),
        h("span", null, "/"),
        view === "module" ? h("button", { type: "button", className: "ds-crumb-btn", onClick: backToSubject }, activeSubject?.name || subjectId) : h("span", null, activeSubject?.name || subjectId),
        view === "module" && activeModule ? h("span", null, "/") : null,
        view === "module" && activeModule ? h("span", null, activeModule.name) : null
      ),
      // 大标题横幅只留在科目页；进入具体模块后不再展示 MODULE 横幅，
      // 面包屑（全部科目 / 科目 / 模块）保留用于返回导航。
      view === "subject" ? h(
        "div",
        { className: "ds-hero", style: heroAccent },
        h(
          "span",
          { className: "ds-hero-mark", "aria-hidden": "true" },
          activeModule?.short || activeSubject?.badge || "学"
        ),
        h("div", { className: "ds-hero-kicker" }, "SUBJECT"),
        h(
          "div",
          { className: "ds-hero-head" },
          h("h1", { className: "ds-title" }, activeSubject?.name || "学习"),
          activeSubject?.badge ? h("span", { className: "ds-badge" }, activeSubject.badge) : null,
          h("div", { className: "ds-spacer" }),
          h(
            "button",
            { className: "ds-btn ds-btn2", onClick: refresh, disabled: !!busy || loadingSubject },
            busy === "refresh" ? "刷新中…" : "刷新"
          )
        ),
        h(
          "p",
          { className: "ds-intro" },
          activeSubject?.description || "选择一个模块开始学习。"
        )
      ) : null,
      err ? h("div", { className: "ds-err", role: "alert" }, err) : null,
      msg ? h("div", { className: "ds-msg", role: "status" }, msg) : null,
      loadingSubject && !overview ? h("div", { className: "ds-card" }, h("div", { className: "ds-empty" }, "正在读取学习数据…")) : !overview ? h("div", { className: "ds-card" }, h("div", { className: "ds-empty" }, "还没有可展示的学习数据。")) : view === "subject" ? h(
        "div",
        { className: "ds-col" },
        h(
          "div",
          { className: "ds-stats" },
          h("span", { className: "ds-stat" }, "模块 ", h("b", null, overview.modules.length)),
          h("span", { className: "ds-stat" }, "笔记 ", h("b", null, overview.totals.notes)),
          h(
            "span",
            { className: "ds-stat" },
            "任务完成 ",
            h("b", null, `${overview.totals.done}/${overview.totals.tasks}`)
          ),
          h("span", { className: "ds-stat" }, "总完成度 ", h(
            "b",
            null,
            `${overview.totals.tasks ? Math.round(overview.totals.done / overview.totals.tasks * 100) : 0}%`
          ))
        ),
        overview.modules.length ? h("div", { className: "ds-hint" }, "点任意模块进入学习；词汇模块内置四 / 六级词库，阅读模块内置四级 / 六级 / 考研题库，编程语言模块内置 C / C++ / Python / Java / Go / MySQL / HTML / CSS 八门语言（进入后选择语言，各含系统学习、题目与速查三个子模块），高等数学、线性代数与习概模块内置系统学习知识库。") : null,
        overview.modules.length === 0 ? h(
          "div",
          { className: "ds-card" },
          h(
            "div",
            { className: "ds-empty" },
            "这个科目的学习内容还在建设中，后续会在这里展示模块。"
          )
        ) : h(
          "div",
          { className: "ds-grid" },
          overview.modules.map((item, index) => {
            const percent = modulePercent(item);
            return h(
              "button",
              {
                key: item.id,
                type: "button",
                className: "ds-module",
                style: accentStyle(item.id, index),
                onClick: () => openModule(item.id),
                title: item.intro
              },
              h(
                "div",
                { className: "ds-module-head" },
                h("span", { className: "ds-badge-big" }, item.short),
                h("span", { className: "ds-module-name" }, item.name),
                h("span", { className: "ds-spacer" }),
                h(
                  "span",
                  { className: "ds-count" },
                  item.id === "vocabulary" ? "词库" : item.id === "grammar" ? "语法库" : item.id === "listening" ? "听力库" : item.id === "speaking" ? "口语库" : item.id === "reading" ? "阅读库" : item.id === "papers" ? "套题库" : item.id === "writing" ? "写作库" : item.id === "translation" ? "翻译库" : item.id === "competition" ? "刷题" : item.id === "higher-math" || item.id === "linear-algebra" || item.id === "xi-gai" ? "系统学习" : item.id === "programming" ? "8 门语言" : `${item.noteCount} 篇`
                )
              ),
              h("div", { className: "ds-module-intro" }, item.intro),
              item.id === "vocabulary" ? h("div", { className: "ds-hint" }, "四级核心 + 六级大纲 · 美音 / 英音") : item.id === "grammar" ? h("div", { className: "ds-hint" }, "时态 / 规则 / 例句 / 易错点") : item.id === "listening" ? h("div", { className: "ds-hint" }, "VOA 真人原声 / 原文 / 译文 / 理解题") : item.id === "speaking" ? h("div", { className: "ds-hint" }, "话题卡 / 表达框架 / 示范回答 / 复盘笔记") : item.id === "reading" ? h("div", { className: "ds-hint" }, "四级 / 六级 / 考研 · 多题型阅读") : item.id === "papers" ? h("div", { className: "ds-hint" }, "四级 / 六级 / 考研 · 整卷计时") : item.id === "writing" ? h("div", { className: "ds-hint" }, "提纲 / 模板 / 范文 / 草稿 / 自评分") : item.id === "translation" ? h("div", { className: "ds-hint" }, "中文原文 / 参考译文 / 逐句拆解") : item.id === "competition" ? h("div", { className: "ds-hint" }, "按网站难度自动挑题 · AI 写学习笔记") : item.id === "programming" ? h("div", { className: "ds-hint" }, "C / C++ / Python / Java / Go / MySQL / HTML / CSS · 进入后选择语言") : item.id === "higher-math" ? h("div", { className: "ds-hint" }, "系统学习 · 独立习题库 · 公式速查") : item.id === "linear-algebra" ? h("div", { className: "ds-hint" }, "系统学习 · 习题库 · 知识框架 / 考点") : item.id === "xi-gai" ? h("div", { className: "ds-hint" }, "导论 + 17 章 · 核心表述 / 材料分析") : h(
                "div",
                { className: "ds-module-foot" },
                h(
                  "div",
                  { className: "ds-progress", style: { flex: 1 } },
                  h("div", {
                    className: "ds-progress-fill" + (item.progress.done >= item.progress.total && item.progress.total ? " is-done" : ""),
                    style: { width: percent + "%" }
                  })
                ),
                h("span", { className: "ds-module-pct" }, `${percent}%`)
              ),
              h(
                "div",
                { className: "ds-meta" },
                item.id === "vocabulary" ? "进入词库学习 →" : item.id === "grammar" ? "进入语法库 →" : item.id === "listening" ? "进入听力库 →" : item.id === "speaking" ? "进入口语库 →" : item.id === "reading" ? "进入阅读库 →" : item.id === "papers" ? "进入套题库 →" : item.id === "writing" ? "进入写作库 →" : item.id === "translation" ? "进入翻译库 →" : item.id === "competition" ? "进入竞赛刷题 →" : item.id === "programming" ? "选择编程语言 →" : item.id === "higher-math" ? "进入高等数学学习 →" : item.id === "linear-algebra" ? "进入线性代数学习 →" : item.id === "xi-gai" ? "进入习概学习 →" : `任务 ${item.progress.done} / ${item.progress.total}`
              )
            );
          })
        )
      ) : moduleId === "vocabulary" ? h(VocabularyPanel) : moduleId === "grammar" ? h(GrammarPanel) : moduleId === "listening" ? h("div", { className: "ds-col" }, h(ListeningPanel), h(MistakeReviewCard, { moduleId: "listening" })) : moduleId === "speaking" ? h(SpeakingPanel) : moduleId === "reading" ? h("div", { className: "ds-col" }, h(ReadingPanel), h(MistakeReviewCard, { moduleId: "reading" })) : moduleId === "papers" ? h("div", { className: "ds-col" }, h(PapersPanel), h(MistakeReviewCard, { moduleId: "papers" })) : moduleId === "writing" ? h(WritingPanel) : moduleId === "translation" ? h(TranslationPanel) : moduleId === "competition" ? h(QuestionPanel) : moduleId === "higher-math" ? h(HigherMathPanel) : moduleId === "linear-algebra" ? h(LinearAlgebraPanel) : moduleId === "xi-gai" ? h(XiGaiPanel) : moduleId === "exam408" ? h(Exam408Panel) : moduleId === "programming" ? h(ProgrammingLanguagePanel, { key: moduleId, onOpen: openModule }) : CSS_MODULE_TAB[moduleId] ? h(CssLanguagePanel, { key: moduleId, moduleId }) : HTML_MODULE_TAB[moduleId] ? h(HtmlLanguagePanel, { key: moduleId, moduleId }) : MYSQL_MODULE_TAB[moduleId] ? h(MysqlLanguagePanel, { key: moduleId, moduleId }) : GO_MODULE_TAB[moduleId] ? h(GoLanguagePanel, { key: moduleId, moduleId }) : JAVA_MODULE_TAB[moduleId] ? h(JavaLanguagePanel, { key: moduleId, moduleId }) : PY_MODULE_TAB[moduleId] ? h(PyLanguagePanel, { key: moduleId, moduleId }) : CPP_MODULE_TAB[moduleId] ? h(CppLanguagePanel, { key: moduleId, moduleId }) : C_MODULE_TAB[moduleId] ? h(CLanguagePanel, { key: moduleId, moduleId }) : activeModule ? h(
        "div",
        { className: "ds-card ds-detail" },
        h(
          "div",
          { className: "ds-detail-head" },
          h("h3", { className: "ds-detail-title" }, `${activeModule.name} · 学习框架`),
          h("span", { className: "ds-badge" }, `完成度 ${modulePercent(activeModule)}%`),
          h("span", { className: "ds-spacer" }),
          h("button", { className: "ds-btn3", onClick: backToSubject }, "返回模块")
        ),
        activeModule.goals?.length ? h(
          "div",
          { className: "ds-goals" },
          h("div", { className: "ds-label", style: { marginBottom: "2px" } }, "阶段目标"),
          activeModule.goals.map((goal, index) => h("div", { key: index, className: "ds-goal" }, goal))
        ) : null,
        h(
          "div",
          { className: "ds-note-card" },
          h(
            "div",
            { className: "ds-row" },
            h("div", { className: "ds-card-title" }, `学习笔记（${notes.length}）`),
            h("span", { className: "ds-spacer" }),
            h("span", { className: "ds-hint" }, busy === "notes" ? "读取中…" : "")
          ),
          notes.length ? h(
            "div",
            { className: "ds-notes" },
            notes.map((item) => h(
              "button",
              {
                key: item.name,
                type: "button",
                className: "ds-note" + (note?.name === item.name ? " is-active" : ""),
                onClick: () => openNote(item.name),
                title: item.name
              },
              h("span", { className: "ds-note-title" }, item.title || item.name),
              h("span", { className: "ds-meta" }, fmtTime(item.updatedAt))
            ))
          ) : h(
            "div",
            { className: "ds-empty" },
            "这个模块还没有笔记。可以让 AI 通过 tools/study.mjs 写入，或把 Markdown 放进模块目录。"
          ),
          note ? h(
            "div",
            { className: "ds-note-view" },
            h(
              "div",
              { className: "ds-row" },
              h("span", { className: "ds-note-title", style: { fontWeight: 600 } }, note.title || note.name),
              h("span", { className: "ds-spacer" }),
              h(CopyButton, { text: note.content || "", label: "复制笔记" }),
              h("button", { className: "ds-btn3", onClick: () => setNote(null) }, "关闭")
            ),
            h("pre", { className: "ds-pre" }, note.content || "")
          ) : null
        )
      ) : h("div", { className: "ds-card" }, h("div", { className: "ds-empty" }, "模块不存在。"))
    )
  );
}
function StudyIcon() {
  return h(
    "svg",
    {
      width: 24,
      height: 24,
      viewBox: "0 0 24 24",
      fill: "none",
      "aria-hidden": "true",
      focusable: "false"
    },
    h("path", {
      d: "M4 5.5C6.7 4.4 9.3 4.4 12 5.5C14.7 4.4 17.3 4.4 20 5.5V18.5C17.3 17.4 14.7 17.4 12 18.5C9.3 17.4 6.7 17.4 4 18.5V5.5Z",
      stroke: "currentColor",
      strokeWidth: 1.7,
      strokeLinejoin: "round"
    }),
    h("path", { d: "M12 5.5V18.5", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" }),
    h("path", { d: "M7 9H9.5M7 12H9.5M14.5 9H17M14.5 12H17", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" })
  );
}
function apply(ctx) {
  ctx.effect(() => ctx.slots.inject("settings.section", () => ctx.slots.register(
    { name: "settings.section", id: "study", order: 8, label: () => "学习" },
    StudySettings
  )));
  ctx.effect(() => ctx.slots.inject("sidebar.panellist", () => ctx.slots.register(
    { name: "sidebar.panellist", id: "dsh-study", order: 34, label: () => "智能学习" },
    StudyIcon
  )));
  ctx.effect(() => ctx.slots.inject("main", () => ctx.slots.register({ name: "main", key: "dsh-study" }, StudyPanel)));
}
var inject = ["slots"];
var __test = {
  nbTokenizeLine,
  nbHighlight,
  nbTokenizePythonLine,
  nbHighlightPython,
  nbHighlightJava,
  nbFilterProblems,
  ideTokenize,
  CodeEditor,
  CodePlayground
};

    return module.exports
  },
})
