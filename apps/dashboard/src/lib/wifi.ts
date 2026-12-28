/** Same limits as public.hotel_wifi, so staff get a clear message first. */
export interface WifiInput {
  ssid: string;
  /** null means an open network. */
  password: string | null;
}

export type WifiErrors = Partial<Record<keyof WifiInput, "ssidInvalid" | "passwordInvalid">>;

export function validateWifi({ ssid, password }: WifiInput): WifiErrors {
  const errors: WifiErrors = {};
  const bytes = new TextEncoder().encode(ssid).length;
  if (ssid !== ssid.trim() || bytes < 1 || bytes > 32) errors.ssid = "ssidInvalid";
  if (password !== null && !/^[ -~]{8,63}$/.test(password)) errors.password = "passwordInvalid";
  return errors;
}
