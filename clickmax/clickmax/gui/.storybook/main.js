import path from 'path'

/** @type { import('@storybook/nextjs').StorybookConfig } */
const config = {
  stories: ["../stories/**/*.mdx", "../stories/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-links",
    "@storybook/addon-essentials",
    "@storybook/addon-interactions",
  ],
  framework: {
    name: "@storybook/nextjs",
    options: {
      nextConfigPath: path.resolve(__dirname, "../../web/user/next.config.mjs"),
    },
  },
  docs: {
    autodocs: "tag",
  },
  staticDirs: [{ from: path.resolve(__dirname, "../../web/user/public/images"), to : '/images' }],
  core: {
    builder: {
      name: '@storybook/builder-webpack5',
      options: {
        fsCache: true,
      },
    },
  },
  webpackFinal: async (config, { configType }) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(__dirname, "../../web/user"),
    };
    config.resolve.extensions.push(".js", ".jsx");
    return config;
  },
};

export default config;
