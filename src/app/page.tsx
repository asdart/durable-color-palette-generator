"use client";

import { ColorCard } from "@/components/ColorCard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { generateColorPalette, generateAccentPalette, generateGrayPalette } from "@/lib/generateColorPalette";
import { useTheme } from "next-themes";
import { useEffect, useState, useMemo } from "react";
import Color from "colorjs.io";
import { Plus, Palette, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ColorPaletteItem {
  id: string;
  color: string;
  name: string;
  palette: ReturnType<typeof generateAccentPalette> | null;
}

const COLOR_NAMES = [
  "Accent",
  "Primary",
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
  return COLOR_NAMES[index] || `Graphic-${index - 3}`;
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

  useEffect(() => {
    setMounted(true);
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
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: backgroundColor }}
    >
      {/* Header */}
      <div className="sticky top-0 z-10 backdrop-blur-sm bg-white/55 dark:bg-grayDark-1/55 border-b border-black/[0.03] dark:border-white/[0.03] px-2 pt-3 pb-2">
        <div className="max-w-2xl mx-auto flex justify-center">
          <ThemeToggle onThemeChange={handleThemeChange} />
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

      {/* Footer */}
      <div className="sticky bottom-0 z-10 backdrop-blur-sm bg-white/55 dark:bg-grayDark-1/55 border-t border-black/[0.03] dark:border-white/[0.03] px-3 py-3">
        <div className="max-w-2xl mx-auto flex gap-2">
          <Button
            variant="secondary"
            className="flex-1 flex items-center justify-center gap-1 px-4 py-2 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-gray-11 dark:text-grayDark-11"
          >
            <Palette className="w-5 h-5 opacity-75" />
            <span className="text-sm font-medium">Generate swatches</span>
          </Button>
          <Button
            onClick={handleExportJSON}
            className="flex-1 flex items-center justify-center gap-1 px-4 py-2 rounded-2xl bg-gray-12 dark:bg-grayDark-12 text-white shadow-sm hover:opacity-90"
          >
            <FileText className="w-5 h-5 opacity-75" />
            <span className="text-sm font-medium">Export JSON</span>
          </Button>
        </div>
      </div>
    </main>
  );
}
