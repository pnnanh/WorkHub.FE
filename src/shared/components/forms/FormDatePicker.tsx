/**
 * FormDatePicker - Form date input wrapper component for react-hook-form
 * Provides integrated error handling using native HTML5 date input
 */

import { Controller, FieldValues, Control, Path } from 'react-hook-form';
import Input, { InputProps } from '../ui/Input';
import FormError from './FormError';

export interface FormDatePickerProps<T extends FieldValues> {
  /** Field name path for react-hook-form */
  name: Path<T>;
  /** React-hook-form control object */
  control: Control<T>;
  /** Label text displayed above input */
  label?: string;
  /** Additional props to pass to Input component (excludes type, label, value, onChange, name, id) */
  inputProps?: Omit<InputProps, 'label' | 'value' | 'onChange' | 'name' | 'id' | 'type'>;
  /** Hide error message display */
  hideError?: boolean;
  /** CSS classes for container div (defaults to spacing) */
  containerClassName?: string;
  /** CSS classes for error message */
  errorClassName?: string;
}

/**
 * FormDatePicker - Controlled date picker using native input[type=date]
 *
 * @example
 * const { control } = useForm<FormData>();
 * <FormDatePicker
 *   name="birthDate"
 *   control={control}
 *   label="Date of Birth"
 * />
 */
const FormDatePicker = <T extends FieldValues>({
  name,
  control,
  label,
  inputProps,
  hideError,
  containerClassName = 'space-y-1.5',
  errorClassName,
}: FormDatePickerProps<T>) => {
  return (
    <div className={containerClassName}>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <>
            <Input id={name} type="date" {...field} {...inputProps} label={label} />
            {!hideError && <FormError message={fieldState.error?.message} className={errorClassName} />}
          </>
        )}
      />
    </div>
  );
};

FormDatePicker.displayName = 'FormDatePicker';

export default FormDatePicker;
