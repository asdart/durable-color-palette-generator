# Quick Start Guide

## Installation

1. Navigate to the plugin directory:
```bash
cd figma-plugin
```

2. Install dependencies:
```bash
npm install
```

3. Build the plugin:
```bash
npm run build
```

This will create `code.js` and `ui.js` files that Figma needs.

## Loading in Figma

1. Open Figma Desktop app (plugins don't work in the browser)
2. Go to **Plugins** → **Development** → **Import plugin from manifest...**
3. Select the `manifest.json` file in the `figma-plugin` directory
4. The plugin will appear in **Plugins** → **Development** → **Radix Color Generator**

## Development

While developing, use watch mode to automatically rebuild on changes:

```bash
npm run watch
```

Then reload the plugin in Figma (right-click the plugin → **Reload**)

## Usage

1. Open the plugin
2. Select **Light** or **Dark** mode
3. Pick your colors:
   - **Accent Color**: Your brand/accent color
   - **Gray Color**: Base gray tone
   - **Background Color**: Background color (auto-updates with theme)
4. Preview the generated palette
5. (Optional) Enter a style name prefix
6. Click **Create Styles** to add colors as Figma paint styles

The plugin will create:
- Accent color scale (12 colors: 0-11)
- Accent alpha variants (12 colors)
- Gray color scale (12 colors: 0-11)
- Gray alpha variants (12 colors)

Total: **48 color styles** per palette!

