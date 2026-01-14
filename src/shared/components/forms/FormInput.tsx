/**
 * FormInput wrapper for react-hook-form
 */

import { Controller, FieldValues, Control, Path } from 'react-hook-form';
import Input, { InputProps } from '../ui/Input';
import Label from '../ui/Label';
import FormError from './FormError';

export interface FormInputProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  inputProps?: InputProps;
  hideError?: boolean;
}

const FormInput = <T extends FieldValues>({ name, control, label, inputProps, hideError }: FormInputProps<T>) => {
  return (
    <div className="space-y-1">
      {label && <Label htmlFor={name}>{label}</Label>}
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <>
            <Input id={name} {...field} {...inputProps} />
            {!hideError && <FormError message={fieldState.error?.message} />}
          </>
        )}
      />
    </div>
  );
};

export default FormInput;
