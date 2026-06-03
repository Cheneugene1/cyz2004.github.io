/* ReAct Agent 状态机 — Workflow Canvas */
const REACT_STATE_DATA = {
  nodes: [
    { id:'Start',  x:30,  y:80,  width:140, type:'core',      icon:'▶️', label:'Start',  title:'[*]',        desc:'初始状态' },
    { id:'IDLE',   x:240, y:80,  width:170, type:'controller', icon:'⏸️', label:'State',  title:'IDLE',       desc:'等待 step() 调用' },
    { id:'RUNNING',x:480, y:20,  width:240, type:'agent',     icon:'🔄', label:'State',  title:'RUNNING',    desc:'think() → act() 循环' },
    { id:'FINISHED',x:780,y:20,  width:200, type:'rag',       icon:'✅', label:'State',  title:'FINISHED',   desc:'TerminateTool / maxSteps' },
    { id:'ERROR',  x:780, y:140, width:180, type:'external',  icon:'❌', label:'State',  title:'ERROR',      desc:'Exception 异常终止' },
    { id:'End',    x:1030,y:80,  width:120, type:'core',      icon:'⏹️',  label:'End',    title:'[*]',        desc:'终止' },
  ],
  edges: [
    { from:'Start',  to:'IDLE',     animated:true },
    { from:'IDLE',   to:'RUNNING',  animated:true },
    { from:'RUNNING',to:'FINISHED', animated:true },
    { from:'RUNNING',to:'ERROR',    animated:false },
    { from:'FINISHED',to:'End',     animated:true },
    { from:'ERROR', to:'End',       animated:false },
    // Self-loop on RUNNING
    { from:'RUNNING', to:'RUNNING', port:'top', toPort:'top', animated:true, animDur:'1.8s' },
  ],
};
