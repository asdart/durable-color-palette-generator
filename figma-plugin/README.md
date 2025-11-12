# Radix Color Generator - Figma Plugin

A Figma plugin for generating custom Radix color palettes and creating color styles.

## Features

- Generate custom accent color palettes
- Generate custom gray color palettes
- Light and dark mode support
- Create Figma color styles from generated palettes
- Real-time preview of color scales

## Development

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Setup

1. Install dependencies:
```bash
cd figma-plugin
npm install
```

2. Build the plugin:
```bash
npm run build
```

3. Watch for changes during development:
```bash
npm run watch
```

### Loading the Plugin in Figma

1. Open Figma Desktop app
2. Go to Plugins → Development → Import plugin from manifest...
3. Select the `manifest.json` file in the `figma-plugin` directory
4. The plugin will appear in Plugins → Development → Radix Color Generator

## Usage

1. Open the plugin from Plugins → Development → Radix Color Generator
2. Choose Light or Dark mode
3. Pick your accent color, gray color, and background color
4. Preview the generated palette
5. Optionally enter a style name prefix
6. Click "Create Styles" to add the colors as Figma paint styles

## Project Structure

```
figma-plugin/
├── manifest.json          # Plugin manifest
├── code.ts               # Plugin code (runs in Figma)
├── ui.ts                 # UI code (runs in iframe)
├── ui.html               # UI HTML
├── lib/                  # Color generation library
│   ├── constants.ts
│   ├── generateColorPalette.ts
│   └── ...
└── package.json          # Dependencies and build scripts
```

## Building

The plugin uses esbuild to bundle TypeScript and dependencies:

- `code.ts` → `code.js` (plugin code)
- `ui.ts` → `ui.js` (UI code, includes color generation library)

## Notes

- The color generation library is bundled with the UI code
- All dependencies (colorjs.io, @radix-ui/colors, etc.) are included in the bundle
- The plugin creates paint styles in Figma that can be used throughout your designs

