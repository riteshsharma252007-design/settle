// The one place that talks to the server. Screens never call fetch() directly.

// A failed request, in a shape the screens can use.
export class ApiError extends Error {
  constructor(status, code, message, fields) {
    super(message);
    this.status = status; // HTTP status, or 0 when the network failed
    this.code = code; // for example 'CONFLICT' (the server's error codes)
    this.fields = fields; // optional { fieldName: 'what is wrong' }
  }
}

// Login, sign-up and refresh must never trigger a refresh: a 401 there is a real answer.
const NO_REFRESH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh'];

// Lets the app react when the session is truly gone (set by AuthContext in the next step).
let sessionExpiredHandler = () => {};
export function setSessionExpiredHandler(handler) {
  sessionExpiredHandler = handler;
}

// One real fetch call. The CSRF header is added to EVERY request, as the server requires.
async function send(path, method, body) {
   const headers = { 'X-Requested-With': 'fetch' };
  // Files go as they are; the browser writes their Content-Type itself.
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) {
    headers['Content-Type'] = 'application/json';
  }
  try {
    return await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined || isForm ? body : JSON.stringify(body),
    });
  } catch {
    // fetch only throws when no answer came back at all (offline, server down).
    throw new ApiError(0, 'NETWORK', 'Could not reach the server. Check your connection and try again.');
  }
}

// If a refresh is already running, everyone waits for that same one.
// Several refreshes at once would look like token theft to the server.
let refreshInFlight = null;

function refreshSession() {
  if (!refreshInFlight) {
    refreshInFlight = send('/auth/refresh', 'POST')
      .then((response) => response.ok)
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

// Turns the server's reply into data, or throws an ApiError.
async function readResponse(response) {
  // The body may be missing or not JSON (for example when the server is down).
  const payload = await response.json().catch(() => null);
  if (response.ok) {
    return payload?.data;
  }
  throw new ApiError(
    response.status,
    payload?.error?.code ?? 'UNKNOWN',
    payload?.error?.message ?? 'Something went wrong. Please try again.',
    payload?.error?.fields,
  );
}

export async function apiRequest(path, { method = 'GET', body } = {}) {
  let response = await send(path, method, body);

  if (response.status === 401 && !NO_REFRESH_PATHS.includes(path)) {
    const refreshed = await refreshSession();
    if (refreshed) {
      response = await send(path, method, body); // try the original request once more
    } else {
      sessionExpiredHandler();
    }
  }

  return readResponse(response);
}