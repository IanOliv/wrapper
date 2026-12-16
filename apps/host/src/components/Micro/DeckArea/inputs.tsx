// The raw range/select inputs that lived here were replaced by the shared
// workbench controls (`DeckDevelopment/SliderRow`, MUI `Select`); only the
// shapes `utils.ts` still speaks remain.

export interface ScalarPosition {
  initial: number;
  scalar: number;
  metric: string;
}

export interface AttributeDetailsProps {
  name?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  metric?: string;
}
