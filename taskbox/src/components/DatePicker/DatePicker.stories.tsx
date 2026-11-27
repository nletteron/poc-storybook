import type { Meta, StoryObj } from '@storybook/react-vite';
import { DatePicker } from './DatePicker';

const meta = {
    title: 'Composants/Formulaires/DatePicker',
    component: DatePicker,
    tags: ['autodocs'],

    args: {
        label: 'Sélectionner une date'
    }

} satisfies Meta<typeof DatePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = {
    args: {
        disabled: true
    }
};

export const Required: Story = {
    args: {
        required: true
    }
};

export const WithValue: Story = {
    args: {
        defaultValue: '2026-11-27'
    }
};

export const RestrictedPeriod: Story = {
    args: {
        min: '2026-01-01',
        max: '2026-12-31'
    }
};