import { randomBytes } from "node:crypto";
import type { RequestHandler } from "express";

export const accountDeletionPage: RequestHandler = (_req, res) => {
  const nonce = randomBytes(16).toString("base64");
  res
    .set(
      "Content-Security-Policy",
      `default-src 'none'; connect-src 'self'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`,
    )
    .set("Referrer-Policy", "no-referrer")
    .type("html").send(`<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Delete your Kannada Daily account</title>
<style nonce="${nonce}">
  body { margin: 0; background: #f8f5ec; color: #193128; font: 16px/1.55 system-ui; }
  main { max-width: 32rem; margin: 4rem auto; padding: 0 1.25rem; }
  form { display: grid; gap: .75rem; margin-top: 1.5rem; }
  input, button { box-sizing: border-box; font: inherit; padding: .75rem; border-radius: .65rem; }
  input { width: 100%; border: 1px solid #69766c; }
  button { background: #8c3025; color: white; border: none; }
  button:disabled { opacity: .65; }
  form[hidden] { display: none; }
</style>
<main>
  <header>Kannada Daily</header>
  <h1>Delete your account</h1>
  <p>Enter your Kannada Daily username and password to permanently delete your account, synced learning progress, bookmarks, and settings. Guest progress stored on a device is managed separately in the app.</p>
  <form id="delete-form">
    <label for="username">Username</label>
    <input id="username" name="username" autocomplete="username" required minlength="3" maxlength="30">
    <label for="password">Password</label>
    <input id="password" name="password" type="password" autocomplete="current-password" required maxlength="128">
    <button type="submit">Permanently delete account</button>
  </form>
  <p id="status" role="status"></p>
</main>
<script nonce="${nonce}">
  const form = document.querySelector('#delete-form');
  const status = document.querySelector('#status');
  const button = form.querySelector('button');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled || !window.confirm('Delete this Kannada Daily account and its synced progress?')) return;
    button.disabled = true;
    status.textContent = 'Deleting your account…';
    try {
      const body = JSON.stringify(Object.fromEntries(new FormData(form)));
      const response = await fetch('/api/learning-account/delete', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin' });
      if (response.status === 204) {
        form.reset();
        form.hidden = true;
        status.textContent = 'Your Kannada Daily account and synced progress were deleted.';
      } else {
        status.textContent = response.status === 401 ? 'The username or password is incorrect.' : response.status === 429 ? 'Too many attempts. Try again later.' : 'Could not delete the account. Try again.';
      }
    } catch {
      status.textContent = 'Could not connect. Try again when you’re online.';
    } finally {
      form.querySelector('#password').value = '';
      button.disabled = false;
    }
  });
</script>
</html>`);
};
