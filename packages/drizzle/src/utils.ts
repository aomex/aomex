export type TransactionMethod = (
  this: object,
  input: unknown,
  options?: unknown,
) => unknown;

export function isClientObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null;
}

export function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    isClientObject(value) && typeof (value as { then?: unknown }).then === 'function'
  );
}

export function isProxyable(value: unknown): value is object {
  return isClientObject(value) && !Array.isArray(value) && !isPromiseLike(value);
}

export function isTransactionMethod(value: unknown): value is TransactionMethod {
  return typeof value === 'function';
}
