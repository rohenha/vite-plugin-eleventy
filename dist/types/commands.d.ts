import { ChildProcess } from 'child_process';
import './types/global';
/**
 * @description Start Eleventy in watch mode as a child process
 * @param {runEleventyServerOptions} options - Options for running Eleventy
 * @returns {Promise<ChildProcess>} - The spawned Eleventy child process
 */
export declare const runEleventyServer: ({ eleventyArgs }: runEleventyServerOptions) => Promise<ChildProcess>;
/**
 * @description Run Eleventy build as a child process
 * @param {string[]} eleventyArgs - Additional arguments for Eleventy
 * @returns {Promise<void>}
 */
export declare const runEleventyBuild: (eleventyArgs?: string[]) => Promise<void>;
/**
 * @description Start a file watcher on the Eleventy output directory to trigger Vite full reloads
 * @param {watcherOptions} options - Options for the watcher
 * @returns {FSWatcher} - The file watcher instance
 */
export declare const startWatcher: ({ watchDir, server }: watcherOptions) => import("chokidar").FSWatcher;
/**
 * @description Configure Vite build inputs to include HTML files from Eleventy output
 * @param {configureHtmlInputsOptions} options - Options for configuring HTML inputs
 * @return {Promise<void>}
 */
export declare const configureHtmlInputs: ({ config, eleventyDir, assetsDir }: configureHtmlInputsOptions) => Promise<void>;
