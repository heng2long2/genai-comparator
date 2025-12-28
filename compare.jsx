import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Sparkles,
  Search,
  FileText,
  Brain,
  Code2,
  ShieldAlert,
  Users,
  Workflow,
  Link as LinkIcon,
  ArrowRight,
  Wand2,
  MessageCircle,
  Palette,
  Image as ImageIcon,
  PenTool,
  Layers,
  Box,
  Zap,
  Github,
  Slack,
  Globe,
} from "lucide-react";

/**
 * Updated UX per request:
 * 1) Archetype (職業需求) 選完 → 上方只用一條「AI 橫條」呈現平台（推薦上色、非推薦灰色但仍可點）。
 * 2) 右側/下方：點到某個 AI 才展開「優劣與用途」+「該情境的生態圈串接圖」。
 * 3) 串接圖不再是 AI ↔ AI，而是：該 AI 在該情境下可以接哪些外部工具（Canva/Midjourney/Notion…）。
 * 4) Compare 不再用很大的表格；改成小卡＋精簡指標條。
 * 5) 各 Tab 內容會「只顯示推薦工具的建議」；非推薦的說明不會出現（但橫條仍可點）。
 */

const iconFor = {
  GPT: Sparkles,
  Gemini: Brain,
  Grok: MessageCircle,
  NotebookLM: FileText,
  Claude: ShieldAlert,
  Perplexity: Search,
};

const platforms = [
  {
    id: "GPT",
    name: "GPT (ChatGPT)",
    vendor: "OpenAI",
    tagline: "通用型的『工作室』：寫、想、做、整合工具。",
    personality: ["靈活", "全能", "迭代型", "多工具協作"],
    bestFor: [
      "產品/策略梳理、提案、簡報、寫作與改稿",
      "程式協作：從設計到除錯",
      "多步推理＋工具流程（資料、文件、程式）",
      "創意生成（文案/腳本/點子）",
    ],
    watchOut: [
      "若不要求引用來源，內容可能更像『推理+常識』而非『可驗證研究』",
      "工具鏈做很深時，需明確規格與驗收條件",
    ],
    jobFit: [
      { role: "產品經理 / 策略顧問", score: 92 },
      { role: "內容/品牌企劃", score: 90 },
      { role: "軟體工程 / 資料分析", score: 88 },
      { role: "研究助理（需你提供資料）", score: 82 },
    ],
    axes: { reasoning: 88, coding: 90, research: 78, creativity: 92, ecosystem: 86 },
    superpowers: [
      { label: "多任務產出", desc: "同時做『思考/寫作/排版/程式/流程』。", icon: Workflow },
      { label: "迭代與改稿", desc: "把模糊需求逐步變成可交付的產物。", icon: Wand2 },
      { label: "工具協作", desc: "把『資料→結論→文件/簡報』串起來。", icon: LinkIcon },
    ],
    limits: [
      { label: "引用與可追溯性", desc: "要 research 時建議搭配 Perplexity/NotebookLM 做『來源』。" },
      { label: "需求不清時的漂移", desc: "請用 checklist / acceptance criteria 壓住範圍。" },
    ],
  },
  {
    id: "Gemini",
    name: "Gemini",
    vendor: "Google",
    tagline: "Google 生態系的『多模態助理』：文件、雲端、影像/影音友好。",
    personality: ["系統型", "多模態", "效率導向", "雲端整合"],
    bestFor: [
      "Google Workspace 工作流（Docs/Sheets/Drive）",
      "影像/文件理解與摘要",
      "大規模資訊整理（搭配 Drive/Sheets）",
      "跨裝置使用（手機/瀏覽器/Workspace）",
    ],
    watchOut: [
      "在非常主觀的創意語氣上，可能需要更強的風格提示",
      "若要高度客製化的工作室式流程，常需要你做更細的操作分工",
    ],
    jobFit: [
      { role: "行銷/營運（Google 工具重度）", score: 90 },
      { role: "數據/報表（Sheets 流程）", score: 86 },
      { role: "教育/學習整理", score: 84 },
      { role: "工程協作", score: 80 },
    ],
    axes: { reasoning: 84, coding: 80, research: 80, creativity: 82, ecosystem: 94 },
    superpowers: [
      { label: "Workspace 原生鏈接", desc: "Drive/Docs/Sheets/連結資產流轉。", icon: LinkIcon },
      { label: "多模態理解", desc: "看圖、讀文件、整理表格更順。", icon: Brain },
      { label: "生態系覆蓋", desc: "跨裝置/帳號整合成本低。", icon: Users },
    ],
    limits: [
      { label: "風格一致性", desc: "要像『品牌聲音』，需更嚴格的 style guide 提示。" },
      { label: "極深的產品化輸出", desc: "偏『助理』，若要『產線』需你補更多流程規格。" },
    ],
  },
  {
    id: "Grok",
    name: "Grok",
    vendor: "xAI",
    tagline: "偏『即時世界』與社群語境：快、直白、帶點鋒芒。",
    personality: ["即時感", "直白", "社群語境", "探索型"],
    bestFor: [
      "追最新話題/趨勢（尤其在 X 生態）",
      "快速腦暴與反駁角度",
      "寫更口語、更有梗的版本",
      "即時搜尋/工具型問答",
    ],
    watchOut: [
      "若你的目標是『穩健、保守、可交付』，需要你再做一次整理與驗證",
      "社群語氣很強：正式文件需轉寫",
    ],
    jobFit: [
      { role: "社群編輯 / 趨勢研究", score: 90 },
      { role: "公關 / 快速危機回應草案", score: 84 },
      { role: "創意短文/段子", score: 82 },
      { role: "深度研究", score: 72 },
    ],
    axes: { reasoning: 80, coding: 78, research: 76, creativity: 86, ecosystem: 78 },
    superpowers: [
      { label: "即時性", desc: "更貼近當下事件與社群語境。", icon: Search },
      { label: "反向思考", desc: "擅長給反駁點、不同立場。", icon: ArrowRight },
      { label: "語氣有個性", desc: "更敢講、節奏更快。", icon: MessageCircle },
    ],
    limits: [
      { label: "文件級交付", desc: "提案/合約/規格需再『收斂』一次。" },
      { label: "可驗證研究", desc: "要做『有來源』的研究，建議串 Perplexity/NotebookLM。" },
    ],
  },
  {
    id: "NotebookLM",
    name: "NotebookLM",
    vendor: "Google",
    tagline: "你的『資料本體』思考夥伴：以你給的 sources 為中心。",
    personality: ["讀書會型", "資料導向", "可追溯", "筆記整理"],
    bestFor: [
      "把 PDF/網址/文件變成可問答的『個人知識庫』",
      "讀論文/報告：萃取重點、對照、整理引用",
      "把一堆來源變成大綱、摘要、Q&A",
      "團隊共用資料包（研究/提案/內訓）",
    ],
    watchOut: ["你給的 sources 品質 = 產出品質", "偏『你的資料』，不是萬能百科"],
    jobFit: [
      { role: "研究/學術/寫作（資料堆）", score: 94 },
      { role: "PM/顧問（需求訪談、簡報資料）", score: 88 },
      { role: "法務/合規（文件比對）", score: 84 },
      { role: "創意腦暴", score: 72 },
    ],
    axes: { reasoning: 82, coding: 66, research: 94, creativity: 74, ecosystem: 92 },
    superpowers: [
      { label: "以來源為中心", desc: "把你的 PDF/網址變成可問答的知識庫。", icon: FileText },
      { label: "可追溯", desc: "適合做『研究型』產出與整理。", icon: ShieldAlert },
      { label: "深度整理", desc: "從多來源萃取一致觀點/差異。", icon: Brain },
    ],
    limits: [
      { label: "創意爆發", desc: "可以，但不如 GPT/Claude 那麼『劇本級』。" },
      { label: "程式協作", desc: "更像資料工具，不是 coding 夥伴的主場。" },
    ],
  },
  {
    id: "Claude",
    name: "Claude",
    vendor: "Anthropic",
    tagline: "偏『條理與長文』：寫得乾淨、結構好、保守穩健。",
    personality: ["理性", "溫和", "長文結構", "規範感"],
    bestFor: [
      "長文寫作：提案、報告、論述、流程文件",
      "把混亂內容『整理成可交付文件』",
      "語氣一致、條理清晰的改稿",
      "需要更審慎的表達（合規/風險敏感）",
    ],
    watchOut: [
      "若要很『瘋』的創意或強烈戲劇張力，可能需要你加更多刺激/限制",
      "對於非常工具鏈/自動化的流程，取決於你用的平台能力",
    ],
    jobFit: [
      { role: "寫作者 / 編輯 / 企劃", score: 92 },
      { role: "政策/研究寫作（結構）", score: 88 },
      { role: "法務/合規文案（表述）", score: 86 },
      { role: "工程協作", score: 80 },
    ],
    axes: { reasoning: 86, coding: 82, research: 78, creativity: 84, ecosystem: 76 },
    superpowers: [
      { label: "文件收斂", desc: "把雜訊收斂成結構好的內容。", icon: Workflow },
      { label: "語氣穩健", desc: "適合正式、保守、少踩雷。", icon: ShieldAlert },
      { label: "長文能力", desc: "大篇幅的論述與敘事更順。", icon: FileText },
    ],
    limits: [
      { label: "即時搜尋", desc: "若要『最新』，建議串 Perplexity。" },
      { label: "超戲劇創意", desc: "能做，但常需要你更強的風格約束與參考。" },
    ],
  },
  {
    id: "Perplexity",
    name: "Perplexity",
    vendor: "Perplexity",
    tagline: "『帶引用的即時研究』：答案＋來源，像研究助理＋搜尋引擎。",
    personality: ["研究助理", "查證型", "快問快答", "引用優先"],
    bestFor: [
      "查最新資訊、整理來源並附 citations",
      "做 market scan / competitor scan",
      "把『一堆網頁』變成可讀的摘要",
      "為其他模型提供『可驗證素材包』",
    ],
    watchOut: ["對話創意與深度寫作不是主場", "來源品質不一：你要有『來源判讀』習慣"],
    jobFit: [
      { role: "研究/分析 / 競品調研", score: 94 },
      { role: "新聞/趨勢整理", score: 90 },
      { role: "PM/顧問（資料佐證）", score: 88 },
      { role: "創意寫作", score: 70 },
    ],
    axes: { reasoning: 78, coding: 72, research: 96, creativity: 74, ecosystem: 82 },
    superpowers: [
      { label: "即時網頁研究", desc: "把『搜尋→彙整→引用』一次完成。", icon: Search },
      { label: "可驗證", desc: "答案背後有來源，方便你二次檢查。", icon: ShieldAlert },
      { label: "快節奏", desc: "適合一堆小問題連發。", icon: ArrowRight },
    ],
    limits: [
      { label: "深度創作", desc: "要做品牌語氣/劇本，建議把素材丟給 GPT/Claude。" },
      { label: "結論整合", desc: "你仍需要把來源整理成『你的觀點與決策』。" },
    ],
  },
];

// ---- Archetypes (from your survey) ----
// NOTE: These are tuned to match the roles seen in your table screenshot.
const archetypes = [
  {
    id: "mkt",
    name: "行銷／社群／內容創作",
    prompt: "我需要快速產出腳本、文案、視覺提案，並能反覆調整風格。",
    recommended: ["GPT", "Gemini", "Grok"],
  },
  {
    id: "bd",
    name: "業務／BD／客戶關係",
    prompt: "我需要把資訊整理成話術與方案，並建立可複用的跟進流程。",
    recommended: ["GPT", "Gemini", "Claude"],
  },
  {
    id: "freelance",
    name: "自由接案／創業",
    prompt: "我需要把工具『串成流程』，把產出落地成可交付的成果。",
    recommended: ["GPT", "Perplexity", "Gemini"],
  },
  {
    id: "pm",
    name: "產品經理／專案管理",
    prompt: "我需要把混亂收斂成規格、拆解、Roadmap 與跨部門溝通文件。",
    recommended: ["Claude", "GPT", "NotebookLM"],
  },
  {
    id: "edu_research",
    name: "醫療／教育／研究",
    prompt: "我需要可追溯、有來源的整理，並能把多份資料彙整成結論。",
    recommended: ["NotebookLM", "Perplexity", "Claude"],
  },
  {
    id: "realestate",
    name: "房地產／在地服務",
    prompt: "我需要把區域資訊、物件比較、客戶需求快速整理成可說明的方案。",
    recommended: ["GPT", "Perplexity", "Gemini"],
  },
];

// ---- Contextual (Archetype-specific) advice overrides ----
// This is the key fix you asked for: same AI, different job context -> different "best for" & "watch out".
const contextualAdvice = {
  mkt: {
    GPT: {
      bestFor: [
        "腳本與內容系列化：第1篇→第10篇的節奏與轉場",
        "品牌語氣改寫（同內容做3種聲線）",
        "活動/貼文/短影音多版本快速迭代",
      ],
      watchOut: [
        "容易產出『安全但平庸』：一定要給品牌 tone / 禁用詞 / 參考範例",
        "要避免每篇都像『AI 生成』：加上你的經驗細節與個人觀點",
      ],
    },
    Gemini: {
      bestFor: [
        "Drive/Docs/Sheets 協作：把素材、版本、排程整理起來",
        "圖片/文件摘要，快速抓重點做內容輸入",
      ],
      watchOut: [
        "創意語氣偏中性：需要更明確的 style guide 才會像『品牌本人』",
      ],
    },
    Grok: {
      bestFor: [
        "趨勢與社群語境：快速生角度/標題/回應語氣",
        "反向觀點：幫你找『會被吐槽的點』",
      ],
      watchOut: [
        "語氣可能太衝：正式發佈前要降躁/轉寫",
        "不適合直接當品牌定調：用來『腦暴』再交給 GPT/Claude 收斂",
      ],
    },
  },
  bd: {
    GPT: {
      bestFor: [
        "客戶需求整理→方案：把訪談轉成提案結構",
        "話術演練：同一產品做3種客戶類型版本",
        "跟進訊息模板（但保留人味）",
      ],
      watchOut: [
        "不要直接複製貼上給客戶：一定要『轉成自己的話』",
        "避免過度承諾：請它產出『可說/不可說』清單",
      ],
    },
    Gemini: {
      bestFor: [
        "把客戶資料/進度用 Sheets 建成可追蹤的 CRM",
        "會議紀錄/信件摘要：快速抓 action items",
      ],
      watchOut: ["如果資料來源沒整理好，輸出會變得散：先把欄位與格式定義好"],
    },
    Claude: {
      bestFor: [
        "正式提案文案：結構清楚、語氣穩健",
        "風險敏感場景的措辭（合約/報價/條款說明）",
      ],
      watchOut: ["太『乾淨』可能少了臨場銷售力：需要你加上案例與證據"],
    },
  },
  freelance: {
    GPT: {
      bestFor: [
        "一人公司 SOP：把任務拆步驟、做 checklist",
        "提案/報價/合約草稿的第一版",
      ],
      watchOut: [
        "如果沒有流程驗收點，會變成一直問一直改：請它先給『驗收標準』",
      ],
    },
    Perplexity: {
      bestFor: [
        "競品/市場掃描：快速蒐集資料與來源",
        "把外部資訊整理成『可引用素材包』供你寫提案",
      ],
      watchOut: ["來源品質不一：要學會判讀與二次確認"],
    },
    Gemini: {
      bestFor: [
        "把檔案、素材、版本管理在 Drive/Sheets",
        "協作與交付：把輸出落地成文件/表格",
      ],
      watchOut: ["不要期待它幫你做決策：用它做整理與追蹤"],
    },
  },
  pm: {
    Claude: {
      bestFor: [
        "規格/PRD/流程文件：條理與可讀性強",
        "把討論收斂成決策紀錄與風險列表",
      ],
      watchOut: ["容易寫得像『教科書』：要強迫它輸出『取捨與理由』"],
    },
    GPT: {
      bestFor: [
        "拆解需求→任務→里程碑：把模糊變成可執行",
        "跨部門溝通稿：同一內容做工程/設計/老闆版本",
      ],
      watchOut: ["需要你提供約束（時程/資源/優先級），否則會建議得太理想"],
    },
    NotebookLM: {
      bestFor: [
        "把多份會議紀錄/研究/文件變成可查詢的專案知識庫",
        "快速找『之前怎麼決定的』與引用來源",
      ],
      watchOut: ["輸入文件品質決定產出：先整理 source 再問"],
    },
  },
  edu_research: {
    NotebookLM: {
      bestFor: [
        "以來源為中心的閱讀：論文/報告重點萃取",
        "把多份資料做對照、整理成引用導向的摘要",
      ],
      watchOut: ["sources 給錯或不完整，結論會跟著偏"],
    },
    Perplexity: {
      bestFor: [
        "查最新研究/政策/統計：帶引用來源",
        "快速做 literature/market scan 的素材整理",
      ],
      watchOut: ["把它當『搜尋＋整理』，不是最後的論述作者"],
    },
    Claude: {
      bestFor: [
        "長文論述：把研究結果寫成可讀的段落與章節",
        "把雜訊收斂成結構（摘要/研究動機/方法/討論）",
      ],
      watchOut: ["要避免『寫得很像』但其實沒證據：請它標註需要引用的位置"],
    },
  },
  realestate: {
    GPT: {
      bestFor: [
        "把客戶需求轉成『看房條件』與提案話術",
        "物件比較表的欄位設計（通勤/學區/機能/預算）",
      ],
      watchOut: ["區域/價格/法規細節不能用臆測：需要你提供資料或串 Perplexity 查證"],
    },
    Perplexity: {
      bestFor: [
        "查區域資訊、政策、公共建設與新聞（附來源）",
        "把資訊整理成『可對客戶解釋』的要點",
      ],
      watchOut: ["不同來源可能互相矛盾：要做交叉驗證"],
    },
    Gemini: {
      bestFor: [
        "Drive 資料夾管理：物件照片/文件/比較表",
        "把看房紀錄與客戶清單做成 Sheets",
      ],
      watchOut: ["創意不是重點：主要用它做『整理與管理』"],
    },
  },
};

function applyContext(p, archetypeId) {
  const o = contextualAdvice?.[archetypeId]?.[p.id];
  if (!o) return p;
  return {
    ...p,
    bestFor: o.bestFor || p.bestFor,
    watchOut: o.watchOut || p.watchOut,
    tagline: o.tagline || p.tagline,
  };
}

const palette = {
  GPT: "from-fuchsia-500/20 to-purple-500/20",
  Gemini: "from-sky-500/20 to-emerald-500/20",
  Grok: "from-amber-500/20 to-rose-500/20",
  NotebookLM: "from-indigo-500/20 to-cyan-500/20",
  Claude: "from-slate-500/20 to-stone-500/20",
  Perplexity: "from-green-500/20 to-teal-500/20",
};

function clamp(n) {
  return Math.max(0, Math.min(100, n));
}

function AxisBar({ label, value }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{label}</span>
        <span className="tabular-nums">{clamp(value)}%</span>
      </div>
      <Progress value={clamp(value)} />
    </div>
  );
}

function Chip({ children }) {
  return (
    <span className="inline-flex items-center rounded-full border px-2 py-1 text-xs text-muted-foreground">
      {children}
    </span>
  );
}

function MiniScore({ label, score }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border bg-background/40 px-3 py-2">
      <div className="text-sm">{label}</div>
      <div className="text-sm tabular-nums text-muted-foreground">{score}%</div>
    </div>
  );
}

function AIRail({ selected, onSelect, recommendedSet }) {
  return (
    <div className="rounded-2xl border bg-background/60 p-2">
      <div className="flex flex-wrap gap-2">
        {platforms.map((p) => {
          const isRec = recommendedSet.has(p.id);
          const isSel = p.id === selected;
          const Icon = iconFor[p.id] || Sparkles;
          return (
            <button
              key={p.id}
              onClick={() => onSelect(p.id)}
              className={
                "group relative inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm transition focus:outline-none " +
                (isSel ? "ring-2 ring-primary/40" : "hover:ring-1 hover:ring-primary/20")
              }
            >
              <span
                className={
                  "absolute inset-0 -z-10 rounded-full bg-gradient-to-br opacity-80 " +
                  (isRec ? palette[p.id] : "from-muted/20 to-muted/10")
                }
              />
              <Icon className={"h-4 w-4 " + (isRec ? "" : "opacity-50")} />
              <span className={isRec ? "" : "text-muted-foreground"}>{p.id}</span>
              {isRec && <Badge className="ml-1" variant="secondary">推薦</Badge>}
            </button>
          );
        })}
      </div>
      <div className="mt-2 text-xs text-muted-foreground">
        橫條只標示「情境推薦」的上色；灰色也可點（用來對比或探索）。
      </div>
    </div>
  );
}

// ---- Ecosystem Graph (AI → External Tools) ----

const extTools = {
  Canva: { id: "Canva", icon: Palette },
  Midjourney: { id: "Midjourney", icon: ImageIcon },
  Figma: { id: "Figma", icon: PenTool },  Notion: { id: "Notion", icon: FileText },
  GoogleDrive: { id: "Google Drive", icon: Layers },
  Zapier: { id: "Zapier", icon: Zap },
  Slack: { id: "Slack", icon: Slack },
  GitHub: { id: "GitHub", icon: Github },
  Web: { id: "Web", icon: Globe },
  Docs: { id: "Docs/Slides", icon: FileText },
  Assets: { id: "Brand Assets", icon: Box },
};

// For each archetype, define what external tools the selected AI often plugs into.
// You can fine-tune this mapping later.
const ecosystemByArchetype = {
  // 行銷／社群／內容創作
  mkt: {
    GPT: ["Canva", "Midjourney", "Figma", "Assets", "Notion", "Docs"],
    Gemini: ["GoogleDrive", "Docs", "Canva", "Slack"],
    Grok: ["Web", "Slack", "Notion"],
    Claude: ["Docs", "Notion", "Canva"],
    Perplexity: ["Web", "Docs", "Notion"],
    NotebookLM: ["Docs", "Notion", "GoogleDrive"],
  },
  // 業務／BD／客戶關係
  bd: {
    GPT: ["Docs", "Notion", "Slack"],
    Gemini: ["GoogleDrive", "Docs", "Slack"],
    Claude: ["Docs", "Notion"],
    Perplexity: ["Web", "Docs"],
    Grok: ["Web", "Slack"],
    NotebookLM: ["Docs", "Notion", "GoogleDrive"],
  },
  // 自由接案／創業
  freelance: {
    GPT: ["Docs", "Notion", "Canva", "Zapier", "Slack"],
    Perplexity: ["Web", "Docs", "Notion"],
    Gemini: ["GoogleDrive", "Docs", "Canva", "Slack"],
    Claude: ["Docs", "Notion"],
    Grok: ["Web"],
    NotebookLM: ["Docs", "Notion"],
  },
  // 產品經理／專案管理
  pm: {
    Claude: ["Docs", "Notion", "Slack"],
    GPT: ["Docs", "Notion", "Slack", "GitHub"],
    NotebookLM: ["GoogleDrive", "Docs", "Notion"],
    Gemini: ["GoogleDrive", "Docs", "Slack"],
    Perplexity: ["Web", "Docs"],
    Grok: ["Web"],
  },
  // 醫療／教育／研究
  edu_research: {
    NotebookLM: ["GoogleDrive", "Docs", "Notion"],
    Perplexity: ["Web", "Docs", "Notion"],
    Claude: ["Docs", "Notion"],
    GPT: ["Docs", "Notion"],
    Gemini: ["GoogleDrive", "Docs"],
    Grok: ["Web"],
  },
  // 房地產／在地服務
  realestate: {
    GPT: ["Docs", "Notion", "Canva"],
    Perplexity: ["Web", "Docs", "Notion"],
    Gemini: ["GoogleDrive", "Docs"],
    Claude: ["Docs"],
    Grok: ["Web"],
    NotebookLM: ["Docs", "Notion"],
  },
};

function EcosystemGraph({ archetypeId, selectedId, recommendedSet, show }) {
  const tools = useMemo(() => {
    const mapping = ecosystemByArchetype[archetypeId] || ecosystemByArchetype.founder;
    const list = mapping[selectedId] || [];
    // Ensure unique
    return Array.from(new Set(list));
  }, [archetypeId, selectedId]);

  const w = 620;
  const h = 260;

  const layout = useMemo(() => {
    // center AI node
    const center = { x: 150, y: 130 };
    const rightStartX = 370;
    const cols = 2;
    const rows = Math.max(1, Math.ceil(tools.length / cols));
    const gapY = 220 / rows;

    const ext = tools.map((key, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      return {
        key,
        x: rightStartX + col * 160,
        y: 30 + row * gapY,
      };
    });

    return { center, ext };
  }, [tools]);

  const isRec = recommendedSet.has(selectedId);
  const IconAI = iconFor[selectedId] || Sparkles;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-base">生態圈串接（依情境切換）</CardTitle>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>顯示</span>
            <Switch checked={show} onCheckedChange={() => {}} disabled />
          </div>
        </div>
        <div className="text-xs text-muted-foreground">
          現在是「{archetypes.find((a) => a.id === archetypeId)?.name || "情境"}」：{selectedId} 會更常接這些工具。
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="relative rounded-2xl border bg-gradient-to-br from-background to-muted/30 p-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={archetypeId + selectedId}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="block w-full">
                <defs>
                  <linearGradient id="edge2" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="currentColor" stopOpacity="0.10" />
                    <stop offset="100%" stopColor="currentColor" stopOpacity="0.35" />
                  </linearGradient>
                </defs>

                {/* edges */}
                {tools.map((key, idx) => {
                  const t = layout.ext[idx];
                  return (
                    <motion.g key={key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 * idx }}>
                      <motion.line
                        x1={layout.center.x + 60}
                        y1={layout.center.y}
                        x2={t.x - 40}
                        y2={t.y}
                        stroke="url(#edge2)"
                        strokeWidth={2}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.6, ease: "easeInOut" }}
                      />
                      <motion.circle
                        cx={(layout.center.x + 60 + t.x - 40) / 2}
                        cy={(layout.center.y + t.y) / 2}
                        r={3}
                        fill="currentColor"
                        opacity={0.25}
                        animate={{ opacity: [0.18, 0.45, 0.18] }}
                        transition={{ duration: 1.8, repeat: Infinity }}
                      />
                    </motion.g>
                  );
                })}

                {/* AI node */}
                <motion.circle
                  cx={layout.center.x}
                  cy={layout.center.y}
                  r={40}
                  fill="currentColor"
                  opacity={isRec ? 0.14 : 0.08}
                />
                <motion.circle
                  cx={layout.center.x}
                  cy={layout.center.y}
                  r={30}
                  fill="currentColor"
                  opacity={isRec ? 0.20 : 0.12}
                />
                <foreignObject x={layout.center.x - 90} y={layout.center.y - 18} width={180} height={44}>
                  <div className="flex items-center justify-center">
                    <div className={"inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-2 text-xs shadow-sm backdrop-blur " + (isRec ? "ring-2 ring-primary/40" : "")}
                    >
                      <IconAI className="h-4 w-4" />
                      <span className="font-medium">{selectedId}</span>
                      {isRec ? <Badge variant="secondary">推薦</Badge> : <Badge variant="outline">探索</Badge>}
                    </div>
                  </div>
                </foreignObject>

                {/* External tool nodes */}
                {layout.ext.map((t, idx) => {
                  const meta = extTools[t.key] || { id: t.key, icon: Box };
                  const I = meta.icon || Box;
                  return (
                    <g key={t.key}>
                      <motion.circle cx={t.x} cy={t.y} r={22} fill="currentColor" opacity={0.10} />
                      <foreignObject x={t.x - 80} y={t.y - 16} width={160} height={40}>
                        <div className="flex items-center justify-center">
                          <div className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-2 text-xs shadow-sm backdrop-blur">
                            <I className="h-4 w-4" />
                            <span className="font-medium">{meta.id}</span>
                          </div>
                        </div>
                      </foreignObject>
                    </g>
                  );
                })}
              </svg>

              <div className="mt-3 grid gap-2 md:grid-cols-3">
                {tools.slice(0, 3).map((k) => {
                  const meta = extTools[k] || { id: k, icon: Box };
                  const I = meta.icon || Box;
                  return (
                    <div key={k} className="rounded-xl border bg-background/50 p-3">
                      <div className="flex items-center gap-2 text-xs font-medium">
                        <I className="h-4 w-4" />
                        {meta.id}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">可用來把輸出「落地」成可發布/可交付。</div>
                    </div>
                  );
                })}
                {tools.length === 0 && (
                  <div className="rounded-xl border bg-background/50 p-3 text-xs text-muted-foreground">
                    這個情境下，我還沒有替 {selectedId} 配到外部工具，你可以在 ecosystemByArchetype 裡加。
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
}

function CompareMini({ a, b }) {
  const axes = [
    { key: "reasoning", label: "推理" },
    { key: "coding", label: "程式" },
    { key: "research", label: "研究" },
    { key: "creativity", label: "創意" },
    { key: "ecosystem", label: "整合" },
  ];
  return (
    <div className="grid gap-3">
      {axes.map((ax) => {
        const av = a.axes[ax.key];
        const bv = b.axes[ax.key];
        const delta = av - bv;
        return (
          <div key={ax.key} className="rounded-2xl border bg-background/40 p-3">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium">{ax.label}</div>
              <div className="text-xs text-muted-foreground tabular-nums">
                {a.id} {av}% · {b.id} {bv}%
                <span className={"ml-2 " + (delta >= 0 ? "text-emerald-600" : "text-rose-600")}>
                  {delta >= 0 ? "+" : ""}
                  {delta}
                </span>
              </div>
            </div>
            <div className="mt-2 grid gap-2">
              <Progress value={clamp(av)} />
              <Progress value={clamp(bv)} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DetailPanel({ p }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{p.name} · 優劣與用途</CardTitle>
        <div className="text-xs text-muted-foreground">把它當成一個「角色」，你就更知道怎麼用。</div>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border bg-background/40 p-3">
            <div className="text-xs font-medium">最適合做</div>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {p.bestFor.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border bg-background/40 p-3">
            <div className="text-xs font-medium">要小心</div>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {p.watchOut.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border bg-background/40 p-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-medium">能力指標</div>
              <Badge variant="secondary" className="text-xs">0–100</Badge>
            </div>
            <div className="mt-3 grid gap-2">
              <AxisBar label="推理" value={p.axes.reasoning} />
              <AxisBar label="程式" value={p.axes.coding} />
              <AxisBar label="研究" value={p.axes.research} />
              <AxisBar label="創意" value={p.axes.creativity} />
              <AxisBar label="整合" value={p.axes.ecosystem} />
            </div>
          </div>
          <div className="rounded-2xl border bg-background/40 p-3">
            <div className="text-xs font-medium">職業用途（常見）</div>
            <div className="mt-3 grid gap-2">
              {p.jobFit.map((r) => (
                <MiniScore key={r.role} label={r.role} score={r.score} />
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border bg-background/40 p-3">
            <div className="text-xs font-medium">超能力</div>
            <div className="mt-3 grid gap-2">
              {p.superpowers.map((sp) => {
                const I = sp.icon || Sparkles;
                return (
                  <div key={sp.label} className="flex gap-3 rounded-xl border bg-background/50 p-3">
                    <div className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-xl border bg-background/70">
                      <I className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">{sp.label}</div>
                      <div className="text-sm text-muted-foreground">{sp.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="rounded-2xl border bg-background/40 p-3">
            <div className="text-xs font-medium">限制（如何補齊）</div>
            <div className="mt-3 grid gap-2">
              {p.limits.map((l) => (
                <div key={l.label} className="rounded-xl border bg-background/50 p-3">
                  <div className="text-sm font-medium">{l.label}</div>
                  <div className="text-sm text-muted-foreground">{l.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function App() {

  const [selected, setSelected] = useState("GPT");
  const [compareWith, setCompareWith] = useState("Claude");
  const [showEcosystem, setShowEcosystem] = useState(true);
  const [mode, setMode] = useState("overview");
  const [archetype, setArchetype] = useState(archetypes[0].id);

  const sel = useMemo(() => applyContext(platforms.find((p) => p.id === selected) || platforms[0], archetype), [selected, archetype]);
  const cmp = useMemo(() => applyContext(platforms.find((p) => p.id === compareWith) || platforms[1], archetype), [compareWith, archetype]);
  const arch = useMemo(() => archetypes.find((a) => a.id === archetype) || archetypes[0], [archetype]);
  const recommendedSet = useMemo(() => new Set(arch.recommended), [arch]);

  // Per request: when switching archetype, prefer auto-select a recommended tool.
  // But keep user's selection if it's still recommended; otherwise move to the first recommended.
  React.useEffect(() => {
    if (!recommendedSet.has(selected)) {
      const first = arch.recommended?.[0];
      if (first) setSelected(first);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [archetype]);

  const recommendedPlatforms = useMemo(
    () => platforms.filter((p) => recommendedSet.has(p.id)).map((p) => applyContext(p, archetype)),
    [recommendedSet, archetype]
  );

  return (
    <TooltipProvider>
      <div className="mx-auto w-full max-w-6xl space-y-4 p-4 md:p-6">
        {/* Header */}
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border bg-background/60 px-3 py-1 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5" />
              生成式對話平台差異 · 互動比較介面
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">GPT · Gemini · Grok · NotebookLM · Claude · Perplexity</h1>
            <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
              先選「情境」，再用一條橫條挑工具。推薦會上色；點到某個 AI 才展開它的「優劣與用途」與「可串接的外部生態」。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-2 rounded-2xl border bg-background/60 px-3 py-2">
                  <span className="text-xs text-muted-foreground">顯示串接圖</span>
                  <Switch checked={showEcosystem} onCheckedChange={setShowEcosystem} />
                </div>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs text-xs">串接圖會依「情境」變動，顯示 AI → 外部工具。</TooltipContent>
            </Tooltip>

            <div className="flex items-center gap-2 rounded-2xl border bg-background/60 p-1">
              <Button size="sm" variant={mode === "overview" ? "default" : "ghost"} onClick={() => setMode("overview")}>
                總覽
              </Button>
              <Button size="sm" variant={mode === "compare" ? "default" : "ghost"} onClick={() => setMode("compare")}>
                對照
              </Button>
              <Button size="sm" variant={mode === "pipeline" ? "default" : "ghost"} onClick={() => setMode("pipeline")}>
                串接
              </Button>
            </div>
          </div>
        </div>

        {/* Archetype */}
        <Card>
          <CardContent className="py-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="text-sm font-medium">選你的情境（上色推薦會跟著變）</div>
                <div className="mt-1 text-sm text-muted-foreground">{arch.prompt}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                {archetypes.map((a) => (
                  <Button
                    key={a.id}
                    size="sm"
                    variant={a.id === archetype ? "default" : "outline"}
                    onClick={() => setArchetype(a.id)}
                  >
                    {a.name}
                  </Button>
                ))}
              </div>
            </div>

            <Separator className="my-4" />

            {/* AI rail (single horizontal bar) */}
            <AIRail selected={selected} onSelect={setSelected} recommendedSet={recommendedSet} />
          </CardContent>
        </Card>

        {/* Content */}
        <AnimatePresence mode="wait">
          {mode === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              {/* per request: in tab content, only show recommended tools as quick suggestion */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">此情境推薦工具</CardTitle>
                  <div className="text-xs text-muted-foreground">只顯示建議用的（你仍可在上方橫條探索其他工具）。</div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {recommendedPlatforms.map((p) => (
                      <Badge key={p.id} variant="secondary" className="text-xs">
                        {p.id}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <DetailPanel p={sel} />

              {showEcosystem && (
                <EcosystemGraph archetypeId={archetype} selectedId={selected} recommendedSet={recommendedSet} show={showEcosystem} />
              )}
            </motion.div>
          )}

          {mode === "compare" && (
            <motion.div
              key="compare"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">精簡對照（不再用大表格）</CardTitle>
                  <div className="text-xs text-muted-foreground">左邊是你目前選的；右邊挑一個來比。</div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">A: {selected}</Badge>
                    <span className="text-xs text-muted-foreground">vs</span>
                    <div className="flex flex-wrap gap-2">
                      {platforms.map((p) => (
                        <Button
                          key={p.id}
                          size="sm"
                          variant={p.id === compareWith ? "default" : "outline"}
                          onClick={() => setCompareWith(p.id)}
                        >
                          {p.id}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <Separator />
                  <CompareMini a={sel} b={cmp} />
                </CardContent>
              </Card>

              <div className="grid gap-4 md:grid-cols-2">
                <DetailPanel p={sel} />
                <DetailPanel p={cmp} />
              </div>
            </motion.div>
          )}

          {mode === "pipeline" && (
            <motion.div
              key="pipeline"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">這個情境怎麼「落地」</CardTitle>
                  <div className="text-xs text-muted-foreground">只呈現此情境的建議工具與串接方向。</div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {recommendedPlatforms.map((p) => (
                      <Badge key={p.id} variant="secondary">
                        {p.id}
                      </Badge>
                    ))}
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    {recommendedPlatforms.map((p) => {
                    const Icon = iconFor[p.id] || Sparkles;
                    return (
                      <div key={p.id} className="rounded-2xl border bg-background/40 p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-sm font-medium">
                            <Icon className="h-4 w-4" />
                            {p.id}
                          </div>
                          <Badge variant="secondary">推薦</Badge>
                        </div>
                        <div className="mt-2 text-sm text-muted-foreground">{p.tagline}</div>
                        <div className="mt-3 text-xs text-muted-foreground">典型輸出：{p.bestFor[0]}</div>
                      </div>
                    );
                  })}
                  </div>

                  <Separator />

                  {showEcosystem && (
                    <EcosystemGraph archetypeId={archetype} selectedId={selected} recommendedSet={recommendedSet} show={showEcosystem} />
                  )}

                  <div className="rounded-2xl border bg-background/40 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-sm font-medium">一鍵複製：把 AI 串接成產線（prompt）</div>
                      <Badge variant="secondary">prompt</Badge>
                    </div>
                    <pre className="mt-3 overflow-auto rounded-xl border bg-background/60 p-3 text-xs leading-relaxed">
{`你是一個「工具鏈編排器」。
情境：${arch.name}
我的目標：{在這裡填}
我現有資產：{例如：品牌素材/文件/產品頁/參考連結}

請輸出：
1) 建議使用的平台（只限：${arch.recommended.join(", ")})
2) 每一步要接哪些外部工具（例如 Canva / Midjourney / Notion / Drive / Slack / GitHub / Zapier）
3) 每一步的輸入/輸出格式（可直接照做）
4) 驗收標準（5–10條）`}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <Card>
          <CardContent className="py-4">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div className="text-sm">
                <span className="font-medium">互動方式：</span>
                <span className="text-muted-foreground">選情境 → 看推薦（上色）→ 點 AI → 看優劣 → 看「AI→外部工具」串接。</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>Tip</span>
                <ArrowRight className="h-3.5 w-3.5" />
                <span>想要不同串接，只要改 ecosystemByArchetype</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </TooltipProvider>
  );
}
