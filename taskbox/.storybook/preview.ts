import type { Preview } from "@storybook/react-vite";

const preview: Preview = {
  parameters: {
    options: {
      storySort: {
        order: ['France Travail', ['Présentation', 'Formulaires', 'Navigation', 'Feedback', 'Fenêtres', 'Structure', 'Données', 'Accessibilité', 'Directives', 'Infrastructure'], '*'],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
};

export default preview;
