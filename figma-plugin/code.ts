// This plugin generates Radix color palettes and creates Figma color styles
import htmlContent from "./ui.html";

figma.showUI(htmlContent, {
  width: 400,
  height: 700,
  themeColors: true,
});

// Send current theme to UI
figma.ui.postMessage({
  type: "theme-changed",
  theme: figma.currentUserTheme || "light",
});

// Handle messages from UI
figma.ui.onmessage = async (msg) => {
  if (msg.type === "generate-palette") {
    // Palette generation happens in UI, this is just for acknowledgment
    // The UI will generate the palette client-side
  }

  if (msg.type === "create-styles") {
    const { palette, paletteName } = msg;
    
    try {
      // Create color styles in Figma
      const createdStyles: string[] = [];

      // Create accent color styles
      if (palette.accentPalette) {
        palette.accentPalette.scale.forEach((color: string, index: number) => {
          const style = figma.createPaintStyle();
          style.name = `${paletteName || "Accent"}/${paletteName || "Accent"}${index}`;
          style.paints = [{ type: "SOLID", color: hexToRgb(color) }];
          createdStyles.push(style.id);
        });

        // Create alpha variants if available
        if (palette.accentPalette.scaleAlpha) {
          palette.accentPalette.scaleAlpha.forEach((color: string, index: number) => {
            const style = figma.createPaintStyle();
            style.name = `${paletteName || "Accent"}/${paletteName || "Accent"}${index}A`;
            style.paints = [{ type: "SOLID", color: hexToRgb(color) }];
            createdStyles.push(style.id);
          });
        }
      }

      // Create gray color styles
      if (palette.grayPalette) {
        palette.grayPalette.scale.forEach((color: string, index: number) => {
          const style = figma.createPaintStyle();
          style.name = `Gray/Gray${index}`;
          style.paints = [{ type: "SOLID", color: hexToRgb(color) }];
          createdStyles.push(style.id);
        });

        // Create alpha variants if available
        if (palette.grayPalette.scaleAlpha) {
          palette.grayPalette.scaleAlpha.forEach((color: string, index: number) => {
            const style = figma.createPaintStyle();
            style.name = `Gray/Gray${index}A`;
            style.paints = [{ type: "SOLID", color: hexToRgb(color) }];
            createdStyles.push(style.id);
          });
        }
      }

      figma.ui.postMessage({
        type: "styles-created",
        count: createdStyles.length,
      });

      figma.notify(`✅ Created ${createdStyles.length} color styles!`);
    } catch (error) {
      figma.ui.postMessage({
        type: "error",
        message: error instanceof Error ? error.message : "Failed to create styles",
      });
      figma.notify(`❌ Error: ${error instanceof Error ? error.message : "Failed to create styles"}`);
    }
  }

  if (msg.type === "cancel") {
    figma.closePlugin();
  }
};

// Helper function to convert hex to RGB
function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return {
    r: parseInt(result[1], 16) / 255,
    g: parseInt(result[2], 16) / 255,
    b: parseInt(result[3], 16) / 255,
  };
}

