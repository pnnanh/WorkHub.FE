import type { TFunction } from 'i18next';

type TranslationMap<T extends string> = Record<T, string>;

export const createLocalizedCopy = <T extends string>(
  t: TFunction,
  translationMap: TranslationMap<T>
): Record<T, string> => {
  const entries = Object.entries(translationMap) as Array<[T, string]>;

  return Object.fromEntries(
    entries.map(([key, translationKey]) => [key, t(translationKey)])
  ) as Record<T, string>;
};

export const createLocalizedOptions = <T extends string>(
  t: TFunction,
  translationMap: TranslationMap<T>
): Array<{ value: T; label: string }> => {
  const localizedCopy = createLocalizedCopy(t, translationMap);

  return (Object.entries(localizedCopy) as Array<[T, string]>).map(([value, label]) => ({
    value,
    label,
  }));
};