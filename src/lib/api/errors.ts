/**
 * Error shape shared by the Next.js BFF Route Handlers and the browser API
 * client in `lib/api/account.ts`. `fieldErrors` maps a field name to a
 * user-facing message so forms can attach server errors to the right input.
 */
export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}
