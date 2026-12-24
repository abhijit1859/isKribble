import { PaperPanel, PanelHeading } from "./Paper";
import React, { useRef, useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import type { DrawLine } from "../utils/types";

type Props = {
  isDrawer: boolean;
  title: string;
  lines: DrawLine[];
  onDraw: (line: DrawLine) => void;
};

const COLORS = [
  { name: "Ink", hex: "#252841" }, { name: "Coral", hex: "#e66b56" },
  { name: "Yellow", hex: "#ffce50" }, { name: "Blue", hex: "#425bd8" },
  { name: "Green", hex: "#41846e" }, { name: "Violet", hex: "#a889d2" },
  { name: "Orange", hex: "#f4a261" }, { name: "White", hex: "#ffffff" },
];

const swatch = "grid size-7 place-items-center rounded-full border border-ink aria-pressed:ring-2 aria-pressed:ring-ink aria-pressed:ring-offset-1";
const WIDTHS = [4, 8, 14, 22];

const DrawingCanvas: React.FC<Props> = ({
  isDrawer,
  title,
  lines,
  onDraw,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const isDrawingRef = useRef(false);

  const lastPos = useRef({ x: 0, y: 0 });

  const [color, setColor] = useState(COLORS[0].hex);

  const [width, setWidth] = useState(8);

  /* DRAW EXISTING LINES */
  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d")!;

    ctx.fillStyle = "#FFFDF7";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    lines.forEach((line) => {
      ctx.beginPath();

      ctx.moveTo(line.x0, line.y0);

      ctx.lineTo(line.x1, line.y1);

      ctx.strokeStyle = line.color;

      ctx.lineWidth = line.width;

      ctx.lineCap = "round";

      ctx.lineJoin = "round";

      ctx.stroke();
    });
  }, [lines]);

  /* GET POSITION */
  const getPos = (
    e: React.MouseEvent | React.TouchEvent
  ) => {
    const canvas = canvasRef.current!;

    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;

    const scaleY = canvas.height / rect.height;

    if ("touches" in e) {
      const touch = e.touches[0];

      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    }

    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  /* START DRAW */
  const startDraw = (
    e: React.MouseEvent | React.TouchEvent
  ) => {
    if (!isDrawer) return;

    isDrawingRef.current = true;

    lastPos.current = getPos(e);
  };

  /* DRAW */
  const draw = (
    e: React.MouseEvent | React.TouchEvent
  ) => {
    if (!isDrawer || !isDrawingRef.current) return;

    e.preventDefault();

    const pos = getPos(e);

    const line: DrawLine = {
      x0: lastPos.current.x,
      y0: lastPos.current.y,
      x1: pos.x,
      y1: pos.y,
      color,
      width,
    };

    onDraw(line);

    lastPos.current = pos;
  };

  /* STOP DRAW */
  const stopDraw = () => {
    isDrawingRef.current = false;
  };

  return (
    <PaperPanel className="lg:col-start-2 lg:row-start-1">
      <PanelHeading><Pencil size={18} />{title}</PanelHeading>
      <div className="bg-dots bg-size-[0.8rem_0.8rem] p-2 lg:max-h-[calc(100dvh-7.5rem)]">
        <canvas
          ref={canvasRef}
          width={900}
          height={650}
          className={`block aspect-[900/650] h-auto max-h-[calc(100dvh-13rem)] w-full border border-rule bg-sheet object-contain ${isDrawer ? "cursor-crosshair touch-none" : ""}`}
          aria-label={title}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
        />
      </div>

      {isDrawer && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-rule px-3 py-2.5">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Ink color">
          {COLORS.map(({ name, hex }) => (
            <button className={swatch} key={name} type="button" style={{ background: hex }} onClick={() => setColor(hex)}
              aria-label={`${name} ink`} aria-pressed={color === hex} />
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Brush size">
          {WIDTHS.map(w => (
            <button className={swatch} key={w} type="button" onClick={() => setWidth(w)} aria-label={`${w} pixel brush`} aria-pressed={width === w}>
              <i className="rounded-full bg-ink" style={{ width: w, height: w }} />
            </button>
          ))}
        </div>
      </div>}
    </PaperPanel>
  );
};

export default DrawingCanvas;
