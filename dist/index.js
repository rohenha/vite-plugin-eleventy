"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = vitePluginEleventy;
// Dependencies
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
// Local imports
const middlewares_1 = require("./middlewares");
const commands_1 = require("./commands");
const utils_1 = require("./utils");
require("./types/global");
/**
 * @description Vite plugin to integrate Eleventy static site generator
 * @param {VitePluginEleventyOptions} options - Plugin configuration options
 * @returns {Plugin} - Vite plugin instance
 */
function vitePluginEleventy({ outputDir = '_site', eleventyDir = '_dist', srcDir = 'src', assetsDir = 'assets', eleventyArgs = [] }) {
    let eleventyProcess = null;
    let htmlWatcher = null;
    let isProd = false;
    return {
        name: 'vite-plugin-eleventy',
        // S'assurer que ce plugin s'exécute en dernier
        // @ts-ignore
        enforce: 'post',
        /**
         * @description Run Eleventy build before Vite build in production and set HTML inputs
         */
        async config(config, { command }) {
            isProd = command === 'build';
            if (command === 'build') {
                try {
                    fs_1.default.rmSync(eleventyDir, { recursive: true, force: true });
                    await (0, commands_1.runEleventyBuild)(eleventyArgs);
                    (0, commands_1.configureHtmlInputs)({ config, eleventyDir: eleventyDir, assetsDir });
                }
                catch (error) {
                    console.error('❗️ Eleventy build failed:', error);
                    throw error;
                }
            }
        },
        /**
         * @description Start Eleventy server and setup middleware for development
         */
        configureServer(server) {
            setTimeout(async () => {
                if (!eleventyProcess) {
                    eleventyProcess = await (0, commands_1.runEleventyServer)({
                        eleventyArgs: eleventyArgs
                    });
                }
            }, 100);
            server.middlewares.use(middlewares_1.middlewareRoutes.bind(null, eleventyDir));
            server.watcher.unwatch(`./${srcDir}/**/*`);
            server.watcher.unwatch(`./${eleventyDir}/**/*.html`);
            htmlWatcher = (0, commands_1.startWatcher)({
                watchDir: `./${eleventyDir}/**/*.html`,
                server
            });
        },
        /**
         * @description Cleanup and copy final build from eleventyDir to outputDir
         */
        async closeBundle() {
            if (isProd && fs_1.default.existsSync(eleventyDir)) {
                const tmpOutputPath = path_1.default.resolve(`${eleventyDir}/${outputDir}`);
                const finalOutputPath = path_1.default.resolve(outputDir);
                console.log('📦 Copying final build from temporary folder...');
                if (fs_1.default.existsSync(tmpOutputPath)) {
                    // Supprimer le dossier de destination s'il existe
                    if (fs_1.default.existsSync(finalOutputPath)) {
                        fs_1.default.rmSync(finalOutputPath, { recursive: true, force: true });
                    }
                    // Copier les fichiers du dossier temporaire
                    (0, utils_1.copyDirectory)(tmpOutputPath, finalOutputPath);
                    console.log(`✅ Build copied on final destination`);
                }
                // Nettoyer le dossier temporaire
                fs_1.default.rmSync(eleventyDir, { recursive: true, force: true });
                console.log('🧹 Tmp folder removed');
            }
        },
        /**
         * @description Cleanup Eleventy process on build end
         */
        async buildEnd() {
            if (eleventyProcess) {
                eleventyProcess.kill();
                eleventyProcess = null;
            }
            if (htmlWatcher) {
                htmlWatcher.close();
                htmlWatcher = null;
            }
        },
    };
}
