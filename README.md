# CYZ 个人网站

源码即站点，纯静态 HTML/CSS，零构建。

## 快速预览

直接在浏览器打开 `index.html`，或：

```bash
cd f:/code/web_self
python -m http.server 8080
# → http://localhost:8080
```

## 目录

```
web_self/
├── index.html                  # 首页
├── PLAN.md                     # 搭建计划（先看这个）
├── README.md                   # 本文件
├── case/
│   ├── cyz-ai-agent.html       # 钓鱼大师案例
│   └── lunwencyz.html          # 论文写作智能体案例
├── assets/
│   ├── css/style.css           # 全局样式
│   └── js/main.js              # Mermaid + 交互
├── images/                     # 截图（待补充）
└── videos/                     # 录屏（待补充）
```

## 技术要点

- **Mermaid.js** CDN 引入，架构图全部用代码画，放在 HTML 里的 `<div class="mermaid">` 中
- **深色主题**，响应式，手机/桌面都能看
- 零依赖，不需要 Node.js、npm、webpack

## 待补充素材

| 内容 | 位置 | 说明 |
|------|------|------|
| 截图 | `images/<project>/` | 每个场景 1-2 张 |
| 录屏 | `videos/<project>/` | MP4 格式，每个 1-3 分钟 |
| 复盘细节 | HTML 中的复盘板块 | 当前是框架，需要你根据实际经历补充 |
