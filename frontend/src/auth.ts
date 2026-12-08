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
