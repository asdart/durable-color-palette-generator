// UI logic for Radix Color Generator plugin
// Import color generation - this will be bundled by esbuild
import { generateColorPalette, generateAccentPalette, generateGrayPalette } from "./lib/generateColorPalette";
import Color from "colorjs.io";

interface PaletteData {
  accentPalette: {
    scale: string[];
    scaleAlpha: string[];
  };
  grayPalette: {
    scale: string[];
    scaleAlpha: string[];
  };
}

let currentPalette: PaletteData | null = null;
let currentAppearance: "light" | "dark" = "light";

// Initialize UI
document.addEventListener("DOMContentLoaded", () => {
  initializeBackgroundColor();
  initializeColorInputs();
  initializeThemeToggle();
  initializeButtons();
  generatePalette();
});

function initializeBackgroundColor() {
  // Ensure background color is set based on current theme
  const bgInput = document.getElementById("bg-color-input") as HTMLInputElement;
  const bgPicker = document.getElementById("bg-color-picker") as HTMLInputElement;
  
  // Always set initial background color based on theme
  if (currentAppearance === "light") {
    bgInput.value = "FFFFFF";
    bgPicker.value = "#FFFFFF";
  } else {
    bgInput.value = "111111";
    bgPicker.value = "#111111";
  }
  
  console.log("Background color initialized:", bgInput.value);
}

function initializeColorInputs() {
  // Accent color inputs
  const accentPicker = document.getElementById("accent-color-picker") as HTMLInputElement;
  const accentInput = document.getElementById("accent-color-input") as HTMLInputElement;
  const accentName = document.getElementById("accent-color-name") as HTMLInputElement;

  accentPicker.addEventListener("input", (e) => {
    const value = (e.target as HTMLInputElement).value.toUpperCase().replace("#", "");
    accentInput.value = value;
    updateColorPickerDisplay(accentPicker, value);
    generatePalette();
  });

  accentInput.addEventListener("input", (e) => {
    let value = (e.target as HTMLInputElement).value.toUpperCase().replace("#", "");
    if (isValidHex(value)) {
      accentPicker.value = `#${value}`;
      updateColorPickerDisplay(accentPicker, value);
      generatePalette();
    }
  });

  accentName.addEventListener("input", () => {
    // Store name for later use
  });

  // Gray color inputs
  const grayPicker = document.getElementById("gray-color-picker") as HTMLInputElement;
  const grayInput = document.getElementById("gray-color-input") as HTMLInputElement;
  const grayName = document.getElementById("gray-color-name") as HTMLInputElement;

  grayPicker.addEventListener("input", (e) => {
    const value = (e.target as HTMLInputElement).value.toUpperCase().replace("#", "");
    grayInput.value = value;
    updateColorPickerDisplay(grayPicker, value);
    generatePalette();
  });

  grayInput.addEventListener("input", (e) => {
    let value = (e.target as HTMLInputElement).value.toUpperCase().replace("#", "");
    if (isValidHex(value)) {
      grayPicker.value = `#${value}`;
      updateColorPickerDisplay(grayPicker, value);
      generatePalette();
    }
  });

  grayName.addEventListener("input", () => {
    // Store name for later use
  });

  // Background color inputs (hidden by default)
  const bgPicker = document.getElementById("bg-color-picker") as HTMLInputElement;
  const bgInput = document.getElementById("bg-color-input") as HTMLInputElement;

  bgPicker.addEventListener("input", (e) => {
    const value = (e.target as HTMLInputElement).value.toUpperCase().replace("#", "");
    bgInput.value = value;
    updateColorPickerDisplay(bgPicker, value);
    generatePalette();
  });

  bgInput.addEventListener("input", (e) => {
    let value = (e.target as HTMLInputElement).value.toUpperCase().replace("#", "");
    if (isValidHex(value)) {
      bgPicker.value = `#${value}`;
      updateColorPickerDisplay(bgPicker, value);
      generatePalette();
    }
  });
}

function updateColorPickerDisplay(picker: HTMLInputElement, hex: string) {
  // Update visual display if needed
  picker.style.backgroundColor = `#${hex}`;
}

function initializeThemeToggle() {
  const lightButton = document.getElementById("light-theme") as HTMLButtonElement;
  const darkButton = document.getElementById("dark-theme") as HTMLButtonElement;

  // Ensure initial state
  if (currentAppearance === "light") {
    lightButton.classList.add("active");
    darkButton.classList.remove("active");
  } else {
    darkButton.classList.add("active");
    lightButton.classList.remove("active");
  }

  lightButton.addEventListener("click", () => {
    if (currentAppearance !== "light") {
      currentAppearance = "light";
      lightButton.classList.add("active");
      darkButton.classList.remove("active");
      updateBackgroundColor();
      generatePalette();
    }
  });

  darkButton.addEventListener("click", () => {
    if (currentAppearance !== "dark") {
      currentAppearance = "dark";
      darkButton.classList.add("active");
      lightButton.classList.remove("active");
      updateBackgroundColor();
      generatePalette();
    }
  });
}

function updateBackgroundColor() {
  const bgInput = document.getElementById("bg-color-input") as HTMLInputElement;
  const bgPicker = document.getElementById("bg-color-picker") as HTMLInputElement;
  
  if (currentAppearance === "light") {
    bgInput.value = "FFFFFF";
    bgPicker.value = "#FFFFFF";
  } else {
    bgInput.value = "111111";
    bgPicker.value = "#111111";
  }
  
  updateColorPickerDisplay(bgPicker, bgInput.value);
}

function initializeButtons() {
  const generateButton = document.getElementById("generate-swatches") as HTMLButtonElement;
  const exportButton = document.getElementById("export-json") as HTMLButtonElement;
  const addColorButton = document.getElementById("add-color-button") as HTMLButtonElement;

  generateButton.addEventListener("click", () => {
    if (!currentPalette) {
      showError("Please generate a palette first");
      return;
    }

    parent.postMessage(
      {
        pluginMessage: {
          type: "create-styles",
          palette: currentPalette,
          paletteName: (document.getElementById("accent-color-name") as HTMLInputElement).value || undefined,
        },
      },
      "*"
    );
  });

  exportButton.addEventListener("click", () => {
    if (!currentPalette) {
      showError("Please generate a palette first");
      return;
    }

    const exportData = {
      accent: {
        name: (document.getElementById("accent-color-name") as HTMLInputElement).value || "Accent",
        colors: currentPalette.accentPalette.scale,
      },
      gray: {
        name: (document.getElementById("gray-color-name") as HTMLInputElement).value || "Gray",
        colors: currentPalette.grayPalette.scale,
      },
    };

    const json = JSON.stringify(exportData, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "color-palette.json";
    a.click();
    URL.revokeObjectURL(url);
  });

  addColorButton.addEventListener("click", () => {
    const bgCard = document.getElementById("bg-color-card") as HTMLElement;
    if (bgCard.style.display === "none") {
      bgCard.style.display = "block";
      generatePalette();
    }
  });

  // Delete buttons
  const deleteAccent = document.getElementById("delete-accent") as HTMLButtonElement;
  const deleteGray = document.getElementById("delete-gray") as HTMLButtonElement;
  const deleteBg = document.getElementById("delete-bg") as HTMLButtonElement;

  deleteAccent.addEventListener("click", () => {
    // Reset accent color
    const accentInput = document.getElementById("accent-color-input") as HTMLInputElement;
    const accentPicker = document.getElementById("accent-color-picker") as HTMLInputElement;
    accentInput.value = "00FFCC";
    accentPicker.value = "#00FFCC";
    generatePalette();
  });

  deleteGray.addEventListener("click", () => {
    // Reset gray color
    const grayInput = document.getElementById("gray-color-input") as HTMLInputElement;
    const grayPicker = document.getElementById("gray-color-picker") as HTMLInputElement;
    grayInput.value = "8B8D98";
    grayPicker.value = "#8B8D98";
    generatePalette();
  });

  deleteBg.addEventListener("click", () => {
    const bgCard = document.getElementById("bg-color-card") as HTMLElement;
    bgCard.style.display = "none";
    generatePalette();
  });
}

// Listen for messages from plugin code
window.onmessage = (event) => {
  const msg = event.data.pluginMessage;

  if (msg.type === "styles-created") {
    showSuccess(`Successfully created ${msg.count} color styles!`);
  }

  if (msg.type === "error") {
    showError(msg.message);
  }

  if (msg.type === "theme-changed") {
    // Update UI theme if needed (Figma handles this automatically via CSS vars)
  }
};

function generatePalette() {
  const accentColor = (document.getElementById("accent-color-input") as HTMLInputElement).value;
  const grayColor = (document.getElementById("gray-color-input") as HTMLInputElement).value;
  const backgroundColor = (document.getElementById("bg-color-input") as HTMLInputElement).value;

  const cleanBg = backgroundColor.replace("#", "").toUpperCase();
  
  // Default to white if background is not set
  const finalBg = cleanBg && isValidHex(cleanBg) ? cleanBg : "FFFFFF";
  
  if (!isValidHex(finalBg)) {
    console.error("Invalid background color:", finalBg);
    return;
  }

  console.log("Generating palette with:", {
    accent: accentColor,
    gray: grayColor,
    background: finalBg,
    appearance: currentAppearance
  });

  const backgroundColorObj = new Color(`#${finalBg}`).to("oklch");

  // Generate accent palette if accent color is valid
  const cleanAccent = accentColor.replace("#", "").toUpperCase();
  if (isValidHex(cleanAccent)) {
    try {
      const accentColorObj = new Color(`#${cleanAccent}`).to("oklch");
      const accentPalette = generateAccentPalette(
        accentColorObj,
        backgroundColorObj,
        currentAppearance
      );
      
      if (accentPalette && accentPalette.scale && Array.isArray(accentPalette.scale)) {
        console.log("Accent palette generated:", accentPalette.scale.length, "colors");
        console.log("First 3 colors:", accentPalette.scale.slice(0, 3));
        displayColorPalette("accent-palette", accentPalette.scale);
      } else {
        console.error("Invalid accent palette structure:", accentPalette);
        hideColorPalette("accent-palette");
      }
    } catch (error) {
      console.error("Error generating accent palette:", error);
      showError(`Error generating accent palette: ${error instanceof Error ? error.message : "Unknown error"}`);
      hideColorPalette("accent-palette");
    }
  } else {
    console.warn("Invalid accent color:", cleanAccent);
    hideColorPalette("accent-palette");
  }

  // Generate gray palette if gray color is valid
  const cleanGray = grayColor.replace("#", "").toUpperCase();
  if (isValidHex(cleanGray)) {
    try {
      const grayColorObj = new Color(`#${cleanGray}`).to("oklch");
      const grayPalette = generateGrayPalette(
        grayColorObj,
        backgroundColorObj,
        currentAppearance
      );
      
      if (grayPalette && grayPalette.scale && Array.isArray(grayPalette.scale)) {
        console.log("Gray palette generated:", grayPalette.scale.length, "colors");
        console.log("First 3 colors:", grayPalette.scale.slice(0, 3));
        displayColorPalette("gray-palette", grayPalette.scale);
      } else {
        console.error("Invalid gray palette structure:", grayPalette);
        hideColorPalette("gray-palette");
      }
    } catch (error) {
      console.error("Error generating gray palette:", error);
      showError(`Error generating gray palette: ${error instanceof Error ? error.message : "Unknown error"}`);
      hideColorPalette("gray-palette");
    }
  } else {
    console.warn("Invalid gray color:", cleanGray);
    hideColorPalette("gray-palette");
  }

  // Generate full palette for style creation if all colors are valid
  if (isValidHex(cleanAccent) && isValidHex(cleanGray) && isValidHex(finalBg)) {
    try {
      const palette = generateColorPalette({
        appearance: currentAppearance,
        accent: `#${cleanAccent}`,
        gray: `#${cleanGray}`,
        background: `#${finalBg}`,
      });

      // Store palette for style creation
      currentPalette = {
        accentPalette: {
          scale: palette.accentPalette.scale,
          scaleAlpha: palette.accentPalette.scaleAlpha,
        },
        grayPalette: {
          scale: palette.grayPalette.scale,
          scaleAlpha: palette.grayPalette.scaleAlpha,
        },
      };
    } catch (error) {
      showError(`Error generating palette: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  }
}

function displayColorPalette(containerId: string, colors: string[]) {
  const container = document.getElementById(containerId) as HTMLElement;
  if (!container) {
    console.error("Container not found:", containerId);
    return;
  }

  if (!colors || colors.length === 0) {
    console.error("No colors provided for:", containerId);
    container.innerHTML = "";
    return;
  }

  console.log(`Displaying ${colors.length} colors in ${containerId}:`, colors.slice(0, 3));

  container.innerHTML = "";

  colors.forEach((color, index) => {
    // Ensure color has # prefix
    const hexColor = color.startsWith("#") ? color : `#${color}`;
    
    const swatchItem = document.createElement("div");
    swatchItem.className = "color-swatch-item";

    const swatch = document.createElement("div");
    swatch.className = "color-swatch-preview";
    swatch.style.backgroundColor = hexColor;
    swatch.title = `${index}: ${hexColor}`;

    const label = document.createElement("div");
    label.className = "color-swatch-label";
    label.textContent = String(index);

    swatchItem.appendChild(swatch);
    swatchItem.appendChild(label);
    container.appendChild(swatchItem);
  });
  
  // Make sure the container is visible
  container.style.display = "flex";
}

function hideColorPalette(containerId: string) {
  const container = document.getElementById(containerId) as HTMLElement;
  if (container) {
    container.innerHTML = "";
  }
}

function showError(message: string) {
  const errorEl = document.getElementById("error-message") as HTMLElement;
  errorEl.textContent = message;
  errorEl.classList.add("show");
  setTimeout(() => {
    errorEl.classList.remove("show");
  }, 5000);
}

function showSuccess(message: string) {
  // Could use a toast notification here
  console.log(message);
}

function isValidHex(hex: string): boolean {
  // Remove # if present and check if it's a valid 6-digit hex
  const cleanHex = hex.replace("#", "").toUpperCase();
  return /^[A-F0-9]{6}$/.test(cleanHex);
}
