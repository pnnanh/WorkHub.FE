/**
 * FormSelect - Form select dropdown wrapper component for react-hook-form
 * Provides integrated error handling and theme-based styling for dropdown selection
 */

import { Controller, FieldValues, Control, Path } from 'react-hook-form';
import clsx from 'clsx';
import Select, { SelectProps } from '../ui/Select';
import Label from '../ui/Label';
import FormError from './FormError';

export interface FormSelectProps<T extends FieldValues> {
  /** Field name path for react-hook-form */
  name: Path<T>;
  /** React-hook-form control object */
  control: Control<T>;
  /** Label text displayed above select */
  label?: string;
  /** Additional props to pass to Select component */
  selectProps?: SelectProps;
  /** Hide error message display */
  hideError?: boolean;
  /** CSS classes for container div (defaults to spacing) */
  containerClassName?: string;
  /** CSS classes for error message */
  errorClassName?: string;
  /** CSS classes for label element */
  labelClassName?: string;
}

/**
 * FormSelect - Controlled dropdown select with error handling
 *
 * @example
 * const { control } = useForm<FormData>();
 * <FormSelect
 *   name="country"
 *   control={control}
 *   label="Select Country"
 *   selectProps={{
 *     options: [
 *       { value: 'us', label: 'United States' },
 *       { value: 'vn', label: 'Vietnam' }
 *     ]
 *   }}
 * />
 */
const FormSelect = <T extends FieldValues>({
  name,
  control,
  label,
  selectProps,
  hideError,
  containerClassName = 'space-y-1.5',
  errorClassName,
  labelClassName,
}: FormSelectProps<T>) => {
  return (
    <div className={containerClassName}>
      {label && (
        <Label
          htmlFor={name}
          className={clsx('block text-sm font-medium text-(--foreground)', labelClassName)}
        >
          {label}
        </Label>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <>
            <Select id={name} {...field} {...selectProps}>
              {selectProps?.children}
            </Select>
            {!hideError && <FormError message={fieldState.error?.message} className={errorClassName} />}
          </>
        )}
      />
    </div>
  );
};

FormSelect.displayName = 'FormSelect';

export default FormSelect;
