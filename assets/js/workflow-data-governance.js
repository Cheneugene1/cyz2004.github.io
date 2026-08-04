/* Agent 治理系统 — 架构图数据（Workflow Canvas） */

/* 系统架构：治理环主干 + Harness 机制 */
const GOVERNANCE_ARCH_DATA = {
  nodes: [
    // ---- 主干（顶部一行）----
    { id: 'task',      x: 20,   y: 40, type: 'external',  icon: '🧭', label: 'TASK',     title: '任务 / 矛盾',     desc: '需求、边界或冲突出现' },
    { id: 'decision',  x: 300,  y: 40, type: 'controller', icon: '⚖️', label: 'GATE',      title: '决策门 · 双轴',    desc: '红队查事实+哲学评价值' },
    { id: 'capsule',   x: 580,  y: 40, type: 'rag',       icon: '📦', label: 'CAPSULE',   title: 'Capsule 契约',    desc: 'TASK.md + contract' },
    { id: 'harness',   x: 860,  y: 40, type: 'core',      icon: '⚙️', label: 'HARNESS',   title: 'Harness 执行',    desc: 'hooks 真实留痕' },
    { id: 'store',     x: 1140, y: 40, type: 'external',  icon: '🗂️', label: 'STORE',     title: '收据 Store',      desc: 'provenance 分级' },
    { id: 'accept',    x: 1420, y: 40, type: 'controller', icon: '✅', label: 'GATE',      title: '验收收据门',      desc: '收据复核·禁自述' },

    // ---- 评审与进化（底部一行）----
    { id: 'redteam',   x: 300,  y: 320, type: 'agent', icon: '🔍', label: 'RED-TEAM',  title: '红队·事实',    desc: '可证伪声明逐条核实', group: '双轴对抗' },
    { id: 'philosophy', x: 580, y: 320, type: 'agent', icon: '🧘', label: 'PHILOSOPHY', title: '哲学·价值',    desc: '对照需求与哲学取舍', group: '双轴对抗' },
    { id: 'blind',     x: 860,  y: 320, type: 'agent', icon: '🎭', label: 'BLIND',     title: '盲评 / 复盘',  desc: '隔离上下文打分',   group: '出口·进化' },
    { id: 'evolve',    x: 1140, y: 320, type: 'tool',  icon: '🔄', label: 'EVOLVE',    title: '进化环 EVO',  desc: '规则修订·台账留痕', group: '出口·进化' },
  ],
  edges: [
    { from: 'task',     to: 'decision',  animated: true },
    { from: 'decision', to: 'capsule',   animated: true },
    { from: 'capsule',  to: 'harness',   animated: true },
    { from: 'harness',  to: 'store',     animated: true },
    { from: 'store',    to: 'accept',    animated: true },
    { from: 'accept',   to: 'blind',     animated: true },
    { from: 'blind',    to: 'evolve',    animated: false },

    // 决策门派单到双轴
    { from: 'decision', to: 'redteam',   dashed: true },
    { from: 'decision', to: 'philosophy', dashed: true },
    { from: 'redteam',   to: 'decision',  dashed: true },
    { from: 'philosophy', to: 'decision', dashed: true },

    // 回退
    { from: 'accept', to: 'capsule', dashed: true, port: 'top', toPort: 'top' },
  ],
};

/* 治理环流程（宪法 §4） */
const GOVERNANCE_RING_DATA = {
  nodes: [
    { id: 'start',    x: 20,   y: 40, width: 180, type: 'core',       icon: '🚩', label: '01', title: '任务出现',      desc: '矛盾 / 需求' },
    { id: 'gate',     x: 250,  y: 40, width: 180, type: 'controller', icon: '⚖️', label: '02', title: '决策门',        desc: '双轴对抗' },
    { id: 'capsule',  x: 480,  y: 40, width: 180, type: 'rag',        icon: '📦', label: '03', title: 'Capsule 契约',  desc: '写范围/验收' },
    { id: 'approve',  x: 710,  y: 40, width: 180, type: 'external',   icon: '✍️', label: '04', title: '用户批准',      desc: '逐字授权' },
    { id: 'exec',     x: 940,  y: 40, width: 180, type: 'core',       icon: '⚙️', label: '05', title: '执行留痕',      desc: '真实收据' },
    { id: 'accept',   x: 1170, y: 40, width: 180, type: 'controller', icon: '✅', label: '06', title: '验收门',        desc: '终态验证' },
    { id: 'review',   x: 1400, y: 40, width: 180, type: 'agent',      icon: '🎭', label: '07', title: '盲评 / 复盘',  desc: '决策质量分' },
    { id: 'exit',     x: 1630, y: 40, width: 180, type: 'tool',       icon: '🚪', label: '08', title: '三路出口',      desc: '校准/演进/反馈' },
  ],
  edges: [
    { from: 'start',   to: 'gate',     animated: true },
    { from: 'gate',    to: 'capsule',  animated: true },
    { from: 'capsule', to: 'approve',  animated: true },
    { from: 'approve', to: 'exec',     animated: true },
    { from: 'exec',    to: 'accept',   animated: true },
    { from: 'accept',  to: 'review',   animated: true },
    { from: 'review',  to: 'exit',     animated: true },
    // 回退环
    { from: 'accept', to: 'capsule', dashed: true, port: 'top', toPort: 'top' },
    { from: 'review', to: 'gate',    dashed: true, port: 'top', toPort: 'top' },
  ],
};
