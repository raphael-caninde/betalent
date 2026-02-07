import '@clickmax/user/styles/tailwind.css';
import '@clickmax/user/styles/globals.css';
import { roboto } from '@clickmax/user/styles/fonts';

import './fonts.css'

/** @type { import('@storybook/react').Preview } */
const preview = {
  parameters: {
    actions: { argTypesRegex: "^on[A-Z].*" },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
};

export default preview;

export const decorators = [
  (Story) => (
      <div className={roboto.className}>
        <Story />
      </div>
  ),
];