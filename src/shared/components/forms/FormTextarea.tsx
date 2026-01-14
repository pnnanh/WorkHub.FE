/**
 * FormTextarea wrapper for react-hook-form
 */

import { Controller, FieldValues, Control, Path } from 'react-hook-form';
import Textarea, { TextareaProps } from '../ui/Textarea';
import Label from '../ui/Label';
import FormError from './FormError';

export interface FormTextareaProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  textareaProps?: TextareaProps;
  hideError?: boolean;
}

const FormTextarea = <T extends FieldValues>({ name, control, label, textareaProps, hideError }: FormTextareaProps<T>) => {
  return (
    <div className="space-y-1">
      {label && <Label htmlFor={name}>{label}</Label>}
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <>
            <Textarea id={name} {...field} {...textareaProps} />
            {!hideError && <FormError message={fieldState.error?.message} />}
          </>
        )}
      />
    </div>
  );
};

export default FormTextarea;
