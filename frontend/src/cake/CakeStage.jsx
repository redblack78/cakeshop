import { useRef } from 'react';
import CakeBase from './CakeBase';
import DrawingCanvas from './DrawingCanvas';

const clamp = (v) => Math.min(1, Math.max(0, v));

// The live cake preview: base, drawing layer and draggable decorations stacked together.
export default function CakeStage({
  shape, flavor, frosting, placed, selected, onSelect, onMove, onDropElement,
  drawMode, brush, canvasRef, onHistoryChange,
}) {
  const stage = useRef();
  const dragging = useRef(null);

  const fraction = (e) => {
    const r = stage.current.getBoundingClientRect();
    return [clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height)];
  };

  const startDrag = (e, uid) => {
    e.stopPropagation();
    onSelect(uid);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging.current = uid;
  };
  const drag = (e) => {
    if (dragging.current == null) return;
    const [x, y] = fraction(e);
    onMove(dragging.current, x, y);
  };

  const drop = (e) => {
    e.preventDefault();
    const id = Number(e.dataTransfer.getData('text/element'));
    if (id) onDropElement(id, ...fraction(e));
  };

  return (
    <div
      className="stage"
      ref={stage}
      onPointerDown={() => onSelect(null)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={drop}
    >
      <CakeBase shape={shape} flavor={flavor} frosting={frosting} />
      <DrawingCanvas
        ref={canvasRef}
        enabled={drawMode}
        color={brush.color}
        size={brush.size}
        erase={brush.erase}
        shape={shape}
        onHistoryChange={onHistoryChange}
      />
      <div className={`stage-elements${drawMode ? ' inert' : ''}`}>
        {placed.map((p) => (
          <span
            key={p.uid}
            className={`placed${p.uid === selected ? ' selected' : ''}`}
            style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, '--s': p.scale, '--r': `${p.rotation}deg` }}
            onPointerDown={(e) => startDrag(e, p.uid)}
            onPointerMove={drag}
            onPointerUp={() => (dragging.current = null)}
            onPointerCancel={() => (dragging.current = null)}
          >
            {p.emoji}
          </span>
        ))}
      </div>
    </div>
  );
}
