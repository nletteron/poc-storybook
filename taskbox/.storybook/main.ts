import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|ts|tsx)"],
  staticDirs: ["../public"],
  // Storybook copies staticDirs. Disable Vite's second copy of public to avoid
  // concurrent mkdir/copy races on Windows for the framework bundles.
  viteFinal: async (config) => ({ ...config, publicDir: false }),
  addons: [
    "@chromatic-com/storybook",
    "@storybook/addon-docs",
    "@storybook/addon-vitest",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
};
export default config;
