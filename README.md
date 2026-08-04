# CYZ 个人网站

源码即站点，纯静态 HTML/CSS，零构建。GitHub Pages 自动部署。

## 快速预览

```bash
python -m http.server 8080
# → http://localhost:8080
```

## 目录

```
├── index.html                  # 首页（极简现代作品集：hero + 项目卡片）
├── case/
│   ├── cyz-ai-agent.html       # 钓鱼大师案例
│   ├── lunwencyz.html          # 论文写作智能体案例
│   └── agent-governance.html   # Agent 治理系统案例
├── assets/
│   ├── css/style.css           # 全局样式（双主题：深色/浅色）
│   └── js/
│       ├── main.js             # 主题切换 / 滚动高亮 / 灯箱 / reveal
│       ├── workflow-canvas.js  # 自研 SVG 架构图渲染器
│       ├── workflow-init.js    # 架构图 + panzoom 公共初始化
│       └── workflow-data-*.js  # 各案例架构图数据
├── images/                     # 截图 + og-preview.png
└── videos/                     # 案例录屏
```

## 技术要点

- **纯静态零依赖**：系统字体栈（不依赖 webfont，国内加载快）、原生 JS
- **双主题**：深色默认，浅色可切换，localStorage 持久化
- **架构图**：自研 `WorkflowCanvas`（SVG）渲染，Panzoom 拖拽/缩放/悬停高亮
- 尊重 `prefers-reduced-motion`

## 备注

- 2026-08 重构：极简现代视觉 + 新增 Agent 治理案例 + 修复坏链（GitHub 链接、og 图）+ 死代码清理
- 案例页复盘文案来自各项目真实经验
