/* Node & edge definitions for 钓鱼大师 AI 智能体 — System Architecture */
const FISHING_ARCH_DATA = {
  nodes: [
    // ---- 前端 ----
    { id:'Browser', x:40, y:80, width:180, type:'controller', icon:'🖥️', label:'前端', title:'浏览器 / H5', desc:'用户交互入口' },

    // ---- Controller 层 ----
    { id:'AiCtrl', x:300, y:60, width:200, type:'controller', icon:'📡', label:'Controller', title:'AiController', desc:'13 个对话 API 接口', group:'📡 Controller 层' },
    { id:'HealthCtrl', x:300, y:160, width:200, type:'controller', icon:'💚', label:'Controller', title:'HealthController', desc:'健康检查', group:'📡 Controller 层' },

    // ---- Application 层 ----
    { id:'FishingApp', x:580, y:30, width:220, type:'core', icon:'⚙️', label:'Application', title:'FishingApp.java', desc:'对话编排·RAG·Tool 调度' },
    { id:'FishingManus', x:580, y:160, width:220, type:'agent', icon:'🤖', label:'Agent', title:'FishingManus.java', desc:'超级 Agent 入口' },

    // ---- Agent 层 ----
    { id:'BaseAgent', x:880, y:10, width:210, type:'agent', icon:'🧩', label:'Agent', title:'BaseAgent', desc:'状态机 + 执行循环', group:'🧠 Agent 层 (ReAct)' },
    { id:'ReActAgent', x:880, y:100, width:210, type:'agent', icon:'🔄', label:'Agent', title:'ReActAgent', desc:'think() + act()', group:'🧠 Agent 层 (ReAct)' },
    { id:'ToolCallAgent', x:880, y:190, width:210, type:'agent', icon:'🔧', label:'Agent', title:'ToolCallAgent', desc:'工具调用实现', group:'🧠 Agent 层 (ReAct)' },

    // ---- 工具集 ----
    { id:'WebSearch', x:1170, y:10, width:200, type:'tool', icon:'🌐', label:'Tool', title:'WebSearchTool', desc:'百度网页搜索', group:'🔧 7 大工具' },
    { id:'WebScrape', x:1170, y:90, width:200, type:'tool', icon:'📄', label:'Tool', title:'WebScrapingTool', desc:'网页内容抓取', group:'🔧 7 大工具' },
    { id:'FileOp', x:1170, y:170, width:200, type:'tool', icon:'📁', label:'Tool', title:'FileOperationTool', desc:'文件读写操作', group:'🔧 7 大工具' },
    { id:'Download', x:1170, y:250, width:200, type:'tool', icon:'⬇️', label:'Tool', title:'ResourceDownloadTool', desc:'资源文件下载', group:'🔧 7 大工具' },
    { id:'Terminal', x:1430, y:10, width:200, type:'tool', icon:'💻', label:'Tool', title:'TerminalOperationTool', desc:'终端命令执行' },
    { id:'PDFGen', x:1430, y:90, width:200, type:'tool', icon:'🖨️', label:'Tool', title:'PDFGenerationTool', desc:'PDF 文件生成' },
    { id:'Terminate', x:1430, y:170, width:200, type:'tool', icon:'⏹️', label:'Tool', title:'TerminateTool', desc:'任务终止信号' },

    // ---- RAG 流水线 ----
    { id:'DocLoader', x:580, y:290, width:200, type:'rag', icon:'📥', label:'RAG', title:'DocumentLoader', desc:'Markdown 知识加载', group:'📚 RAG 流水线' },
    { id:'Splitter', x:580, y:370, width:200, type:'rag', icon:'✂️', label:'RAG', title:'TokenTextSplitter', desc:'Token 智能切分', group:'📚 RAG 流水线' },
    { id:'Enricher', x:580, y:450, width:200, type:'rag', icon:'🏷️', label:'RAG', title:'KeywordEnricher', desc:'关键词元信息增强', group:'📚 RAG 流水线' },
    { id:'VectorStore', x:850, y:350, width:200, type:'rag', icon:'🗄️', label:'RAG', title:'VectorStore', desc:'向量存储与检索' },
    { id:'Rewriter', x:850, y:440, width:200, type:'rag', icon:'✏️', label:'RAG', title:'QueryRewriter', desc:'查询重写提升召回' },

    // ---- Advisor 拦截器 ----
    { id:'Logger', x:300, y:320, width:200, type:'core', icon:'📝', label:'Advisor', title:'MyLoggerAdvisor', desc:'请求/响应日志', group:'🪝 Advisor 拦截器' },
    { id:'ReRead', x:300, y:410, width:200, type:'core', icon:'🔁', label:'Advisor', title:'ReReadingAdvisor', desc:'Re² 推理增强', group:'🪝 Advisor 拦截器' },

    // ---- 外部服务 ----
    { id:'DashScope', x:1170, y:370, width:220, type:'external', icon:'☁️', label:'External API', title:'阿里云百炼 DashScope', desc:'LLM API (通义千问)', group:'☁️ 外部服务' },
    { id:'SearchAPI', x:1430, y:290, width:200, type:'external', icon:'🔍', label:'External API', title:'SearchAPI.io', desc:'外部网页搜索' },
  ],

  edges: [
    // Browser → Controllers
    { from:'Browser', to:'AiCtrl', animated:true },
    { from:'Browser', to:'HealthCtrl', animated:true, animDur:'4s' },

    // Controllers → Application
    { from:'AiCtrl', to:'FishingApp', animated:true },
    { from:'AiCtrl', to:'FishingManus', animated:true },

    // Application → Agent → Tools
    { from:'FishingManus', to:'BaseAgent', animated:true },
    { from:'BaseAgent', to:'ReActAgent', toPort:'top' },
    { from:'ReActAgent', to:'ToolCallAgent', toPort:'top' },

    // Agent → specific tools
    { from:'ToolCallAgent', to:'WebSearch', animated:true },
    { from:'ToolCallAgent', to:'WebScrape' },
    { from:'ToolCallAgent', to:'FileOp' },
    { from:'ToolCallAgent', to:'Download' },
    { from:'ToolCallAgent', to:'Terminal' },
    { from:'ToolCallAgent', to:'PDFGen' },
    { from:'ToolCallAgent', to:'Terminate' },

    // Tools → External
    { from:'WebSearch', to:'SearchAPI', animated:true },
    { from:'WebSearch', to:'DashScope', port:'bottom' },
    { from:'PDFGen', to:'DashScope', port:'bottom' },

    // FishingApp → RAG pipeline
    { from:'FishingApp', to:'DocLoader', port:'bottom', animated:true },
    { from:'DocLoader', to:'Splitter', toPort:'top' },
    { from:'Splitter', to:'Enricher', toPort:'top' },
    { from:'Enricher', to:'VectorStore', port:'bottom' },
    { from:'VectorStore', to:'Rewriter', toPort:'top' },

    // RAG → DashScope
    { from:'Rewriter', to:'DashScope', port:'bottom', animated:true },
    { from:'VectorStore', to:'DashScope', port:'right', toPort:'top' },

    // FishingApp → Advisors → DashScope
    { from:'FishingApp', to:'Logger', port:'left', toPort:'right', animated:true },
    { from:'Logger', to:'ReRead', toPort:'top' },
    { from:'ReRead', to:'DashScope', port:'right', toPort:'left', animated:true },

    // FishingApp direct to DashScope
    { from:'FishingApp', to:'DashScope', port:'right', toPort:'left', dashed:true },
  ],
};
