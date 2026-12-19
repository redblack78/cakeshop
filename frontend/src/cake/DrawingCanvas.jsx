import { forwardRef, useImperativeHandle, useRef } from 'react';
import { clipFor } from './geometry';

const SIZE = 600; // internal drawing resolution; the canvas is scaled to fit the stage with CSS

// Freehand drawing layer that sits on top of the cake. Exposes clear / undo / export through a ref.
const DrawingCanvas = forwardRef(function DrawingCanvas({ enabled, color, size, erase, shape, onHistoryChange }, ref) {
  const canvas = useRef();
  const drawing = useRef(false);
  const last = useRef(null);
  const history = useRef([]); // PNG snapshots taken before each stroke, used by undo

  const ctx = () => canvas.current.getContext('2d');
  const announce = () => onHistoryChange?.(history.current.length > 0);
  const snapshot = () => {
    history.current.push(canvas.current.toDataURL());
    if (history.current.length > 25) history.current.shift();
    announce();
  };
  const paint = (dataUrl) => {
    const img = new Image();
    img.onload = () => {
      const c = ctx();
      c.globalCompositeOperation = 'source-over'; // the eraser leaves 'destination-out' set, which would wipe the image
      c.clearRect(0, 0, SIZE, SIZE);
      c.drawImage(img, 0, 0, SIZE, SIZE);
    };
    img.src = dataUrl;
  };

  useImperativeHandle(ref, () => ({
    element: () => canvas.current,
    toDataURL: () => canvas.current.toDataURL('image/png'),
    clear() { snapshot(); ctx().clearRect(0, 0, SIZE, SIZE); },
    undo() {
      const prev = history.current.pop();
      if (prev) paint(prev);
      announce();
    },
    load(dataUrl) {
      history.current = [];
      announce();
      ctx().clearRect(0, 0, SIZE, SIZE);
      if (dataUrl) paint(dataUrl);
    },
    isBlank() {
      const data = ctx().getImageData(0, 0, SIZE, SIZE).data;
      for (let i = 3; i < data.length; i += 4) if (data[i] !== 0) return false;
      return true;
    },
  }));

  const point = (e) => {
    const r = canvas.current.getBoundingClientRect();
    return [((e.clientX - r.left) * SIZE) / r.width, ((e.clientY - r.top) * SIZE) / r.height];
  };
  const setup = () => {
    const c = ctx();
    c.globalCompositeOperation = erase ? 'destination-out' : 'source-over';
    c.strokeStyle = c.fillStyle = color;
    c.lineWidth = size;
    c.lineCap = c.lineJoin = 'round';
    return c;
  };

  const down = (e) => {
    if (!enabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    snapshot();
    drawing.current = true;
    last.current = point(e);
    const c = setup();
    c.beginPath();
    c.arc(last.current[0], last.current[1], size / 2, 0, Math.PI * 2);
    c.fill();
  };
  const move = (e) => {
    if (!drawing.current) return;
    const [x, y] = point(e);
    const c = setup();
    c.beginPath();
    c.moveTo(last.current[0], last.current[1]);
    c.lineTo(x, y);
    c.stroke();
    last.current = [x, y];
  };
  const up = () => { drawing.current = false; };

  return (
    <canvas
      ref={canvas}
      width={SIZE}
      height={SIZE}
      className={`draw-canvas${enabled ? ' active' : ''}`}
      style={{ clipPath: clipFor(shape) }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    />
  );
});

export default DrawingCanvas;
