/* Node & edge definitions for 论文写作智能体 — System Architecture */
const LUNWEN_ARCH_DATA = {
  nodes: [
    // ---- 入口 ----
    { id:'CLI', x:30, y:160, width:190, type:'controller', icon:'🚪', label:'Entry', title:'main.py', desc:'CLI 入口 + 参数解析' },

    // ---- 核心控制 ----
    { id:'Controller', x:300, y:80, width:210, type:'core', icon:'🎮', label:'Core', title:'Controller', desc:'决策状态机', group:'🎮 核心控制' },
    { id:'Memory', x:300, y:200, width:210, type:'core', icon:'💬', label:'Core', title:'Memory', desc:'多轮对话记忆', group:'🎮 核心控制' },

    // ---- 处理流水线 ----
    { id:'Parser', x:600, y:10, width:210, type:'tool', icon:'📂', label:'Pipeline', title:'Parser', desc:'多格式文件解析', group:'🔀 处理流水线' },
    { id:'Planner', x:600, y:100, width:210, type:'agent', icon:'🧭', label:'Pipeline', title:'Planner', desc:'意图理解 + 大纲', group:'🔀 处理流水线' },
    { id:'RefStore', x:600, y:190, width:210, type:'rag', icon:'📚', label:'Pipeline', title:'ReferenceStore', desc:'文献池', group:'🔀 处理流水线' },
    { id:'Retriever', x:600, y:280, width:210, type:'rag', icon:'🔎', label:'Pipeline', title:'Retriever', desc:'自适应检索', group:'🔀 处理流水线' },
    { id:'Dedup', x:600, y:370, width:210, type:'rag', icon:'🪮', label:'Pipeline', title:'Dedup', desc:'文献去重合并', group:'🔀 处理流水线' },

    // ---- 撰写子系统 ----
    { id:'DraftEngine', x:900, y:10, width:220, type:'agent', icon:'✍️', label:'Writing', title:'DraftEngine', desc:'逐章初稿生成', group:'✍️ 撰写子系统' },
    { id:'TechSpec', x:900, y:95, width:220, type:'core', icon:'📐', label:'Writing', title:'TechSpec', desc:'LLM 技术规格', group:'✍️ 撰写子系统' },
    { id:'LockedSpec', x:900, y:180, width:220, type:'core', icon:'🔒', label:'Writing', title:'LockedTechSpec', desc:'用户锁定层', group:'✍️ 撰写子系统' },
    { id:'MultiCandidate', x:900, y:265, width:220, type:'agent', icon:'🗳️', label:'Writing', title:'MultiCandidate', desc:'多候选择优', group:'✍️ 撰写子系统' },
    { id:'ScopeEnforce', x:900, y:350, width:220, type:'core', icon:'✅', label:'Writing', title:'ScopeEnforce', desc:'范围校验', group:'✍️ 撰写子系统' },
    { id:'PostProcess', x:1200, y:10, width:220, type:'tool', icon:'🪄', label:'Writing', title:'PostProcess', desc:'后处理+引用重编号' },
    { id:'TermMap', x:1200, y:95, width:220, type:'tool', icon:'🗺️', label:'Writing', title:'TermMap', desc:'全文术语映射' },
    { id:'Abstract', x:1200, y:180, width:220, type:'tool', icon:'📝', label:'Writing', title:'Abstract', desc:'摘要生成' },
    { id:'Cover', x:1200, y:265, width:220, type:'tool', icon:'📔', label:'Writing', title:'Cover', desc:'封面 / 目录' },

    // ---- 修订子系统 ----
    { id:'Evaluator', x:900, y:460, width:220, type:'agent', icon:'📊', label:'Revision', title:'Evaluator', desc:'多维度质量评估', group:'🔧 修订子系统' },
    { id:'RevisionEngine', x:1200, y:420, width:220, type:'agent', icon:'🔄', label:'Revision', title:'RevisionEngine', desc:'修订建议生成' },
    { id:'RevisionHelpers', x:1200, y:505, width:220, type:'agent', icon:'🧩', label:'Revision', title:'RevisionHelpers', desc:'修订建议拆分' },

    // ---- 诊断子系统 ----
    { id:'Recorder', x:300, y:370, width:210, type:'tool', icon:'📹', label:'Diagnosis', title:'Recorder', desc:'JSONL 事件记录', group:'📊 诊断子系统' },
    { id:'Analyzer', x:300, y:455, width:210, type:'tool', icon:'🔬', label:'Diagnosis', title:'Analyzer', desc:'规则聚合', group:'📊 诊断子系统' },
    { id:'Report', x:300, y:540, width:210, type:'tool', icon:'📋', label:'Diagnosis', title:'Report', desc:'终端摘要', group:'📊 诊断子系统' },

    // ---- LLM ----
    { id:'DeepSeek', x:1500, y:240, width:220, type:'external', icon:'☁️', label:'External', title:'DeepSeek API', desc:'chat/completions', group:'☁️ LLM' },
  ],

  edges: [
    // Entry → Core
    { from:'CLI', to:'Controller', animated:true },

    // Controller → Pipeline
    { from:'Controller', to:'Parser', animated:true },
    { from:'Controller', to:'Planner' },
    { from:'Controller', to:'Retriever' },
    { from:'Controller', to:'Memory', port:'left', toPort:'right' },

    // Pipeline → LLM
    { from:'Planner', to:'DeepSeek', port:'right', toPort:'left', animated:true },
    { from:'Retriever', to:'DeepSeek', port:'right', toPort:'left' },

    // Parser → RefStore → Dedup
    { from:'Parser', to:'RefStore', port:'bottom', toPort:'top' },
    { from:'Retriever', to:'RefStore', port:'bottom', toPort:'top' },
    { from:'RefStore', to:'Dedup', port:'right', toPort:'left' },

    // Controller → Writing
    { from:'Controller', to:'DraftEngine', port:'right', toPort:'left', animated:true },

    // DraftEngine chain
    { from:'DraftEngine', to:'TechSpec', toPort:'top' },
    { from:'TechSpec', to:'LockedSpec', toPort:'top' },
    { from:'LockedSpec', to:'MultiCandidate', toPort:'top' },
    { from:'DraftEngine', to:'ScopeEnforce', port:'bottom' },
    { from:'DraftEngine', to:'PostProcess', animated:true },
    { from:'PostProcess', to:'TermMap', toPort:'top' },
    // Writing → LLM
    { from:'DraftEngine', to:'DeepSeek', port:'right', toPort:'top', animated:true },
    { from:'TechSpec', to:'DeepSeek', port:'right', toPort:'top' },
    { from:'MultiCandidate', to:'DeepSeek', port:'right', toPort:'top' },

    // Abstract & Cover
    // (same Writing group)
    { from:'DraftEngine', to:'Abstract', port:'right', toPort:'left', animated:true },
    { from:'DraftEngine', to:'Cover', port:'right', toPort:'left' },

    // Evaluator → Revision loop
    { from:'ScopeEnforce', to:'Evaluator', port:'right', toPort:'left', animated:true },
    { from:'Evaluator', to:'RevisionEngine', port:'right', animated:true },
    { from:'RevisionEngine', to:'RevisionHelpers', port:'bottom' },
    { from:'RevisionHelpers', to:'DraftEngine', port:'left', toPort:'bottom', animated:true, animDur:'2.5s' },

    // Revision → LLM
    { from:'Evaluator', to:'DeepSeek', port:'right', toPort:'left' },
    { from:'RevisionEngine', to:'DeepSeek', port:'right', toPort:'left' },

    // Controller → Diagnosis (dashed = non-critical)
    { from:'Controller', to:'Recorder', port:'bottom', toPort:'right', dashed:true },
    { from:'Recorder', to:'Analyzer', toPort:'top' },
    { from:'Analyzer', to:'Report', toPort:'top' },
  ],
};
