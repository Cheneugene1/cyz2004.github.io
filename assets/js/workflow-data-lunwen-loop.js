/* 撰写 + 修订循环 — Workflow Canvas */
const WRITING_LOOP_DATA = {
  nodes: [
    { id:'Start',   x:30,  y:90,  width:180, type:'core',      icon:'📝',  label:'Start',   title:'开始新章节',   desc:'进入下一章' },
    { id:'Draft',   x:270, y:90,  width:210, type:'agent',     icon:'✍️', label:'Write',   title:'DraftEngine', desc:'生成初稿' },
    { id:'Scope',   x:540, y:90,  width:210, type:'core',      icon:'✅',  label:'Check',   title:'ScopeEnforce', desc:'范围校验' },
    { id:'Eval',    x:810, y:30,  width:220, type:'agent',     icon:'📊', label:'Check',   title:'Evaluator',   desc:'多维度评分 (0–10)' },
    { id:'Check',   x:1090,y:30,  width:210, type:'external',  icon:'❓',  label:'Gate',    title:'达标?',        desc:'分数≥阈值 / error=0' },
    { id:'Revise',  x:1090,y:160, width:220, type:'agent',     icon:'🔄', label:'Revise',  title:'RevisionEngine', desc:'生成修订建议' },
    { id:'Post',    x:1370,y:30,  width:210, type:'tool',      icon:'🪄',  label:'Output',  title:'PostProcess', desc:'后处理 + 引用重编号' },
    { id:'Next',    x:1640,y:30,  width:170, type:'rag',       icon:'✅',  label:'Done',    title:'进入下一章',   desc:'循环继续' },
  ],
  edges: [
    { from:'Start',  to:'Draft',  animated:true },
    { from:'Draft',  to:'Scope',  animated:true },
    { from:'Scope',  to:'Eval',   animated:true },
    { from:'Eval',   to:'Check',  animated:true },
    // Yes branch → Post → Next
    { from:'Check',  to:'Post',   animated:true },
    { from:'Post',   to:'Next',   animated:true, animDur:'2s' },
    // No branch → Revise → back to Draft
    { from:'Check',  to:'Revise', port:'bottom', toPort:'top', animated:true, animDur:'2.5s' },
    { from:'Revise', to:'Draft',  port:'left',  toPort:'bottom', animated:true, animDur:'2.5s' },
  ],
};
