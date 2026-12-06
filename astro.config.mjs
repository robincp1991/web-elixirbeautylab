// @ts-check
import { defineConfig } from "astro/config";
import vue from '@astrojs/vue';
import tailwindcss from "@tailwindcss/vite";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

import cloudflare from "@astrojs/cloudflare";

// https://astro.build/config
export default defineConfig({
	vite: {
		plugins: [tailwindcss()],
	},
	site: "https://elixirbeautylab.com",
	integrations: [mdx(), sitemap(),vue()],
	adapter: cloudflare({
		// @ts-ignore
		platformProxy: {
			enabled: true,
		},
	}),
});
