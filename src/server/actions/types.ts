/** Resultado estándar de una Server Action que se consume desde un form. */
export type ActionState = {
  error?: string;
  success?: boolean;
  /** Errores por campo (mapea al name del input). */
  fieldErrors?: Record<string, string[]>;
};

export const initialActionState: ActionState = {};
