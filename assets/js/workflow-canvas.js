/* ============================================================
   AI Workflow Canvas
   Native SVG node-graph renderer.
   No dependencies. Designed for Panzoom wrapping.

   Usage:
     new WorkflowCanvas({
       container: '#arch-cyz',   // target <div>
       nodes: [...],
       edges: [...],
     });

   Node schema:
     {
       id: 'string',
       x: number, y: number,         // position
       width: number,                // default 220
       type: 'agent'|'rag'|'tool'|'external'|'controller'|'core',
       icon: '🧠',
       label: 'AGENT',              // type label
       title: 'FishingManus',
       desc: '超级 Agent 入口',
     }

   Edge schema:
     {
       from: 'nodeId',
       to: 'nodeId',
       port: 'left'|'right'|'top'|'bottom',  // default 'right' for from
       toPort: 'left'|'right'|'top'|'bottom', // default 'left' for to
       animated: true|false,
       dashed: true|false,
     }
   ============================================================ */

class WorkflowCanvas {

  static COLORS = {
    agent:      { bg: 'rgba(167,139,250,0.15)', border: '#A78BFA', tag: 'rgba(167,139,250,0.25)', dot: '#A78BFA' },
    rag:        { bg: 'rgba(45,212,191,0.12)',  border: '#2DD4BF', tag: 'rgba(45,212,191,0.22)',  dot: '#2DD4BF' },
    tool:       { bg: 'rgba(251,191,36,0.12)',  border: '#FBBF24', tag: 'rgba(251,191,36,0.22)',  dot: '#FBBF24' },
    external:   { bg: 'rgba(251,113,133,0.12)', border: '#FB7185', tag: 'rgba(251,113,133,0.22)', dot: '#FB7185' },
    controller: { bg: 'rgba(96,165,250,0.14)',  border: '#60A5FA', tag: 'rgba(96,165,250,0.24)',  dot: '#60A5FA' },
    core:       { bg: 'rgba(167,139,250,0.10)', border: '#C4B5FD', tag: 'rgba(196,181,253,0.2)',  dot: '#C4B5FD' },
  };

  static NODE_WIDTH = 220;
  static NODE_HEIGHT = 72;
  static PORT_R = 5;

  constructor({ container, nodes, edges }) {
    this.el = typeof container === 'string' ? document.querySelector(container) : container;
    if (!this.el) throw new Error(`WorkflowCanvas: container not found: ${container}`);
    this.nodes = nodes;
    this.edges = edges;
    this.svgNS = 'http://www.w3.org/2000/svg';
    this.selectedNode = null;
    this.render();
  }

  // ---- Public ----

  destroy() {
    this.el.innerHTML = '';
  }

  // ---- Render ----

  render() {
    const canvasW = this._canvasWidth();
    const canvasH = this._canvasHeight();

    // Build SVG
    const svg = this._elt('svg', {
      class: 'wf-canvas-svg',
      viewBox: `0 0 ${canvasW} ${canvasH}`,
      width: canvasW,
      height: canvasH,
    });

    // Dot grid background
    svg.appendChild(this._buildGrid(canvasW, canvasH));
    // Group labels
    svg.appendChild(this._buildGroups());
    // Edges
    this.edges.forEach(e => svg.appendChild(this._buildEdge(e)));
    // Nodes
    this.nodes.forEach(n => svg.appendChild(this._buildNode(n)));

    this.el.innerHTML = '';
    this.el.appendChild(svg);
    this.svg = svg;
  }

  // ---- Grid ----

  _buildGrid(w, h) {
    const g = this._elt('g', { class: 'wf-grid' });
    const spacing = 32;
    const r = 1.2;
    for (let x = spacing; x < w; x += spacing) {
      for (let y = spacing; y < h; y += spacing) {
        g.appendChild(this._elt('circle', {
          cx: x, cy: y, r,
          fill: 'rgba(255,255,255,0.04)',
        }));
      }
    }
    return g;
  }

  // ---- Groups ----

  _buildGroups() {
    const g = this._elt('g', { class: 'wf-groups' });
    // Derive groups from nodes that have a 'group' property
    const grouped = {};
    for (const n of this.nodes) {
      if (!n.group) continue;
      if (!grouped[n.group]) grouped[n.group] = [];
      grouped[n.group].push(n);
    }
    Object.entries(grouped).forEach(([label, ns]) => {
      const pad = 48;
      const xs = ns.map(n => n.x);
      const ys = ns.map(n => n.y);
      const left = Math.min(...xs) - pad;
      const top = Math.min(...ys) - pad;
      const right = Math.max(...ns.map(n => n.x + (n.width || WorkflowCanvas.NODE_WIDTH))) + pad;
      const bottom = Math.max(...ns.map(n => n.y + (n.height || WorkflowCanvas.NODE_HEIGHT)));
      const w = right - left;
      const h = bottom - top + pad;

      const rect = this._elt('rect', {
        x: left, y: top, width: w, height: h,
        rx: 12, ry: 12,
        fill: this._groupFill(label),
        stroke: this._groupStroke(label),
        'stroke-width': 1,
        'stroke-dasharray': '6 4',
        class: 'wf-group-rect',
      });
      g.appendChild(rect);

      const labelEl = this._elt('text', {
        x: left + 14, y: top + 22,
        fill: this._groupLabelColor(label),
        'font-family': 'Inter, sans-serif',
        'font-size': '12',
        'font-weight': '600',
        'letter-spacing': '0.04em',
        class: 'wf-group-label',
      });
      labelEl.textContent = label;
      g.appendChild(labelEl);
    });
    return g;
  }

  _groupFill(_label) { return 'rgba(255,255,255,0.015)'; }
  _groupStroke(_label) { return 'rgba(255,255,255,0.06)'; }
  _groupLabelColor(_label) { return 'rgba(255,255,255,0.18)'; }

  // ---- Edges ----

  _buildEdge(edge) {
    const g = this._elt('g', { class: 'wf-edge-group', 'data-edge': `${edge.from}-${edge.to}` });

    const srcN = this._nodeById(edge.from);
    const tgtN = this._nodeById(edge.to);
    if (!srcN || !tgtN) return g;

    const [sx, sy] = this._portPos(srcN, edge.port || 'right');
    const [ex, ey] = this._portPos(tgtN, edge.toPort || 'left');

    const isSelfLoop = edge.from === edge.to;
    let d;
    if (isSelfLoop) {
      const nx = srcN.x + (srcN.width || WorkflowCanvas.NODE_WIDTH) / 2;
      const ny = srcN.y;
      const r = 26;
      d = `M ${nx} ${ny} C ${nx - 10} ${ny - 36}, ${nx + r} ${ny - r - 8}, ${nx + r + 8} ${ny - r} C ${nx + r} ${ny - r + 8}, ${nx - 5} ${ny - 20}, ${nx} ${ny}`;
    } else {
      const dx = Math.abs(ex - sx);
      const cpOffset = Math.max(dx * 0.5, 40);
      const sx1 = edge.port === 'left' ? sx - cpOffset : sx + cpOffset;
      const ex1 = edge.toPort === 'right' ? ex + cpOffset : ex - cpOffset;
      d = `M ${sx} ${sy} C ${sx1} ${sy}, ${ex1} ${ey}, ${ex} ${ey}`;
    }

    const path = this._elt('path', {
      d,
      fill: 'none',
      stroke: edge.dashed ? 'rgba(148,163,184,0.15)' : 'rgba(148,163,184,0.25)',
      'stroke-width': edge.dashed ? 1.5 : 2,
      'stroke-dasharray': edge.dashed ? '6 4' : '',
      'stroke-linecap': 'round',
      class: 'wf-edge',
    });
    g.appendChild(path);

    // Animated flow dot
    if (edge.animated) {
      g.appendChild(this._buildFlowDot(d, edge));
    }

    // Source port dot
    g.appendChild(this._elt('circle', {
      cx: sx, cy: sy, r: 3.5,
      fill: 'rgba(255,255,255,0.35)',
      class: 'wf-port-dot',
    }));

    return g;
  }

  _buildFlowDot(pathD, edge) {
    const dot = this._elt('circle', {
      r: 3.5,
      fill: '#E9D5FF',
      class: 'wf-flow-dot',
    });
    const anim = this._elt('animateMotion', {
      dur: edge.animDur || '3s',
      repeatCount: 'indefinite',
      path: pathD,
    });
    dot.appendChild(anim);
    return dot;
  }

  // ---- Nodes ----

  _buildNode(node) {
    const w = node.width || WorkflowCanvas.NODE_WIDTH;
    const h = node.height || WorkflowCanvas.NODE_HEIGHT;
    const colors = WorkflowCanvas.COLORS[node.type] || WorkflowCanvas.COLORS.core;
    const x = node.x;
    const y = node.y;

    const g = this._elt('g', {
      class: 'wf-node',
      'data-node-id': node.id,
      transform: `translate(${x}, ${y})`,
    });

    // Card background
    g.appendChild(this._elt('rect', {
      width: w, height: h, rx: 10, ry: 10,
      fill: colors.bg,
      stroke: colors.border,
      'stroke-width': 1.2,
      class: 'wf-node-bg',
    }));

    // Top accent bar
    g.appendChild(this._elt('rect', {
      x: 0, y: 0, width: w, height: 3, rx: 1.5, ry: 1.5,
      fill: colors.border,
      class: 'wf-node-accent',
    }));

    // Left port
    g.appendChild(this._elt('circle', {
      cx: 0, cy: h / 2, r: WorkflowCanvas.PORT_R,
      fill: colors.border,
      stroke: '#101014',
      'stroke-width': 2,
      class: 'wf-port',
      'data-port': 'left',
    }));

    // Right port
    g.appendChild(this._elt('circle', {
      cx: w, cy: h / 2, r: WorkflowCanvas.PORT_R,
      fill: colors.border,
      stroke: '#101014',
      'stroke-width': 2,
      class: 'wf-port',
      'data-port': 'right',
    }));

    // Top port
    g.appendChild(this._elt('circle', {
      cx: w / 2, cy: 0, r: WorkflowCanvas.PORT_R,
      fill: colors.border,
      stroke: '#101014',
      'stroke-width': 2,
      class: 'wf-port',
      'data-port': 'top',
    }));

    // Bottom port
    g.appendChild(this._elt('circle', {
      cx: w / 2, cy: h, r: WorkflowCanvas.PORT_R,
      fill: colors.border,
      stroke: '#101014',
      'stroke-width': 2,
      class: 'wf-port',
      'data-port': 'bottom',
    }));

    // Icon + type tag (top-left area)
    const tagBg = this._elt('rect', {
      x: 10, y: 10, width: w - 20, height: 18, rx: 5, ry: 5,
      fill: colors.tag,
    });
    g.appendChild(tagBg);

    const label = this._elt('text', {
      x: 32, y: 23,
      fill: colors.border,
      'font-family': 'Inter, system-ui, sans-serif',
      'font-size': '10',
      'font-weight': '700',
      'letter-spacing': '0.05em',
    });
    label.textContent = node.label || node.type.toUpperCase();
    g.appendChild(label);

    // Icon emoji
    const icon = this._elt('text', {
      x: 18, y: 24,
      'font-size': '13',
      'text-anchor': 'middle',
      class: 'wf-node-icon',
    });
    icon.textContent = node.icon || '◆';
    g.appendChild(icon);

    // Title
    const title = this._elt('text', {
      x: 14, y: 45,
      fill: '#f1f5f9',
      'font-family': 'Inter, system-ui, sans-serif',
      'font-size': '13',
      'font-weight': '600',
      'letter-spacing': '-0.01em',
      class: 'wf-node-title',
    });
    title.textContent = node.title || node.id;
    g.appendChild(title);

    // Description (shorter line)
    if (node.desc) {
      const desc = this._elt('text', {
        x: 14, y: 62,
        fill: '#8d8b96',
        'font-family': 'Inter, system-ui, sans-serif',
        'font-size': '11',
        class: 'wf-node-desc',
      });
      desc.textContent = node.desc.length > 30 ? node.desc.slice(0, 30) + '…' : node.desc;
      g.appendChild(desc);
    }

    return g;
  }

  // ---- Helpers ----

  _portPos(node, port) {
    const w = node.width || WorkflowCanvas.NODE_WIDTH;
    const h = node.height || WorkflowCanvas.NODE_HEIGHT;
    switch (port) {
      case 'left':   return [node.x, node.y + h / 2];
      case 'right':  return [node.x + w, node.y + h / 2];
      case 'top':    return [node.x + w / 2, node.y];
      case 'bottom': return [node.x + w / 2, node.y + h];
      default:       return [node.x + w, node.y + h / 2];
    }
  }

  _nodeById(id) {
    return this.nodes.find(n => n.id === id);
  }

  _canvasWidth() {
    const maxX = Math.max(...this.nodes.map(n => n.x + (n.width || WorkflowCanvas.NODE_WIDTH)));
    return maxX + 120;
  }

  _canvasHeight() {
    const maxY = Math.max(...this.nodes.map(n => n.y + (n.height || WorkflowCanvas.NODE_HEIGHT)));
    return maxY + 100;
  }

  _elt(tag, attrs) {
    const el = document.createElementNS(this.svgNS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    return el;
  }
}

// Export for module use / global
if (typeof window !== 'undefined') window.WorkflowCanvas = WorkflowCanvas;
