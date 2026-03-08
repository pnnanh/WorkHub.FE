/**
 * FormTextarea - Form textarea wrapper component for react-hook-form integration
 * Provides integrated error handling and theme-based styling for multi-line text input
 */

import { Controller, FieldValues, Control, Path } from 'react-hook-form';
import Textarea, { TextareaProps } from '../ui/Textarea';
import FormError from './FormError';

export interface FormTextareaProps<T extends FieldValues> {
  /** Field name path for react-hook-form */
  name: Path<T>;
  /** React-hook-form control object */
  control: Control<T>;
  /** Label text displayed above textarea */
  label?: string;
  /** Additional props to pass to Textarea component */
  textareaProps?: TextareaProps;
  /** Hide error message display */
  hideError?: boolean;
  /** CSS classes for container div (defaults to spacing) */
  containerClassName?: string;
  /** CSS classes for error message */
  errorClassName?: string;
}

/**
 * FormTextarea - Controlled form textarea with error handling
 *
 * @example
 * const { control } = useForm<FormData>();
 * <FormTextarea
 *   name="description"
 *   control={control}
 *   label="Description"
 *   textareaProps={{ placeholder: 'Enter description...', rows: 4 }}
 * />
 */
const FormTextarea = <T extends FieldValues>({
  name,
  control,
  label,
  textareaProps,
  hideError,
  containerClassName = 'space-y-1.5',
  errorClassName,
}: FormTextareaProps<T>) => {
  return (
    <div className={containerClassName}>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <>
            <Textarea id={name} {...field} {...textareaProps} label={label ?? textareaProps?.label} />
            {!hideError && <FormError message={fieldState.error?.message} className={errorClassName} />}
          </>
        )}
      />
    </div>
  );
};

FormTextarea.displayName = 'FormTextarea';

export default FormTextarea;
