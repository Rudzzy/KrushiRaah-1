import { useState, useRef, useEffect } from "react";
import { statesData } from "@/data/statesData";
import { indiaMapPaths } from "@/data/indiaMapPaths";

import { useLanguage } from "@/contexts/LanguageContext";

interface IndiaMapProps {
  onStateClick?: (stateId: string) => void;
  onStateHover?: (stateId: string | null) => void;
  selectedStateId?: string | null;
}

const IndiaMap = ({ onStateClick, onStateHover, selectedStateId }: IndiaMapProps) => {
  const { t } = useLanguage();
  const [hoveredState, setHoveredState] = useState<string | null>(null);
  const [clickedState, setClickedState] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [viewBox, setViewBox] = useState("0 0 1000 1200");

  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // ✅ Dynamic viewBox calculation
  useEffect(() => {
    if (!svgRef.current) return;

    const bbox = svgRef.current.getBBox();

    const padding = 20; // prevents stroke clipping

    const newViewBox = [
      bbox.x - padding,
      bbox.y - padding,
      bbox.width + padding * 2,
      bbox.height + padding * 2,
    ].join(" ");

    setViewBox(newViewBox);
  }, [indiaMapPaths]);

  const handlePointerMove = (e: React.PointerEvent, stateId: string) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      setTooltipPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top - 10,
      });
    }
    setHoveredState(stateId);
    onStateHover?.(stateId);
  };

  const handleClick = (stateId: string) => {
    setClickedState(stateId);
    setTimeout(() => setClickedState(null), 1000);
    onStateClick?.(stateId);
  };

  const getStateName = (id: string) =>
    t(`state.${id}.name`) || (statesData.find((s) => s.id === id)?.name ?? id);

  const getFill = (id: string) => {
    if (selectedStateId === id || clickedState === id) return "hsl(var(--primary))";
    if (hoveredState === id) return "hsl(var(--primary) / 0.35)";
    return "hsl(var(--muted))";
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-xl mx-auto select-none"
    >
      <svg
        ref={svgRef}
        viewBox={viewBox}
        className="w-full h-auto"
        role="img"
        aria-label="Interactive map of India"
      >
        {indiaMapPaths.map(({ id, d }) => (
          <path
            key={id}
            d={d}
            fill={getFill(id)}
            stroke="hsl(var(--foreground) / 0.3)"
            strokeWidth="1.2"
            className="cursor-pointer"
            style={{
              transition: "fill 0.3s ease",
            }}
            onPointerEnter={() => {
              setHoveredState(id);
              onStateHover?.(id);
            }}
            onPointerMove={(e) => handlePointerMove(e, id)}
            onPointerLeave={() => {
              setHoveredState(null);
              onStateHover?.(null);
            }}
            onClick={() => handleClick(id)}
          />
        ))}
      </svg>

      {/* Tooltip */}
      {hoveredState && (
        <div
          className="absolute pointer-events-none bg-popover text-popover-foreground text-xs sm:text-sm font-medium px-3 py-1.5 rounded-lg shadow-lg border border-border whitespace-nowrap z-20"
          style={{
            left: tooltipPos.x,
            top: tooltipPos.y,
            transform: "translate(-50%, -100%)",
          }}
        >
          {getStateName(hoveredState)}
        </div>
      )}
    </div>
  );
};

export default IndiaMap;