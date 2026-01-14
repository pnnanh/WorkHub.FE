/**
 * FormDatePicker wrapper for react-hook-form (native input type=date)
 */

import { Controller, FieldValues, Control, Path } from 'react-hook-form';
import Input, { InputProps } from '../ui/Input';
import Label from '../ui/Label';
import FormError from './FormError';

export interface FormDatePickerProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  inputProps?: InputProps;
  hideError?: boolean;
}

const FormDatePicker = <T extends FieldValues>({ name, control, label, inputProps, hideError }: FormDatePickerProps<T>) => {
  return (
    <div className="space-y-1">
      {label && <Label htmlFor={name}>{label}</Label>}
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <>
            <Input id={name} type="date" {...field} {...inputProps} />
            {!hideError && <FormError message={fieldState.error?.message} />}
          </>
        )}
      />
    </div>
  );
};

export default FormDatePicker;
