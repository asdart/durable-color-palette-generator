"use client";

import { GeneratePaletteResult } from "@/lib/generateColorPalette";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ColorPicker } from "@/components/ui/color-picker";
import { Trash2, Droplet, GripVertical, Check } from "lucide-react";
import { useState, useEffect } from "react";

interface ColorCardProps {
  label: string;
  colorValue: string;
  colorName: string;
  onColorChange: (color: string) => void;
  onNameChange: (name: string) => void;
  palette: GeneratePaletteResult | null;
  showDelete?: boolean;
  onDelete?: () => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent) => void;
  isDragging?: boolean;
}

// Map step index (0-11) to semantic token property name
function getSemanticTokenProperty(stepIndex: number, isAlpha: boolean = false): string {
  const step = stepIndex + 1; // Convert 0-based to 1-based
  
  if (isAlpha) {
    const alphaMapping: Record<number, string> = {
      1: "canvas-bg-alpha",
      2: "canvas-bg-2-alpha",
      3: "interactive-bg-alpha",
      4: "interactive-bg-2-alpha",
      5: "interactive-bg-3-alpha",
      6: "border-alpha",
      7: "border-2-alpha",
      8: "border-3-alpha",
      9: "solid-alpha",
      10: "solid-2-alpha",
      11: "foreground-subtle-alpha",
      12: "foreground-alpha",
    };
    return alphaMapping[step] || `step-${step}-alpha`;
  }
  
  const regularMapping: Record<number, string> = {
    1: "canvas-bg",
    2: "canvas-bg-2",
    3: "interactive-bg",
    4: "interactive-bg-2",
    5: "interactive-bg-3",
    6: "border",
    7: "border-2",
    8: "border-3",
    9: "solid",
    10: "solid-2",
    11: "foreground-subtle",
    12: "foreground",
  };
  return regularMapping[step] || `step-${step}`;
}

// Map color name to semantic token base name
function getSemanticTokenBaseName(colorName: string): string {
  const normalized = colorName.toLowerCase().replace(/\s+/g, "").replace(/-/g, "");
  
  // Map based on common patterns
  if (normalized === "accent") return "accent";
  if (normalized === "primary") return "primary";
  if (normalized === "neutral") return "neutral";
  if (normalized === "secondary") return "secondary";
  if (normalized === "secondaryalt") return "secondary-alt";
  if (normalized.startsWith("graphic")) {
    const match = normalized.match(/graphic(\d+)/);
    if (match) return `graphic-${match[1]}`;
  }
  
  // Fallback: use normalized name
  return normalized;
}

export function ColorCard({
  label,
  colorValue,
  colorName,
  onColorChange,
  onNameChange,
  palette,
  showDelete = false,
  onDelete,
  draggable = false,
  onDragStart,
  onDragOver,
  onDrop,
  isDragging = false,
}: ColorCardProps) {
  const [localColorValue, setLocalColorValue] = useState(
    colorValue.replace("#", "").toUpperCase()
  );
  const [hoveredColorIndex, setHoveredColorIndex] = useState<number | null>(null);
  const [hoveredAlphaIndex, setHoveredAlphaIndex] = useState<number | null>(null);
  const [copiedColorIndex, setCopiedColorIndex] = useState<number | null>(null);
  const [copiedAlphaIndex, setCopiedAlphaIndex] = useState<number | null>(null);

  useEffect(() => {
    setLocalColorValue(colorValue.replace("#", "").toUpperCase());
  }, [colorValue]);

  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase().replace("#", "");
    setLocalColorValue(value);
    if (/^[A-F0-9]{6}$/.test(value)) {
      onColorChange(`#${value}`);
    }
  };

  const handleColorPickerChange = (color: string) => {
    const cleanColor = color.replace("#", "").toUpperCase();
    setLocalColorValue(cleanColor);
    onColorChange(color);
  };

  const handleDragStartWithCheck = (e: React.DragEvent) => {
    // Don't start drag if clicking on interactive elements or color swatches
    const target = e.target as HTMLElement;
    if (
      target.tagName === "INPUT" ||
      target.tagName === "BUTTON" ||
      target.closest("button") ||
      target.closest("input") ||
      target.closest('[role="button"]') ||
      target.closest('[style*="backgroundColor"]') // Color swatches
    ) {
      e.preventDefault();
      return;
    }
    onDragStart?.(e);
  };

  const handleCopyColor = async (color: string, index: number, isAlpha: boolean = false) => {
    try {
      await navigator.clipboard.writeText(color);
      if (isAlpha) {
        setCopiedAlphaIndex(index);
        setTimeout(() => setCopiedAlphaIndex(null), 2000);
      } else {
        setCopiedColorIndex(index);
        setTimeout(() => setCopiedColorIndex(null), 2000);
      }
    } catch (err) {
      console.error("Failed to copy color:", err);
    }
  };

  return (
    <div
      draggable={draggable}
      onDragStart={handleDragStartWithCheck}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={`bg-black/[0.03] dark:bg-white/[0.03] rounded-2xl p-4 flex flex-col gap-4 transition-opacity ${
        isDragging ? "opacity-50" : ""
      } ${draggable ? "cursor-move" : ""}`}
    >
      <div className="flex gap-2 items-end">
        <div className="flex gap-2 items-center">
          {draggable && (
            <div 
              className="w-5 h-5 flex items-center justify-center text-gray-9 dark:text-grayDark-9 cursor-grab active:cursor-grabbing"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <GripVertical className="w-4 h-5" />
            </div>
          )}
          <div className="w-5 h-5 flex items-center justify-center text-gray-11 dark:text-grayDark-11">
            <Droplet className="w-4 h-[17.5px]" />
          </div>
          <ColorPicker
            value={colorValue}
            onChange={handleColorPickerChange}
            className="w-7 h-7 rounded-xl border border-black/10 dark:border-white/10"
          />
        </div>
        <div className="flex flex-col gap-1 w-[145px]">
          <label className="text-xs font-medium text-gray-11 dark:text-grayDark-11 leading-4">
            {label}
          </label>
          <Input
            value={localColorValue}
            onChange={handleHexChange}
            placeholder="Hex code"
            className="h-8 px-3 py-1 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-grayDark-1 text-sm font-medium text-gray-11 dark:text-grayDark-11 placeholder:text-gray-9 dark:placeholder:text-grayDark-9 focus-visible:ring-2 focus-visible:ring-offset-0"
          />
        </div>
        <div className="flex-1 flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-11 dark:text-grayDark-11 leading-4">
            Color name
          </label>
          <Input
            value={colorName}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Ex: Navy blue"
            className="h-8 px-3 py-1 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-grayDark-1 text-sm font-medium text-gray-11 dark:text-grayDark-11 placeholder:text-gray-9 dark:placeholder:text-grayDark-9 focus-visible:ring-2 focus-visible:ring-offset-0"
          />
        </div>
        {showDelete && (
          <button
            onClick={onDelete}
            className="w-7 h-7 rounded-xl bg-red-500/20 hover:bg-red-500/30 opacity-50 hover:opacity-100 transition-opacity flex-shrink-0 flex items-center justify-center"
            type="button"
          >
            <Trash2 className="w-3.5 h-4 text-red-600" />
          </button>
        )}
      </div>
      {palette && palette.scale && palette.scale.length > 0 && (
        <div className="flex flex-col gap-3">
          {/* Regular Colors */}
          <div className="flex gap-1.5 items-center justify-between">
            {palette.scale.map((color, index) => (
              <div key={index} className="flex flex-col gap-2 items-center flex-1 relative group">
                <div
                  className="w-full h-8 rounded-full border-2 border-black/10 dark:border-white/10 flex-shrink-0 cursor-pointer transition-transform hover:scale-105 relative"
                  style={{ backgroundColor: color }}
                  draggable={false}
                  onMouseDown={(e) => e.stopPropagation()}
                  onMouseEnter={() => setHoveredColorIndex(index)}
                  onMouseLeave={() => setHoveredColorIndex(null)}
                  onClick={() => handleCopyColor(color, index, false)}
                />
                {/* Tooltip */}
                {hoveredColorIndex === index && (
                  <div className="absolute -top-12 left-1/2 -translate-x-1/2 z-50 px-2 py-1.5 bg-gray-12 dark:bg-grayDark-12 text-white dark:text-grayDark-1 text-xs font-medium rounded-lg shadow-lg pointer-events-none flex flex-col items-center gap-0.5">
                    <span className="font-semibold">{color}</span>
                    <span className="text-[10px] opacity-75">
                      semantics.{getSemanticTokenBaseName(colorName)}.{getSemanticTokenProperty(index)}
                    </span>
                    <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-12 dark:border-t-grayDark-12"></div>
                  </div>
                )}
                {/* Copy Feedback */}
                {copiedColorIndex === index && (
                  <div className="absolute -top-12 left-1/2 -translate-x-1/2 z-50 px-2 py-1.5 bg-green-500 text-white text-xs font-medium rounded-lg shadow-lg whitespace-nowrap flex items-center gap-1 pointer-events-none">
                    <Check className="w-3 h-3" />
                    Copied!
                  </div>
                )}
                <span className="text-xs font-medium text-gray-11 dark:text-grayDark-11 leading-4">
                  {index + 1}
                </span>
              </div>
            ))}
          </div>
          {/* Alpha Colors */}
          {palette.scaleAlpha && palette.scaleAlpha.length > 0 && (
            <div className="flex gap-1.5 items-center justify-between">
              {palette.scaleAlpha.map((color, index) => (
                <div key={index} className="flex flex-col gap-2 items-center flex-1 relative group">
                  <div
                    className="w-full h-8 rounded-full border-2 border-black/10 dark:border-white/10 flex-shrink-0 cursor-pointer transition-transform hover:scale-105 relative overflow-hidden"
                    draggable={false}
                    onMouseDown={(e) => e.stopPropagation()}
                    onMouseEnter={() => setHoveredAlphaIndex(index)}
                    onMouseLeave={() => setHoveredAlphaIndex(null)}
                    onClick={() => handleCopyColor(color, index, true)}
                  >
                    {/* Checkerboard pattern for transparency visualization */}
                    <div
                      className="absolute inset-0 rounded-full"
                      style={{
                        backgroundImage: `
                          linear-gradient(45deg, #e5e5e5 25%, transparent 25%),
                          linear-gradient(-45deg, #e5e5e5 25%, transparent 25%),
                          linear-gradient(45deg, transparent 75%, #e5e5e5 75%),
                          linear-gradient(-45deg, transparent 75%, #e5e5e5 75%)
                        `,
                        backgroundSize: '8px 8px',
                        backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0px',
                      }}
                    />
                    {/* Color overlay with alpha */}
                    <div
                      className="absolute inset-0 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                  </div>
                  {/* Tooltip */}
                  {hoveredAlphaIndex === index && (
                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 z-50 px-2 py-1.5 bg-gray-12 dark:bg-grayDark-12 text-white dark:text-grayDark-1 text-xs font-medium rounded-lg shadow-lg pointer-events-none flex flex-col items-center gap-0.5">
                      <span className="font-semibold">{color}</span>
                      <span className="text-[10px] opacity-75">
                        semantics.{getSemanticTokenBaseName(colorName)}.{getSemanticTokenProperty(index, true)}
                      </span>
                      <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-12 dark:border-t-grayDark-12"></div>
                    </div>
                  )}
                  {/* Copy Feedback */}
                  {copiedAlphaIndex === index && (
                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 z-50 px-2 py-1.5 bg-green-500 text-white text-xs font-medium rounded-lg shadow-lg whitespace-nowrap flex items-center gap-1 pointer-events-none">
                      <Check className="w-3 h-3" />
                      Copied!
                    </div>
                  )}
                  <span className="text-xs font-medium text-gray-11 dark:text-grayDark-11 leading-4 opacity-60">
                    α{index + 1}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

