// Route prefix rules shared by the backend (builder, audit) and the frontend (preview).
// The standards define the prefix once, for example "/api/v1". The version of each API is appended to it.
// Example: standards "/api/v1" + version "v2" + base path "/payments" → "/api/v2/payments".

// Removes a trailing version from the standards prefix: "/api/v1" → "/api".
export function standardsBase(stdPrefix: string): string {
  return stdPrefix.replace(/\/v\d+.*$/, '');
}

// The root that every endpoint of an API starts with: "/api" + "/v2".
export function apiRoot(stdPrefix: string, version: string): string {
  return `${standardsBase(stdPrefix)}/${version}`;
}
