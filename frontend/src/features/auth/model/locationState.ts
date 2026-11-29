
export interface RedirectTarget {
  pathname: string;
  search: string;
  hash: string;
}

export interface AuthLocationState {
  /** Where the user wanted to go before being sent to the login page. */
  from?: RedirectTarget;
  /** Set by the register page so the login form can be pre-filled. */
  registeredEmail?: string;
}

function isRedirectTarget(value: unknown): value is RedirectTarget {
  return (
    typeof value === 'object' &&
    value !== null &&
    'pathname' in value &&
    typeof value.pathname === 'string' &&
    'search' in value &&
    typeof value.search === 'string' &&
    'hash' in value &&
    typeof value.hash === 'string'
  );
}

export function readAuthLocationState(state: unknown): AuthLocationState {
  if (typeof state !== 'object' || state === null) {
    return {};
  }
  const result: AuthLocationState = {};
  if ('from' in state && isRedirectTarget(state.from)) {
    result.from = state.from;
  }
  if ('registeredEmail' in state && typeof state.registeredEmail === 'string') {
    result.registeredEmail = state.registeredEmail;
  }
  return result;
}