// Implémentation du composant DatePicker

import { useId } from 'react';
import './DatePicker.css';

export interface DatePickerProps {
    label: string;
    disabled?: boolean;
    required?: boolean;
    defaultValue?: string;
    min?: string;
    max?: string;
}

export function DatePicker({
    label,
    disabled = false,
    required = false,
    defaultValue,
    min,
    max
}: DatePickerProps) {

    const id = useId();

    return (
        <div className="datepicker">
            <label htmlFor={id}>
                {label}
                {required && ' *'}
            </label>

            <input
                id={id}
                type="date"
                disabled={disabled}
                required={required}
                defaultValue={defaultValue}
                min={min}
                max={max}
            />
        </div>
    );
}