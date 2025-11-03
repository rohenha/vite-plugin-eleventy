"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.configureHtmlInputs = exports.startWatcher = exports.runEleventyBuild = exports.runEleventyServer = void 0;
// Dependencies
const child_process_1 = require("child_process");
const chokidar_1 = require("chokidar");
const glob_1 = require("glob");
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
require("./types/global");
// Local imports
const utils_1 = require("./utils");
/**
 * @description Render log data with a specific prefix
 * @param {Buffer} data - The log data
 * @param {string} prefix - The prefix to add before the log
 * @return {void}
 */
const renderLog = (data, prefix) => {
    const content = data.toString().trim();
    if (content.length > 0) {
        console.log(`${prefix}${content}`);
    }
};
/**
 * @description Start Eleventy in watch mode as a child process
 * @param {runEleventyServerOptions} options - Options for running Eleventy
 * @returns {Promise<ChildProcess>} - The spawned Eleventy child process
 */
const runEleventyServer = async ({ eleventyArgs = [] }) => {
    console.log(`🔄 Starting Eleventy server ...`);
    const child = (0, child_process_1.spawn)('npx', ['eleventy', '--watch', '--quiet', ...eleventyArgs], {
        stdio: ['pipe', 'pipe', 'pipe'],
        shell: true
    });
    child.stdout.on('data', (data) => renderLog(data, '🔎'));
    child.stderr.on('data', (data) => renderLog(data, '❗️'));
    child.on('close', () => {
        console.log(`🏁 Stopping Eleventy server ...`);
    });
    child.on('error', (error) => {
        new Error(`Eleventy build failed: ${error.message}`);
    });
    return child;
};
exports.runEleventyServer = runEleventyServer;
/**
 * @description Run Eleventy build as a child process
 * @param {string[]} eleventyArgs - Additional arguments for Eleventy
 * @returns {Promise<void>}
 */
const runEleventyBuild = async (eleventyArgs = []) => {
    return new Promise((resolve, reject) => {
        console.log('🚀 Starting Eleventy build for production...');
        const child = (0, child_process_1.spawn)('npx', ['eleventy', ...eleventyArgs], {
            stdio: ['pipe', 'pipe', 'pipe'],
            shell: true
        });
        child.stdout.on('data', (data) => renderLog(data, '🔎'));
        child.stderr.on('data', (data) => renderLog(data, '❗️'));
        child.on('close', (code) => {
            if (code === 0) {
                console.log('✅ Eleventy build completed successfully.');
                resolve();
            }
            else {
                reject(new Error(`Eleventy build failed with code ${code}`));
            }
        });
        child.on('error', (error) => {
            reject(new Error(`Eleventy build failed: ${error.message}`));
        });
    });
};
exports.runEleventyBuild = runEleventyBuild;
/**
 * @description Start a file watcher on the Eleventy output directory to trigger Vite full reloads
 * @param {watcherOptions} options - Options for the watcher
 * @returns {FSWatcher} - The file watcher instance
 */
const startWatcher = ({ watchDir = '_site/**/*.html', server }) => {
    const watcher = (0, chokidar_1.watch)(watchDir, {
        ignored: /node_modules/,
        persistent: true,
        ignoreInitial: true // ignore initials events
    });
    const debounceChange = (0, utils_1.debounce)(() => {
        console.log('🔄 HTML files changed, triggering full reload...');
        server.ws.send({ type: 'full-reload' });
    }, 50);
    watcher.on('change', () => {
        debounceChange();
    });
    watcher.on('add', () => {
        debounceChange();
    });
    watcher.on('unlink', () => {
        debounceChange();
    });
    return watcher;
};
exports.startWatcher = startWatcher;
/**
 * @description Configure Vite build inputs to include HTML files from Eleventy output
 * @param {configureHtmlInputsOptions} options - Options for configuring HTML inputs
 * @return {Promise<void>}
 */
const configureHtmlInputs = async ({ config, eleventyDir, assetsDir }) => {
    console.log('🛠️ Configuring HTML inputs for Vite build...');
    const htmlFiles = glob_1.glob.sync(`${eleventyDir}/**/*.html`);
    if (htmlFiles.length > 0) {
        const inputs = {};
        // Copy all HTML files
        htmlFiles.forEach(async (file) => {
            const relativePath = path_1.default.relative(eleventyDir, file);
            const key = relativePath.replace(/\.html$/, '').replace(/[\/\\]/g, '-') || 'index';
            inputs[key] = path_1.default.resolve(file);
        });
        // Copy assets folder
        const assetsSourcePath = path_1.default.resolve(assetsDir);
        const assetsDestPath = path_1.default.join(eleventyDir, 'assets');
        if (fs_1.default.existsSync(assetsSourcePath)) {
            (0, utils_1.copyDirectory)(assetsSourcePath, assetsDestPath);
        }
        // Copy public folder
        const publicSourcePath = path_1.default.resolve('public');
        const publicDestPath = path_1.default.join(eleventyDir, 'public');
        if (fs_1.default.existsSync(publicSourcePath)) {
            (0, utils_1.copyDirectory)(publicSourcePath, publicDestPath);
        }
        // Configure vite to use the eleventyDir as root and set the inputs
        config.root = eleventyDir;
        config.build = config.build || {};
        config.build.rollupOptions = config.build.rollupOptions || {};
        config.build.rollupOptions.input = inputs;
        console.log('📄 Files added:', Object.keys(inputs).join(', '));
    }
};
exports.configureHtmlInputs = configureHtmlInputs;
