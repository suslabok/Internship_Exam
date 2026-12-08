import {
  ApolloClient,
  ApolloLink,
  CombinedGraphQLErrors,
  HttpLink,
  InMemoryCache,
} from "@apollo/client";
import { SetContextLink } from "@apollo/client/link/context";
import { ErrorLink } from "@apollo/client/link/error";

// Small helpers for the JWT saved in the browser
const KEY = "task_token";

export const getToken = () => localStorage.getItem(KEY);
export const saveToken = (token: string) => localStorage.setItem(KEY, token);

// A full page load also clears Apollo's cache,
// so the next user never sees the previous user's tasks.
export function logout(expired = false) {
  localStorage.removeItem(KEY);
  window.location.assign(expired ? "/login?expired=1" : "/login");
}

// If another tab logs in or out, reload so both tabs show the same account
window.addEventListener("storage", (event) => {
  if (event.key === KEY) window.location.reload();
});

// Adds "Authorization: Bearer <token>" to every request
const authLink = new SetContextLink(({ headers }) => {
  const token = getToken();
  return {
    headers: { ...headers, ...(token && { authorization: `Bearer ${token}` }) },
  };
});

// If the server rejects the token, remove it and go back to login
const errorLink = new ErrorLink(({ error }) => {
  if (
    CombinedGraphQLErrors.is(error) &&
    error.errors.some((e) => e.extensions?.code === "UNAUTHENTICATED")
  ) {
    logout(true);
  }
});

const httpLink = new HttpLink({
  uri: import.meta.env.VITE_API_URL || "http://localhost:8000/graphql",
});

export const client = new ApolloClient({
  link: ApolloLink.from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache(),
});

// Server messages are safe to show; anything else is a connection problem
export const errorText = (error: unknown) =>
  CombinedGraphQLErrors.is(error)
    ? error.message
    : "Cannot reach the server. Check that the backend is running, then try again.";
