"use client";

import { ColorCard } from "@/components/ColorCard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { generateColorPalette, generateAccentPalette, generateGrayPalette } from "@/lib/generateColorPalette";
import { useTheme } from "next-themes";
import { useEffect, useState, useMemo } from "react";
import Color from "colorjs.io";
import { Plus, Palette, FileText, ChevronDown, Bookmark, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SavedPalettesSidebar } from "@/components/SavedPalettesSidebar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface ColorPaletteItem {
  id: string;
  color: string;
  name: string;
  palette: ReturnType<typeof generateAccentPalette> | null;
}

const COLOR_NAMES = [
  "Accent",
  "Primary",
  "Neutral",
  "Secondary",
  "Secondary-Alt",
  "Graphic-1",
  "Graphic-2",
  "Graphic-3",
  "Graphic-4",
  "Graphic-5",
  "Graphic-6",
  "Graphic-7",
];

function getColorName(index: number): string {
  return COLOR_NAMES[index] || `Graphic-${index - 4}`;
}

export default function Home() {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [backgroundColor, setBackgroundColor] = useState("#FFFFFF");
  const [colorPalettes, setColorPalettes] = useState<ColorPaletteItem[]>([
    { id: "accent", color: "#00FFCC", name: "Accent", palette: null },
    { id: "primary", color: "#8B8D98", name: "Primary", palette: null },
  ]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [exportPopoverOpen, setExportPopoverOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true); // Always visible
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [paletteName, setPaletteName] = useState("");
  const [savedPalettes, setSavedPalettes] = useState<Array<{
    id: string;
    name: string;
    colorPalettes: Array<{ id: string; color: string; name: string }>;
    createdAt: number;
  }>>([]);

  useEffect(() => {
    setMounted(true);
    // Load saved palettes from localStorage
    const saved = localStorage.getItem("savedColorPalettes");
    if (saved) {
      try {
        setSavedPalettes(JSON.parse(saved));
      } catch (error) {
        console.error("Error loading saved palettes:", error);
      }
    }
  }, []);

  useEffect(() => {
    if (!mounted || !theme) return;

    const appearance = theme as "light" | "dark";
    const bgColor = appearance === "light" ? "#FFFFFF" : "#111111";
    setBackgroundColor(bgColor);
  }, [theme, mounted]);

  const handleThemeChange = (newTheme: "light" | "dark") => {
    const bgColor = newTheme === "light" ? "#FFFFFF" : "#111111";
    setBackgroundColor(bgColor);
  };

  const colorKeys = useMemo(
    () => colorPalettes.map((p) => `${p.id}-${p.color}`).join(","),
    [colorPalettes]
  );

  useEffect(() => {
    if (!mounted || !theme) return;

    const appearance = theme as "light" | "dark";
    const bgColorObj = new Color(backgroundColor).to("oklch");

    setColorPalettes((prev) =>
      prev.map((item) => {
        try {
          const colorObj = new Color(item.color).to("oklch");
          // Use generateAccentPalette for all colors (you can customize this logic)
          const palette = generateAccentPalette(colorObj, bgColorObj, appearance);
          return { ...item, palette };
        } catch (error) {
          console.error(`Error generating palette for ${item.name}:`, error);
          return { ...item, palette: null };
        }
      })
    );
  }, [backgroundColor, theme, mounted, colorKeys]);

  const handleAddColor = () => {
    // Don't allow adding more than the predefined color names
    if (colorPalettes.length >= COLOR_NAMES.length) return;
    
    const newId = `color-${Date.now()}`;
    const newIndex = colorPalettes.length;
    const newColor: ColorPaletteItem = {
      id: newId,
      color: "#FF6B6B",
      name: getColorName(newIndex),
      palette: null,
    };
    setColorPalettes([...colorPalettes, newColor]);
  };

  const handleDeleteColor = (id: string) => {
    // Don't allow deleting if there's only one color left
    if (colorPalettes.length <= 1) return;
    
    const filtered = colorPalettes.filter((item) => item.id !== id);
    // Reassign names based on new positions
    const updated = filtered.map((item, index) => ({
      ...item,
      name: getColorName(index),
    }));
    setColorPalettes(updated);
  };

  const handleColorChange = (id: string, color: string) => {
    setColorPalettes(
      colorPalettes.map((item) => (item.id === id ? { ...item, color } : item))
    );
  };

  const handleNameChange = (id: string, name: string) => {
    setColorPalettes(
      colorPalettes.map((item) => (item.id === id ? { ...item, name } : item))
    );
  };

  const handleDragStart = (index: number) => (e: React.DragEvent) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/html", index.toString());
  };

  const handleDragOver = (index: number) => (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (dropIndex: number) => (e: React.DragEvent) => {
    e.preventDefault();
    
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      return;
    }

    const newPalettes = [...colorPalettes];
    const draggedItem = newPalettes[draggedIndex];
    
    // Remove dragged item
    newPalettes.splice(draggedIndex, 1);
    
    // Insert at new position
    newPalettes.splice(dropIndex, 0, draggedItem);
    
    // Update names based on new positions
    const updated = newPalettes.map((item, index) => ({
      ...item,
      name: getColorName(index),
    }));
    
    setColorPalettes(updated);
    setDraggedIndex(null);
  };

  const handleExportSemantics = async () => {
    // Static semantic tokens that don't change (info, error, success, utility, warning)
    const staticSemantics = {
      info: {
        solid: { $type: "color", $value: "{colors.cyan.9}" },
        border: { $type: "color", $value: "{colors.cyan.6}" },
        "solid-2": { $type: "color", $value: "{colors.cyan.10}" },
        "border-2": { $type: "color", $value: "{colors.cyan.7}" },
        "border-3": { $type: "color", $value: "{colors.cyan.8}" },
        "canvas-bg": { $type: "color", $value: "{colors.cyan.1}" },
        foreground: { $type: "color", $value: "{colors.cyan.12}" },
        "canvas-bg-2": { $type: "color", $value: "{colors.cyan.2}" },
        "solid-alpha": { $type: "color", $value: "{colorsA.cyanA.9}" },
        "border-alpha": { $type: "color", $value: "{colorsA.cyanA.6}" },
        "solid-2-alpha": { $type: "color", $value: "{colorsA.cyanA.10}" },
        "border-2-alpha": { $type: "color", $value: "{colorsA.cyanA.7}" },
        "border-3-alpha": { $type: "color", $value: "{colorsA.cyanA.8}" },
        "interactive-bg": { $type: "color", $value: "{colors.cyan.3}" },
        "solid-inverted": { $type: "color", $value: "{colorsDark.cyanDark.9}" },
        "border-inverted": { $type: "color", $value: "{colorsDark.cyanDark.6}" },
        "canvas-bg-alpha": { $type: "color", $value: "{colorsA.cyanA.1}" },
        "foreground-alpha": { $type: "color", $value: "{colorsA.cyanA.12}" },
        "interactive-bg-2": { $type: "color", $value: "{colors.cyan.4}" },
        "interactive-bg-3": { $type: "color", $value: "{colors.cyan.5}" },
        "solid-2-inverted": { $type: "color", $value: "{colorsDark.cyanDark.10}" },
        "border-2-inverted": { $type: "color", $value: "{colorsDark.cyanDark.7}" },
        "border-3-inverted": { $type: "color", $value: "{colorsDark.cyanDark.8}" },
        "canvas-bg-2-alpha": { $type: "color", $value: "{colorsA.cyanA.2}" },
        "foreground-subtle": { $type: "color", $value: "{colors.cyan.11}" },
        "canvas-bg-inverted": { $type: "color", $value: "{colorsDark.cyanDark.1}" },
        "foreground-inverted": { $type: "color", $value: "{colorsDark.cyanDark.12}" },
        "canvas-bg-2-inverted": { $type: "color", $value: "{colorsDark.cyanDark.2}" },
        "interactive-bg-alpha": { $type: "color", $value: "{colorsA.cyanA.3}" },
        "solid-inverted-alpha": { $type: "color", $value: "{colorsDarkA.cyanDarkA.9}" },
        "border-inverted-alpha": { $type: "color", $value: "{colorsDarkA.cyanDarkA.6}" },
        "interactive-bg-2-alpha": { $type: "color", $value: "{colorsA.cyanA.4}" },
        "interactive-bg-3-alpha": { $type: "color", $value: "{colorsA.cyanA.5}" },
        "solid-2-inverted-alpha": { $type: "color", $value: "{colorsDarkA.cyanDarkA.10}" },
        "border-2-inverted-alpha": { $type: "color", $value: "{colorsDarkA.cyanDarkA.7}" },
        "border-3-inverted-alpha": { $type: "color", $value: "{colorsDarkA.cyanDarkA.8}" },
        "foreground-subtle-alpha": { $type: "color", $value: "{colorsA.cyanA.11}" },
        "interactive-bg-inverted": { $type: "color", $value: "{colorsDark.cyanDark.3}" },
        "canvas-bg-inverted-alpha": { $type: "color", $value: "{colorsDarkA.cyanDarkA.1}" },
        "foreground-inverted-alpha": { $type: "color", $value: "{colorsDarkA.cyanDarkA.12}" },
        "interactive-bg-2-inverted": { $type: "color", $value: "{colorsDark.cyanDark.4}" },
        "interactive-bg-3-inverted": { $type: "color", $value: "{colorsDark.cyanDark.5}" },
        "canvas-bg-2-inverted-alpha": { $type: "color", $value: "{colorsDarkA.cyanDarkA.2}" },
        "foreground-subtle-inverted": { $type: "color", $value: "{colorsDark.cyanDark.11}" },
        "interactive-bg-inverted-alpha": { $type: "color", $value: "{colorsDarkA.cyanDarkA.3}" },
        "interactive-bg-2-inverted-alpha": { $type: "color", $value: "{colorsDarkA.cyanDarkA.4}" },
        "interactive-bg-3-inverted-alpha": { $type: "color", $value: "{colorsDarkA.cyanDarkA.5}" },
        "foreground-subtle-inverted-alpha": { $type: "color", $value: "{colorsDarkA.cyanDarkA.11}" },
      },
      text: {
        subtle: { $type: "color", $value: "{colors.slate.11}" },
        default: { $type: "color", $value: "{colors.slate.12}" },
        inverted: { $type: "color", $value: "{colors.slate.1}" },
        "subtle-inverted": { $type: "color", $value: "{colors.slate.4}" },
      },
      error: {
        solid: { $type: "color", $value: "{colors.red.9}" },
        border: { $type: "color", $value: "{colors.red.6}" },
        "solid-2": { $type: "color", $value: "{colors.red.10}" },
        "border-2": { $type: "color", $value: "{colors.red.7}" },
        "border-3": { $type: "color", $value: "{colors.red.8}" },
        "canvas-bg": { $type: "color", $value: "{colors.red.1}" },
        foreground: { $type: "color", $value: "{colors.red.12}" },
        "canvas-bg-2": { $type: "color", $value: "{colors.red.2}" },
        "solid-alpha": { $type: "color", $value: "{colorsA.redA.9}" },
        "border-alpha": { $type: "color", $value: "{colorsA.redA.6}" },
        "solid-2-alpha": { $type: "color", $value: "{colorsA.redA.10}" },
        "border-2-alpha": { $type: "color", $value: "{colorsA.redA.7}" },
        "border-3-alpha": { $type: "color", $value: "{colorsA.redA.8}" },
        "interactive-bg": { $type: "color", $value: "{colors.red.3}" },
        "solid-inverted": { $type: "color", $value: "{colorsDark.redDark.9}" },
        "border-inverted": { $type: "color", $value: "{colorsDark.redDark.6}" },
        "canvas-bg-alpha": { $type: "color", $value: "{colorsA.redA.1}" },
        "foreground-alpha": { $type: "color", $value: "{colorsA.redA.12}" },
        "interactive-bg-2": { $type: "color", $value: "{colors.red.4}" },
        "interactive-bg-3": { $type: "color", $value: "{colors.red.5}" },
        "solid-2-inverted": { $type: "color", $value: "{colorsDark.redDark.10}" },
        "border-2-inverted": { $type: "color", $value: "{colorsDark.redDark.7}" },
        "border-3-inverted": { $type: "color", $value: "{colorsDark.redDark.8}" },
        "canvas-bg-2-alpha": { $type: "color", $value: "{colorsA.redA.2}" },
        "foreground-subtle": { $type: "color", $value: "{colors.red.11}" },
        "canvas-bg-inverted": { $type: "color", $value: "{colorsDark.redDark.1}" },
        "foreground-inverted": { $type: "color", $value: "{colorsDark.redDark.12}" },
        "canvas-bg-2-inverted": { $type: "color", $value: "{colorsDark.redDark.2}" },
        "interactive-bg-alpha": { $type: "color", $value: "{colorsA.redA.3}" },
        "solid-inverted-alpha": { $type: "color", $value: "{colorsDarkA.redDarkA.9}" },
        "border-inverted-alpha": { $type: "color", $value: "{colorsDarkA.redDarkA.6}" },
        "interactive-bg-2-alpha": { $type: "color", $value: "{colorsA.redA.4}" },
        "interactive-bg-3-alpha": { $type: "color", $value: "{colorsA.redA.5}" },
        "solid-2-inverted-alpha": { $type: "color", $value: "{colorsDarkA.redDarkA.10}" },
        "border-2-inverted-alpha": { $type: "color", $value: "{colorsDarkA.redDarkA.7}" },
        "border-3-inverted-alpha": { $type: "color", $value: "{colorsDarkA.redDarkA.8}" },
        "foreground-subtle-alpha": { $type: "color", $value: "{colorsA.redA.11}" },
        "interactive-bg-inverted": { $type: "color", $value: "{colorsDark.redDark.3}" },
        "canvas-bg-inverted-alpha": { $type: "color", $value: "{colorsDarkA.redDarkA.1}" },
        "foreground-inverted-alpha": { $type: "color", $value: "{colorsDarkA.redDarkA.12}" },
        "interactive-bg-2-inverted": { $type: "color", $value: "{colorsDark.redDark.4}" },
        "interactive-bg-3-inverted": { $type: "color", $value: "{colorsDark.redDark.5}" },
        "canvas-bg-2-inverted-alpha": { $type: "color", $value: "{colorsDarkA.redDarkA.2}" },
        "foreground-subtle-inverted": { $type: "color", $value: "{colorsDark.redDark.11}" },
        "interactive-bg-inverted-alpha": { $type: "color", $value: "{colorsDarkA.redDarkA.3}" },
        "interactive-bg-2-inverted-alpha": { $type: "color", $value: "{colorsDarkA.redDarkA.4}" },
        "interactive-bg-3-inverted-alpha": { $type: "color", $value: "{colorsDarkA.redDarkA.5}" },
        "foreground-subtle-inverted-alpha": { $type: "color", $value: "{colorsDarkA.redDarkA.11}" },
      },
      success: {
        solid: { $type: "color", $value: "{colors.green.9}" },
        border: { $type: "color", $value: "{colors.green.6}" },
        "solid-2": { $type: "color", $value: "{colors.green.10}" },
        "border-2": { $type: "color", $value: "{colors.green.7}" },
        "border-3": { $type: "color", $value: "{colors.green.8}" },
        "canvas-bg": { $type: "color", $value: "{colors.green.1}" },
        foreground: { $type: "color", $value: "{colors.green.12}" },
        "canvas-bg-2": { $type: "color", $value: "{colors.green.2}" },
        "solid-alpha": { $type: "color", $value: "{colorsA.greenA.9}" },
        "border-alpha": { $type: "color", $value: "{colorsA.greenA.6}" },
        "solid-2-alpha": { $type: "color", $value: "{colorsA.greenA.10}" },
        "border-2-alpha": { $type: "color", $value: "{colorsA.greenA.7}" },
        "border-3-alpha": { $type: "color", $value: "{colorsA.greenA.8}" },
        "interactive-bg": { $type: "color", $value: "{colors.green.3}" },
        "solid-inverted": { $type: "color", $value: "{colorsDark.greenDark.9}" },
        "border-inverted": { $type: "color", $value: "{colorsDark.greenDark.6}" },
        "canvas-bg-alpha": { $type: "color", $value: "{colorsA.greenA.1}" },
        "foreground-alpha": { $type: "color", $value: "{colorsA.greenA.12}" },
        "interactive-bg-2": { $type: "color", $value: "{colors.green.4}" },
        "interactive-bg-3": { $type: "color", $value: "{colors.green.5}" },
        "solid-2-inverted": { $type: "color", $value: "{colorsDark.greenDark.10}" },
        "border-2-inverted": { $type: "color", $value: "{colorsDark.greenDark.7}" },
        "border-3-inverted": { $type: "color", $value: "{colorsDark.greenDark.8}" },
        "canvas-bg-2-alpha": { $type: "color", $value: "{colorsA.greenA.2}" },
        "foreground-subtle": { $type: "color", $value: "{colors.green.11}" },
        "canvas-bg-inverted": { $type: "color", $value: "{colorsDark.greenDark.1}" },
        "foreground-inverted": { $type: "color", $value: "{colorsDark.greenDark.12}" },
        "canvas-bg-2-inverted": { $type: "color", $value: "{colorsDark.greenDark.2}" },
        "interactive-bg-alpha": { $type: "color", $value: "{colorsA.greenA.3}" },
        "solid-inverted-alpha": { $type: "color", $value: "{colorsDarkA.greenDarkA.9}" },
        "border-inverted-alpha": { $type: "color", $value: "{colorsDarkA.greenDarkA.6}" },
        "interactive-bg-2-alpha": { $type: "color", $value: "{colorsA.greenA.4}" },
        "interactive-bg-3-alpha": { $type: "color", $value: "{colorsA.greenA.5}" },
        "solid-2-inverted-alpha": { $type: "color", $value: "{colorsDarkA.greenDarkA.10}" },
        "border-2-inverted-alpha": { $type: "color", $value: "{colorsDarkA.greenDarkA.7}" },
        "border-3-inverted-alpha": { $type: "color", $value: "{colorsDarkA.greenDarkA.8}" },
        "foreground-subtle-alpha": { $type: "color", $value: "{colorsA.greenA.11}" },
        "interactive-bg-inverted": { $type: "color", $value: "{colorsDark.greenDark.3}" },
        "canvas-bg-inverted-alpha": { $type: "color", $value: "{colorsDarkA.greenDarkA.1}" },
        "foreground-inverted-alpha": { $type: "color", $value: "{colorsDarkA.greenDarkA.12}" },
        "interactive-bg-2-inverted": { $type: "color", $value: "{colorsDark.greenDark.4}" },
        "interactive-bg-3-inverted": { $type: "color", $value: "{colorsDark.greenDark.5}" },
        "canvas-bg-2-inverted-alpha": { $type: "color", $value: "{colorsDarkA.greenDarkA.2}" },
        "foreground-subtle-inverted": { $type: "color", $value: "{colorsDark.greenDark.11}" },
        "interactive-bg-inverted-alpha": { $type: "color", $value: "{colorsDarkA.greenDarkA.3}" },
        "interactive-bg-2-inverted-alpha": { $type: "color", $value: "{colorsDarkA.greenDarkA.4}" },
        "interactive-bg-3-inverted-alpha": { $type: "color", $value: "{colorsDarkA.greenDarkA.5}" },
        "foreground-subtle-inverted-alpha": { $type: "color", $value: "{colorsDarkA.greenDarkA.11}" },
      },
      utility: {
        black: { $type: "color", $value: "{colors.slate.12}" },
        white: { $type: "color", $value: "{colors.slate.1}" },
        current: { $type: "color", $value: "currentColor" },
        transparent: { $type: "color", $value: "transparent" },
      },
      warning: {
        solid: { $type: "color", $value: "{colors.yellow.9}" },
        border: { $type: "color", $value: "{colors.yellow.6}" },
        "solid-2": { $type: "color", $value: "{colors.yellow.10}" },
        "border-2": { $type: "color", $value: "{colors.yellow.7}" },
        "border-3": { $type: "color", $value: "{colors.yellow.8}" },
        "canvas-bg": { $type: "color", $value: "{colors.yellow.1}" },
        foreground: { $type: "color", $value: "{colors.yellow.12}" },
        "canvas-bg-2": { $type: "color", $value: "{colors.yellow.2}" },
        "solid-alpha": { $type: "color", $value: "{colorsA.yellowA.9}" },
        "border-alpha": { $type: "color", $value: "{colorsA.yellowA.6}" },
        "solid-2-alpha": { $type: "color", $value: "{colorsA.yellowA.10}" },
        "border-2-alpha": { $type: "color", $value: "{colorsA.yellowA.7}" },
        "border-3-alpha": { $type: "color", $value: "{colorsA.yellowA.8}" },
        "interactive-bg": { $type: "color", $value: "{colors.yellow.3}" },
        "solid-inverted": { $type: "color", $value: "{colorsDark.yellowDark.9}" },
        "border-inverted": { $type: "color", $value: "{colorsDark.yellowDark.6}" },
        "canvas-bg-alpha": { $type: "color", $value: "{colorsA.yellowA.1}" },
        "foreground-alpha": { $type: "color", $value: "{colorsA.yellowA.12}" },
        "interactive-bg-2": { $type: "color", $value: "{colors.yellow.4}" },
        "interactive-bg-3": { $type: "color", $value: "{colors.yellow.5}" },
        "solid-2-inverted": { $type: "color", $value: "{colorsDark.yellowDark.10}" },
        "border-2-inverted": { $type: "color", $value: "{colorsDark.yellowDark.7}" },
        "border-3-inverted": { $type: "color", $value: "{colorsDark.yellowDark.8}" },
        "canvas-bg-2-alpha": { $type: "color", $value: "{colorsA.yellowA.2}" },
        "foreground-subtle": { $type: "color", $value: "{colors.yellow.11}" },
        "canvas-bg-inverted": { $type: "color", $value: "{colorsDark.yellowDark.1}" },
        "foreground-inverted": { $type: "color", $value: "{colorsDark.yellowDark.12}" },
        "canvas-bg-2-inverted": { $type: "color", $value: "{colorsDark.yellowDark.2}" },
        "interactive-bg-alpha": { $type: "color", $value: "{colorsA.yellowA.3}" },
        "solid-inverted-alpha": { $type: "color", $value: "{colorsDarkA.yellowDarkA.9}" },
        "border-inverted-alpha": { $type: "color", $value: "{colorsDarkA.yellowDarkA.6}" },
        "interactive-bg-2-alpha": { $type: "color", $value: "{colorsA.yellowA.4}" },
        "interactive-bg-3-alpha": { $type: "color", $value: "{colorsA.yellowA.5}" },
        "solid-2-inverted-alpha": { $type: "color", $value: "{colorsDarkA.yellowDarkA.10}" },
        "border-2-inverted-alpha": { $type: "color", $value: "{colorsDarkA.yellowDarkA.7}" },
        "border-3-inverted-alpha": { $type: "color", $value: "{colorsDarkA.yellowDarkA.8}" },
        "foreground-subtle-alpha": { $type: "color", $value: "{colorsA.yellowA.11}" },
        "interactive-bg-inverted": { $type: "color", $value: "{colorsDark.yellowDark.3}" },
        "canvas-bg-inverted-alpha": { $type: "color", $value: "{colorsDarkA.yellowDarkA.1}" },
        "foreground-inverted-alpha": { $type: "color", $value: "{colorsDarkA.yellowDarkA.12}" },
        "interactive-bg-2-inverted": { $type: "color", $value: "{colorsDark.yellowDark.4}" },
        "interactive-bg-3-inverted": { $type: "color", $value: "{colorsDark.yellowDark.5}" },
        "canvas-bg-2-inverted-alpha": { $type: "color", $value: "{colorsDarkA.yellowDarkA.2}" },
        "foreground-subtle-inverted": { $type: "color", $value: "{colorsDark.yellowDark.11}" },
        "interactive-bg-inverted-alpha": { $type: "color", $value: "{colorsDarkA.yellowDarkA.3}" },
        "interactive-bg-2-inverted-alpha": { $type: "color", $value: "{colorsDarkA.yellowDarkA.4}" },
        "interactive-bg-3-inverted-alpha": { $type: "color", $value: "{colorsDarkA.yellowDarkA.5}" },
        "foreground-subtle-inverted-alpha": { $type: "color", $value: "{colorsDarkA.yellowDarkA.11}" },
      },
    };

    // Helper function to create semantic token object for a color
    const createSemanticToken = (colorName: string) => {
      const baseName = colorName.toLowerCase().replace(/\s+/g, "").replace(/-/g, "");
      return {
        solid: { $type: "color", $value: `{colors.${baseName}.9}` },
        border: { $type: "color", $value: `{colors.${baseName}.6}` },
        "solid-2": { $type: "color", $value: `{colors.${baseName}.10}` },
        "border-2": { $type: "color", $value: `{colors.${baseName}.7}` },
        "border-3": { $type: "color", $value: `{colors.${baseName}.8}` },
        "canvas-bg": { $type: "color", $value: `{colors.${baseName}.1}` },
        foreground: { $type: "color", $value: `{colors.${baseName}.12}` },
        "canvas-bg-2": { $type: "color", $value: `{colors.${baseName}.2}` },
        "solid-alpha": { $type: "color", $value: `{colorsA.${baseName}A.9}` },
        "border-alpha": { $type: "color", $value: `{colorsA.${baseName}A.6}` },
        "solid-2-alpha": { $type: "color", $value: `{colorsA.${baseName}A.10}` },
        "border-2-alpha": { $type: "color", $value: `{colorsA.${baseName}A.7}` },
        "border-3-alpha": { $type: "color", $value: `{colorsA.${baseName}A.8}` },
        "interactive-bg": { $type: "color", $value: `{colors.${baseName}.3}` },
        "solid-inverted": { $type: "color", $value: `{colorsDark.${baseName}Dark.9}` },
        "border-inverted": { $type: "color", $value: `{colorsDark.${baseName}Dark.6}` },
        "canvas-bg-alpha": { $type: "color", $value: `{colorsA.${baseName}A.1}` },
        "foreground-alpha": { $type: "color", $value: `{colorsA.${baseName}A.12}` },
        "interactive-bg-2": { $type: "color", $value: `{colors.${baseName}.4}` },
        "interactive-bg-3": { $type: "color", $value: `{colors.${baseName}.5}` },
        "solid-2-inverted": { $type: "color", $value: `{colorsDark.${baseName}Dark.10}` },
        "border-2-inverted": { $type: "color", $value: `{colorsDark.${baseName}Dark.7}` },
        "border-3-inverted": { $type: "color", $value: `{colorsDark.${baseName}Dark.8}` },
        "canvas-bg-2-alpha": { $type: "color", $value: `{colorsA.${baseName}A.2}` },
        "foreground-subtle": { $type: "color", $value: `{colors.${baseName}.11}` },
        "canvas-bg-inverted": { $type: "color", $value: `{colorsDark.${baseName}Dark.1}` },
        "foreground-inverted": { $type: "color", $value: `{colorsDark.${baseName}Dark.12}` },
        "canvas-bg-2-inverted": { $type: "color", $value: `{colorsDark.${baseName}Dark.2}` },
        "interactive-bg-alpha": { $type: "color", $value: `{colorsA.${baseName}A.3}` },
        "solid-inverted-alpha": { $type: "color", $value: `{colorsDarkA.${baseName}DarkA.9}` },
        "border-inverted-alpha": { $type: "color", $value: `{colorsDarkA.${baseName}DarkA.6}` },
        "interactive-bg-2-alpha": { $type: "color", $value: `{colorsA.${baseName}A.4}` },
        "interactive-bg-3-alpha": { $type: "color", $value: `{colorsA.${baseName}A.5}` },
        "solid-2-inverted-alpha": { $type: "color", $value: `{colorsDarkA.${baseName}DarkA.10}` },
        "border-2-inverted-alpha": { $type: "color", $value: `{colorsDarkA.${baseName}DarkA.7}` },
        "border-3-inverted-alpha": { $type: "color", $value: `{colorsDarkA.${baseName}DarkA.8}` },
        "foreground-subtle-alpha": { $type: "color", $value: `{colorsA.${baseName}A.11}` },
        "interactive-bg-inverted": { $type: "color", $value: `{colorsDark.${baseName}Dark.3}` },
        "canvas-bg-inverted-alpha": { $type: "color", $value: `{colorsDarkA.${baseName}DarkA.1}` },
        "foreground-inverted-alpha": { $type: "color", $value: `{colorsDarkA.${baseName}DarkA.12}` },
        "interactive-bg-2-inverted": { $type: "color", $value: `{colorsDark.${baseName}Dark.4}` },
        "interactive-bg-3-inverted": { $type: "color", $value: `{colorsDark.${baseName}Dark.5}` },
        "canvas-bg-2-inverted-alpha": { $type: "color", $value: `{colorsDarkA.${baseName}DarkA.2}` },
        "foreground-subtle-inverted": { $type: "color", $value: `{colorsDark.${baseName}Dark.11}` },
        "interactive-bg-inverted-alpha": { $type: "color", $value: `{colorsDarkA.${baseName}DarkA.3}` },
        "interactive-bg-2-inverted-alpha": { $type: "color", $value: `{colorsDarkA.${baseName}DarkA.4}` },
        "interactive-bg-3-inverted-alpha": { $type: "color", $value: `{colorsDarkA.${baseName}DarkA.5}` },
        "foreground-subtle-inverted-alpha": { $type: "color", $value: `{colorsDarkA.${baseName}DarkA.11}` },
      };
    };

    // Helper function to create white semantic token object
    const createWhiteSemanticToken = () => {
      return {
        solid: { $type: "color", $value: "#FFFFFF" },
        border: { $type: "color", $value: "#FFFFFF" },
        "solid-2": { $type: "color", $value: "#FFFFFF" },
        "border-2": { $type: "color", $value: "#FFFFFF" },
        "border-3": { $type: "color", $value: "#FFFFFF" },
        "canvas-bg": { $type: "color", $value: "#FFFFFF" },
        foreground: { $type: "color", $value: "#FFFFFF" },
        "canvas-bg-2": { $type: "color", $value: "#FFFFFF" },
        "solid-alpha": { $type: "color", $value: "#FFFFFF" },
        "border-alpha": { $type: "color", $value: "#FFFFFF" },
        "solid-2-alpha": { $type: "color", $value: "#FFFFFF" },
        "border-2-alpha": { $type: "color", $value: "#FFFFFF" },
        "border-3-alpha": { $type: "color", $value: "#FFFFFF" },
        "interactive-bg": { $type: "color", $value: "#FFFFFF" },
        "solid-inverted": { $type: "color", $value: "#FFFFFF" },
        "border-inverted": { $type: "color", $value: "#FFFFFF" },
        "canvas-bg-alpha": { $type: "color", $value: "#FFFFFF" },
        "foreground-alpha": { $type: "color", $value: "#FFFFFF" },
        "interactive-bg-2": { $type: "color", $value: "#FFFFFF" },
        "interactive-bg-3": { $type: "color", $value: "#FFFFFF" },
        "solid-2-inverted": { $type: "color", $value: "#FFFFFF" },
        "border-2-inverted": { $type: "color", $value: "#FFFFFF" },
        "border-3-inverted": { $type: "color", $value: "#FFFFFF" },
        "canvas-bg-2-alpha": { $type: "color", $value: "#FFFFFF" },
        "foreground-subtle": { $type: "color", $value: "#FFFFFF" },
        "canvas-bg-inverted": { $type: "color", $value: "#FFFFFF" },
        "foreground-inverted": { $type: "color", $value: "#FFFFFF" },
        "canvas-bg-2-inverted": { $type: "color", $value: "#FFFFFF" },
        "interactive-bg-alpha": { $type: "color", $value: "#FFFFFF" },
        "solid-inverted-alpha": { $type: "color", $value: "#FFFFFF" },
        "border-inverted-alpha": { $type: "color", $value: "#FFFFFF" },
        "interactive-bg-2-alpha": { $type: "color", $value: "#FFFFFF" },
        "interactive-bg-3-alpha": { $type: "color", $value: "#FFFFFF" },
        "solid-2-inverted-alpha": { $type: "color", $value: "#FFFFFF" },
        "border-2-inverted-alpha": { $type: "color", $value: "#FFFFFF" },
        "border-3-inverted-alpha": { $type: "color", $value: "#FFFFFF" },
        "foreground-subtle-alpha": { $type: "color", $value: "#FFFFFF" },
        "interactive-bg-inverted": { $type: "color", $value: "#FFFFFF" },
        "canvas-bg-inverted-alpha": { $type: "color", $value: "#FFFFFF" },
        "foreground-inverted-alpha": { $type: "color", $value: "#FFFFFF" },
        "interactive-bg-2-inverted": { $type: "color", $value: "#FFFFFF" },
        "interactive-bg-3-inverted": { $type: "color", $value: "#FFFFFF" },
        "canvas-bg-2-inverted-alpha": { $type: "color", $value: "#FFFFFF" },
        "foreground-subtle-inverted": { $type: "color", $value: "#FFFFFF" },
        "interactive-bg-inverted-alpha": { $type: "color", $value: "#FFFFFF" },
        "interactive-bg-2-inverted-alpha": { $type: "color", $value: "#FFFFFF" },
        "interactive-bg-3-inverted-alpha": { $type: "color", $value: "#FFFFFF" },
        "foreground-subtle-inverted-alpha": { $type: "color", $value: "#FFFFFF" },
      };
    };

    // Map generated colors to semantic tokens
    const dynamicSemantics: Record<string, any> = {};

    // Map colors based on their position/name
    colorPalettes.forEach((item, index) => {
      const colorName = item.name.toLowerCase().replace(/\s+/g, "").replace(/-/g, "");
      
      if (index === 0) {
        // First color (Accent) -> accent semantic only
        dynamicSemantics.accent = createSemanticToken(item.name);
      } else if (index === 1) {
        // Second color (Primary) -> primary semantic
        dynamicSemantics.primary = createSemanticToken(item.name);
      } else if (index === 2) {
        // Third color (Neutral) -> neutral semantic
        dynamicSemantics.neutral = createSemanticToken(item.name);
      } else if (index === 3) {
        // Fourth color (Secondary) -> secondary semantic
        dynamicSemantics.secondary = createSemanticToken(item.name);
      } else if (index === 4) {
        // Fifth color (Secondary-Alt) -> secondary-alt semantic
        dynamicSemantics["secondary-alt"] = createSemanticToken(item.name);
      } else if (index >= 5 && index <= 11) {
        // Graphic colors (Graphic-1 through Graphic-7)
        // Index 5 = Graphic-1, Index 6 = Graphic-2, etc.
        const graphicIndex = index - 4; // Graphic-1 is at index 5 (5-4=1)
        dynamicSemantics[`graphic-${graphicIndex}`] = createSemanticToken(item.name);
      }
    });

    // Fill missing graphic colors with white tokens
    // Graphic colors are Graphic-1 through Graphic-7 (indices 1-7)
    for (let graphicIndex = 1; graphicIndex <= 7; graphicIndex++) {
      const expectedPaletteIndex = graphicIndex + 4; // Graphic-1 is at palette index 5 (after Neutral)
      if (!colorPalettes[expectedPaletteIndex]) {
        // This graphic color wasn't generated, use white
        dynamicSemantics[`graphic-${graphicIndex}`] = createWhiteSemanticToken();
      }
    }

    // Combine static and dynamic semantics
    const semantics = {
      ...staticSemantics,
      ...dynamicSemantics,
    };

    const exportData = {
      $schema: "https://tokens.studio/schemas/2.0/tokens.json",
      semantics,
    };

    const json = JSON.stringify(exportData, null, 4);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "semantic-tokens.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveClick = () => {
    setPaletteName("");
    setSaveDialogOpen(true);
  };

  const handleSavePalette = (name: string) => {
    const newPalette = {
      id: `palette-${Date.now()}`,
      name,
      colorPalettes: colorPalettes.map((item) => ({
        id: item.id,
        color: item.color,
        name: item.name,
      })),
      createdAt: Date.now(),
    };

    const updated = [...savedPalettes, newPalette];
    setSavedPalettes(updated);
    localStorage.setItem("savedColorPalettes", JSON.stringify(updated));
    setSaveDialogOpen(false);
    setPaletteName("");
    setSidebarOpen(true); // Open sidebar to show the saved palette
  };

  const handleLoadPalette = (palette: typeof savedPalettes[0]) => {
    // Restore the color palettes
    const restoredPalettes: ColorPaletteItem[] = palette.colorPalettes.map((item, index) => ({
      ...item,
      name: getColorName(index), // Ensure names match the order
      palette: null, // Will be regenerated by useEffect
    }));
    setColorPalettes(restoredPalettes);
    setSidebarOpen(false);
  };

  const handleDeletePalette = (id: string) => {
    const updated = savedPalettes.filter((p) => p.id !== id);
    setSavedPalettes(updated);
    localStorage.setItem("savedColorPalettes", JSON.stringify(updated));
  };

  const handleExportJSON = async () => {
    const exportData: {
      colors: Record<string, Record<string, { $type: string; $value: string }>>;
      colorsA: Record<string, Record<string, { $type: string; $value: string }>>;
      colorsDark: Record<string, Record<string, { $type: string; $value: string }>>;
      colorsDarkA: Record<string, Record<string, { $type: string; $value: string }>>;
    } = {
      colors: {},
      colorsA: {},
      colorsDark: {},
      colorsDarkA: {},
    };

    // Generate palettes for both light and dark modes
    const bgColorLight = new Color("#FFFFFF").to("oklch");
    const bgColorDark = new Color("#111111").to("oklch");

    for (const item of colorPalettes) {
      if (!item.color) continue;

      try {
        const colorObj = new Color(item.color).to("oklch");

        // Generate light mode palettes
        const lightPalette = generateAccentPalette(
          colorObj,
          bgColorLight,
          "light"
        );
        const darkPalette = generateAccentPalette(
          colorObj,
          bgColorDark,
          "dark"
        );

        // Format color name (lowercase, replace spaces and hyphens, remove special chars)
        const baseColorName = item.name
          .toLowerCase()
          .replace(/\s+/g, "")
          .replace(/-/g, "");

        // Build the color scale objects
        const lightScale: Record<string, { $type: string; $value: string }> =
          {};
        const alphaLightScale: Record<
          string,
          { $type: string; $value: string }
        > = {};
        const darkScale: Record<string, { $type: string; $value: string }> =
          {};
        const alphaDarkScale: Record<
          string,
          { $type: string; $value: string }
        > = {};

        // Populate scales (1-12, but arrays are 0-indexed)
        for (let i = 0; i < 12; i++) {
          const step = (i + 1).toString();
          lightScale[step] = {
            $type: "color",
            $value: lightPalette.scale[i] || "#000000",
          };
          alphaLightScale[step] = {
            $type: "color",
            $value: lightPalette.scaleAlpha[i] || "#00000000",
          };
          darkScale[step] = {
            $type: "color",
            $value: darkPalette.scale[i] || "#000000",
          };
          alphaDarkScale[step] = {
            $type: "color",
            $value: darkPalette.scaleAlpha[i] || "#00000000",
          };
        }

        // Add all four variants under their respective prefixes
        // colors.red.1, colorsA.redA.1, colorsDark.redDark.1, colorsDarkA.redDarkA.1
        exportData.colors[baseColorName] = lightScale;
        exportData.colorsA[`${baseColorName}A`] = alphaLightScale;
        exportData.colorsDark[`${baseColorName}Dark`] = darkScale;
        exportData.colorsDarkA[`${baseColorName}DarkA`] = alphaDarkScale;
      } catch (error) {
        console.error(`Error generating export for ${item.name}:`, error);
      }
    }

    // Add missing Graphic colors (Graphic-1 through Graphic-7) as white
    // Graphic colors are at indices 5-11 (after Accent, Primary, Neutral, Secondary, Secondary-Alt)
    for (let graphicIndex = 1; graphicIndex <= 7; graphicIndex++) {
      const expectedPaletteIndex = graphicIndex + 4; // Graphic-1 is at palette index 5
      const graphicName = `graphic-${graphicIndex}`;
      
      // Check if this graphic color exists by name (case-insensitive, handles spaces/hyphens)
      const exists = colorPalettes.some((item) => {
        const itemName = item.name.toLowerCase().replace(/\s+/g, "").replace(/-/g, "");
        const expectedName = graphicName.toLowerCase().replace(/-/g, "");
        return itemName === expectedName;
      });

      if (!exists) {
        // Create white color scales for all 12 steps
        const whiteScale: Record<string, { $type: string; $value: string }> = {};
        const whiteAlphaScale: Record<string, { $type: string; $value: string }> = {};
        const whiteDarkScale: Record<string, { $type: string; $value: string }> = {};
        const whiteDarkAlphaScale: Record<string, { $type: string; $value: string }> = {};

        for (let i = 0; i < 12; i++) {
          const step = (i + 1).toString();
          whiteScale[step] = { $type: "color", $value: "#FFFFFF" };
          whiteAlphaScale[step] = { $type: "color", $value: "#FFFFFF" };
          whiteDarkScale[step] = { $type: "color", $value: "#FFFFFF" };
          whiteDarkAlphaScale[step] = { $type: "color", $value: "#FFFFFF" };
        }

        exportData.colors[graphicName] = whiteScale;
        exportData.colorsA[`${graphicName}A`] = whiteAlphaScale;
        exportData.colorsDark[`${graphicName}Dark`] = whiteDarkScale;
        exportData.colorsDarkA[`${graphicName}DarkA`] = whiteDarkAlphaScale;
      }
    }

    const json = JSON.stringify(exportData, null, 4);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "color-palette.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!mounted) return null;

  const appearance = theme as "light" | "dark";

  return (
    <main
      className="min-h-screen flex relative"
      style={{ backgroundColor: backgroundColor }}
    >
      {/* Sidebar - Always visible */}
      <SavedPalettesSidebar
        isOpen={true}
        onClose={() => setSidebarOpen(false)}
        savedPalettes={savedPalettes}
        onLoadPalette={handleLoadPalette}
        onDeletePalette={handleDeletePalette}
        onSavePalette={handleSavePalette}
        currentPalettes={colorPalettes.map((item) => ({
          id: item.id,
          color: item.color,
          name: item.name,
        }))}
      />

      {/* Main Content Area */}
             <div className="flex-1 flex flex-col ml-[224px]">

      {/* Save Dialog */}
      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Color Palette</DialogTitle>
            <DialogDescription>
              Enter a name for this color palette combination.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Input
              value={paletteName}
              onChange={(e) => setPaletteName(e.target.value)}
              placeholder="e.g., Brand Colors, Dark Theme"
              className="w-full"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSavePalette(paletteName.trim());
                }
              }}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button
              variant="secondary"
              onClick={() => {
                setSaveDialogOpen(false);
                setPaletteName("");
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleSavePalette(paletteName.trim())}
              disabled={!paletteName.trim()}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

        {/* Header */}
        <div className="sticky top-0 z-10 backdrop-blur-sm bg-white/55 dark:bg-grayDark-1/55 px-6 pt-3 pb-2">
          <div className="flex items-center justify-between">
            {/* Left: Title */}
            <h2 className="text-sm font-medium text-gray-11 dark:text-grayDark-11">
              Durable color generator
            </h2>
            {/* Center: Theme Toggle */}
            <div className="absolute left-1/2 -translate-x-1/2">
              <ThemeToggle onThemeChange={handleThemeChange} />
            </div>
            {/* Right: Action Buttons */}
            <div className="flex gap-2">
              <Button
                onClick={handleSaveClick}
                variant="secondary"
                className="flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-gray-100 dark:bg-grayDark-2 text-gray-11 dark:text-grayDark-11 hover:opacity-90 transition-opacity"
                style={{
                  borderRadius: "16px",
                  background: "#F5F5F5",
                  boxShadow: "0 4px 4px 0 rgba(0, 0, 0, 0.05), 0 -4px 3px 0 rgba(0, 0, 0, 0.03) inset, 0 0 0 1px rgba(0, 0, 0, 0.10), 0 1px 0 0 rgba(255, 255, 255, 0.80) inset"
                }}
              >
                <Save className="w-5 h-5 opacity-75" />
                <span className="text-sm font-medium">Save palette</span>
              </Button>
              <Popover open={exportPopoverOpen} onOpenChange={setExportPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button 
                    className="flex items-center justify-center gap-1 px-4 py-2 rounded-xl text-white hover:opacity-90 transition-opacity"
                    style={{
                      borderRadius: "16px",
                      background: "rgba(0, 0, 0, 0.80)",
                      boxShadow: "0 4px 4px 0 rgba(0, 0, 0, 0.05), 0 -4px 3px 0 rgba(0, 0, 0, 0.02) inset, 0 1px 0 0 rgba(255, 255, 255, 0.20) inset"
                    }}
                  >
                    <FileText className="w-5 h-5 opacity-75" />
                    <span className="text-sm font-medium">Export JSON</span>
                    <ChevronDown className="w-4 h-4 opacity-75" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent 
                  className="w-auto p-1 rounded-2xl shadow-[0px_0px_0px_1px_rgba(0,0,0,0.05),0px_16px_24px_0px_rgba(0,0,0,0.05),0px_4px_16px_0px_rgba(0,0,0,0.1),0px_2px_4px_0px_rgba(0,0,0,0.05)] bg-white dark:bg-grayDark-1 border-0" 
                  align="end"
                >
                  <div className="flex flex-col gap-px">
                    <button
                      onClick={() => {
                        handleExportJSON();
                        setExportPopoverOpen(false);
                      }}
                      className="flex items-center justify-between min-h-[40px] px-2 py-1 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-sm font-medium text-gray-11 dark:text-grayDark-11 transition-colors"
                    >
                      <span className="px-1">JSON primitives</span>
                      <div className="w-7 h-7 opacity-0"></div>
                    </button>
                    <button
                      onClick={() => {
                        handleExportSemantics();
                        setExportPopoverOpen(false);
                      }}
                      className="flex items-center justify-between min-h-[40px] px-2 py-1 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-sm font-medium text-gray-11 dark:text-grayDark-11 transition-colors"
                    >
                      <span className="px-1">JSON semantic tokens</span>
                    </button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="max-w-2xl mx-auto flex flex-col gap-4">
            {/* Title Section */}
            <div className="text-center flex flex-col gap-0.5">
              <h1 className="text-xl font-medium leading-8 text-gray-12 dark:text-grayDark-12">
                Infinity color generator
              </h1>
              <p className="text-base font-normal leading-6 text-gray-11 dark:text-grayDark-11">
                Website builder color generator
              </p>
            </div>

            {/* Color Cards */}
            <div className="flex flex-col gap-4">
              {colorPalettes.map((item, index) => (
                <ColorCard
                  key={item.id}
                  label={getColorName(index)}
                  colorValue={item.color}
                  colorName={item.name}
                  onColorChange={(color) => handleColorChange(item.id, color)}
                  onNameChange={(name) => handleNameChange(item.id, name)}
                  palette={item.palette}
                  showDelete={colorPalettes.length > 1}
                  onDelete={() => handleDeleteColor(item.id)}
                  draggable={true}
                  onDragStart={handleDragStart(index)}
                  onDragOver={handleDragOver(index)}
                  onDrop={handleDrop(index)}
                  isDragging={draggedIndex === index}
                />
              ))}
              {colorPalettes.length < COLOR_NAMES.length && (
                <button
                  onClick={handleAddColor}
                  className="flex items-center justify-center gap-1 px-4 py-2 rounded-2xl bg-black/[0.03] dark:bg-white/[0.03] hover:bg-black/[0.05] dark:hover:bg-white/[0.05] border border-black/10 dark:border-white/10 transition-colors"
                >
                  <Plus className="w-5 h-5 text-gray-11 dark:text-grayDark-11" />
                  <span className="text-sm font-medium text-gray-11 dark:text-grayDark-11">
                    Add color
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
