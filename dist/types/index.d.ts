import './types/global';
/**
 * @description Vite plugin to integrate Eleventy static site generator
 * @param {VitePluginEleventyOptions} options - Plugin configuration options
 * @returns {Plugin} - Vite plugin instance
 */
export default function vitePluginEleventy({ outputDir, eleventyDir, srcDir, assetsDir, eleventyArgs }: VitePluginEleventyOptions): Plugin;
