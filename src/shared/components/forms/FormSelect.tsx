/**
 * FormSelect wrapper for react-hook-form
 */

import { Controller, FieldValues, Control, Path } from 'react-hook-form';
import Select, { SelectProps } from '../ui/Select';
import Label from '../ui/Label';
import FormError from './FormError';

export interface FormSelectProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  selectProps?: SelectProps;
  hideError?: boolean;
}

const FormSelect = <T extends FieldValues>({ name, control, label, selectProps, hideError }: FormSelectProps<T>) => {
  return (
    <div className="space-y-1">
      {label && <Label htmlFor={name}>{label}</Label>}
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <>
            <Select id={name} {...field} {...selectProps}>
              {selectProps?.children}
            </Select>
            {!hideError && <FormError message={fieldState.error?.message} />}
          </>
        )}
      />
    </div>
  );
};

export default FormSelect;
