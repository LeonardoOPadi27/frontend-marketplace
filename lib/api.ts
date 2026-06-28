const DEFAULT_API_URL = "http://localhost:3001/api";

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL
).replace(/\/$/, "");

export const BROWSER_API_URL = "/api";
