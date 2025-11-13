"use client";

import { GeneratePaletteResult } from "@/lib/generateColorPalette";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ColorPicker } from "@/components/ui/color-picker";
import { Trash2, Droplet, GripVertical } from "lucide-react";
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
    // Don't start drag if clicking on interactive elements
    const target = e.target as HTMLElement;
    if (
      target.tagName === "INPUT" ||
      target.tagName === "BUTTON" ||
      target.closest("button") ||
      target.closest("input") ||
      target.closest('[role="button"]')
    ) {
      e.preventDefault();
      return;
    }
    onDragStart?.(e);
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
        <div className="flex gap-1.5 items-center justify-between">
          {palette.scale.map((color, index) => (
            <div key={index} className="flex flex-col gap-2 items-center flex-1">
              <div
                className="w-full h-8 rounded-full border-2 border-black/10 dark:border-white/10 flex-shrink-0"
                style={{ backgroundColor: color }}
                title={`${index}: ${color}`}
              />
              <span className="text-xs font-medium text-gray-11 dark:text-grayDark-11 leading-4">
                {index + 1}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

