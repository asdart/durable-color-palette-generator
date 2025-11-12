const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

// Plugin to handle HTML imports
const htmlPlugin = {
  name: 'html-plugin',
  setup(build) {
    build.onResolve({ filter: /\.html$/ }, (args) => {
      return { path: args.path, namespace: 'html' };
    });

    build.onLoad({ filter: /.*/, namespace: 'html' }, (args) => {
      // Resolve the HTML file path relative to the plugin directory
      const pluginDir = __dirname;
      const htmlPath = path.resolve(pluginDir, args.path);
      const htmlContent = fs.readFileSync(htmlPath, 'utf8');
      return {
        contents: `export default ${JSON.stringify(htmlContent)};`,
        loader: 'js',
      };
    });
  },
};

const isWatch = process.argv.includes('--watch');

async function build() {
  const buildOptions = {
    entryPoints: ['code.ts'],
    bundle: true,
    outfile: 'code.js',
    target: 'es2017',
    format: 'esm',
    platform: 'node',
    plugins: [htmlPlugin],
  };

  const uiBuildOptions = {
    entryPoints: ['ui.ts'],
    bundle: true,
    outfile: 'ui.js',
    target: 'es2017',
    format: 'esm',
  };

  if (isWatch) {
    const ctx = await esbuild.context(buildOptions);
    const uiCtx = await esbuild.context(uiBuildOptions);
    await Promise.all([ctx.watch(), uiCtx.watch()]);
    console.log('👀 Watching for changes...');
  } else {
    await Promise.all([
      esbuild.build(buildOptions),
      esbuild.build(uiBuildOptions),
    ]);
    console.log('✅ Build complete!');
  }
}

build().catch((error) => {
  console.error('❌ Build failed:', error);
  process.exit(1);
});

