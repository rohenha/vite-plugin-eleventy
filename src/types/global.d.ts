import type { ViteDevServer, UserConfig as ViteConfig } from "vite";

declare global {
	type VitePluginEleventyOptions = {
		isProd: boolean;
		outputDir?: string;
		eleventyDir?: string;
		srcDir?: string;
		assetsDir?: string;
		eleventyArgs?: string[];
	}
	
	type runEleventyServerOptions = {
		eleventyArgs?: string[];
	}
	
	type watcherOptions = {
		watchDir?: string;
		server: ViteDevServer;
	}
	
	type configureHtmlInputsOptions = {
		config: ViteConfig;
		eleventyDir: string;
		assetsDir: string;
	}
}

{}
