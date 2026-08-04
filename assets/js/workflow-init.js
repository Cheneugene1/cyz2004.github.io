/* ============================================================
   workflow-init.js — shared WorkflowCanvas + Panzoom bootstrap.
   Replaces ~60 lines of duplicated inline init in every case page.

   Usage:
     CYZWorkflow.init({
       el: document.getElementById('arch-cyz'),   // <div id=... class="wf-canvas">
       nodes: FISHING_ARCH_DATA.nodes,
       edges: FISHING_ARCH_DATA.edges,
       maxScale: 3, minScale: 0.3,                 // optional
     });
   ============================================================ */
window.CYZWorkflow = (function () {

  function init(opts) {
    if (typeof WorkflowCanvas === 'undefined') return;
    const el = opts.el;
    if (!el) return;

    // Render the graph
    new WorkflowCanvas({ container: el, nodes: opts.nodes, edges: opts.edges });

    // Wrap in Panzoom for pan/zoom (only if library loaded)
    if (typeof Panzoom === 'undefined') return;
    setTimeout(() => {
      const svg = el.querySelector('svg');
      if (!svg) return;
      const wrap = document.createElement('div');
      wrap.className = 'panzoom-wrap';
      svg.parentNode.insertBefore(wrap, svg);
      wrap.appendChild(svg);

      const pz = Panzoom(wrap, {
        maxScale: opts.maxScale || 3,
        minScale: opts.minScale || 0.3,
        canvas: true,
        animate: true,
        cursor: 'grab',
      });
      wrap.addEventListener('wheel', (e) => { e.preventDefault(); pz.zoomWithWheel(e); }, { passive: false });

      // Hover a node → dim everything not connected to it
      el.querySelectorAll('.wf-node').forEach(nodeEl => {
        nodeEl.addEventListener('mouseenter', () => {
          const nid = nodeEl.getAttribute('data-node-id');
          const connected = new Set([nid]);
          opts.edges.forEach(e => {
            if (e.from === nid) connected.add(e.to);
            if (e.to === nid) connected.add(e.from);
          });
          el.classList.add('dimmed');
          el.querySelectorAll('.wf-node').forEach(n => {
            if (connected.has(n.getAttribute('data-node-id'))) n.classList.add('connected');
          });
          el.querySelectorAll('.wf-edge-group').forEach(ed => {
            const d = ed.getAttribute('data-edge').split('-');
            if (d[0] === nid || d[1] === nid) ed.classList.add('connected');
          });
        });
        nodeEl.addEventListener('mouseleave', () => {
          el.classList.remove('dimmed');
          el.querySelectorAll('.wf-node,.wf-edge-group').forEach(e => e.classList.remove('connected'));
        });
      });
    }, 300);
  }

  return { init: init };
})();
