/**
 * FormInput - Form input wrapper component for react-hook-form integration
 * Provides integrated error handling and theme-based styling
 */

import { Controller, FieldValues, Control, Path } from 'react-hook-form';
import Input, { InputProps } from '../ui/Input';
import FormError from './FormError';

export interface FormInputProps<T extends FieldValues> {
  /** Field name path for react-hook-form */
  name: Path<T>;
  /** React-hook-form control object */
  control: Control<T>;
  /** Label text displayed above input */
  label?: string;
  /** Additional props to pass to Input component */
  inputProps?: Omit<InputProps, 'label' | 'value' | 'onChange' | 'name' | 'id'>;
  /** Hide error message display */
  hideError?: boolean;
  /** CSS classes for container div (defaults to spacing) */
  containerClassName?: string;
  /** CSS classes for error message */
  errorClassName?: string;
}

/**
 * FormInput - Controlled form input with error handling
 *
 * @example
 * const { control } = useForm<FormData>();
 * <FormInput
 *   name="email"
 *   control={control}
 *   label="Email Address"
 *   inputProps={{ type: 'email', placeholder: 'your@email.com' }}
 * />
 */
const FormInput = <T extends FieldValues>({
  name,
  control,
  label,
  inputProps,
  hideError,
  containerClassName = 'space-y-1.5',
  errorClassName,
}: FormInputProps<T>) => {
  return (
    <div className={containerClassName}>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <>
            <Input id={name} {...field} {...inputProps} label={label} />
            {!hideError && <FormError message={fieldState.error?.message} className={errorClassName} />}
          </>
        )}
      />
    </div>
  );
};

FormInput.displayName = 'FormInput';

export default FormInput;
