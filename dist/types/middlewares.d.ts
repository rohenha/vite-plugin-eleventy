/**
 * @description Middleware to serve Eleventy generated HTML files during development
 * @param eleventyDir The directory where Eleventy outputs HTML files
 * @param req The HTTP request object
 * @param res The HTTP response object
 * @param next The next middleware function
 * @return void
 */
export declare const middlewareRoutes: (eleventyDir: string, req: any, res: any, next: any) => void;
