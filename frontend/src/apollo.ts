import {
  ApolloClient,
  ApolloLink,
  CombinedGraphQLErrors,
  HttpLink,
  InMemoryCache,
} from "@apollo/client";
import { SetContextLink } from "@apollo/client/link/context";
import { ErrorLink } from "@apollo/client/link/error";
import { getToken, logout } from "./auth";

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
