"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.middlewareRoutes = void 0;
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
/**
 * @description Middleware to serve Eleventy generated HTML files during development
 * @param eleventyDir The directory where Eleventy outputs HTML files
 * @param req The HTTP request object
 * @param res The HTTP response object
 * @param next The next middleware function
 * @return void
 */
const middlewareRoutes = (eleventyDir, req, res, next) => {
    let filePath = '';
    if (req.url) {
        // Check if the URL ends with '/' or '.html' to serve index.html or the HTML file
        if (req.url.endsWith('/') || req.url.endsWith('.html')) {
            let filePath = req.url === '/' ? '/index.html' : req.url;
            if (req.url.endsWith('/') && !req.url.endsWith('index.html')) {
                filePath = req.url + 'index.html';
            }
            const fullPath = path_1.default.join(process.cwd(), eleventyDir, filePath);
            if ((0, fs_1.existsSync)(fullPath)) {
                // Laisser Vite servir le fichier depuis _dist
                req.url = `/${eleventyDir}${filePath}`;
            }
        }
        // Check if the URL is a directory without trailing slash to serve index.html
        const urlSplitted = req.url.split('/');
        const lastSegment = urlSplitted[urlSplitted.length - 1];
        if (lastSegment && !lastSegment.includes('.')) {
            filePath = req.url + '/index.html';
            const fullPath = path_1.default.join(process.cwd(), eleventyDir, filePath);
            if ((0, fs_1.existsSync)(fullPath)) {
                req.url = `/${eleventyDir}${filePath}`;
            }
        }
    }
    next();
};
exports.middlewareRoutes = middlewareRoutes;
