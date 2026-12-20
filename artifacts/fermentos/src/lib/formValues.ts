/**
 * Edit-form values for an update request. A cleared field has to be sent as
 * null: an undefined key is dropped from the JSON, and the server then keeps
 * the old value while the form reports it saved.
 */
export function numberOrNull(value: string | null | undefined): number | null {
  return value == null || String(value).trim() === "" ? null : Number(value);
}

export function textOrNull(value: string | null | undefined): string | null {
  return value == null || value.trim() === "" ? null : value;
}
