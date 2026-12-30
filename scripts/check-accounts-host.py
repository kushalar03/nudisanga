"""Check a deployment with a disposable account and a verified TLS connection."""

import argparse
import json
import secrets
import ssl
import urllib.error
import urllib.parse
import urllib.request
import uuid


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def verify(origin, ca_file):
    base = "/api/learning-account"
    opener = urllib.request.build_opener(
        NoRedirect(),
        urllib.request.HTTPSHandler(context=ssl.create_default_context(cafile=ca_file)),
    )

    def request(path, status, body=None, *, token=None, headers=None):
        url = origin + path
        data = None if body is None else json.dumps(body).encode()
        request_headers = {"Accept": "application/json", **(headers or {})}
        if data is not None:
            request_headers["Content-Type"] = "application/json"
        if token is not None:
            request_headers["Authorization"] = f"Bearer {token}"
        req = urllib.request.Request(url, data, request_headers)
        try:
            reply = opener.open(req, timeout=45)
        except urllib.error.HTTPError as error:
            reply = error
        with reply:
            if reply.status != status:
                raise RuntimeError(f"{path}: received {reply.status}, expected {status}")
            return reply.headers, json.load(reply) if status != 204 else None

    _, health = request("/health", 200)
    if health != {"ok": True}:
        raise RuntimeError("Unexpected health response")
    request("/api/health", 404)
    credentials = {
        "username": f"check-{secrets.token_hex(8)}",
        "password": secrets.token_urlsafe(24),
    }
    request(base + "/login", 403, credentials, headers={"Origin": "https://example.invalid"})
    headers, registered = request(base + "/register", 200, credentials)
    try:
        if "no-store" not in headers.get("Cache-Control", "") or not headers.get(
            "Strict-Transport-Security"
        ):
            raise RuntimeError("Account response missing no-store or HSTS")
        token = registered["token"]
        before = registered["progress"]
        after = dict(before, onboarded=True, completed=["hello"], language="hi")
        update = {"accountId": registered["account"]["id"], "before": before, "after": after}
        request(base + "/sync", 401, update)
        request(base + "/sync", 401, dict(update, accountId=str(uuid.uuid4())), token=token)
        _, saved = request(base + "/sync", 200, update, token=token)
        if saved["progress"] != after:
            raise RuntimeError("Progress update did not persist")
        request(base + "/logout", 204, {}, token=token)
        request(base + "/sync", 401, update, token=token)
        _, signed_in = request(base + "/login", 200, credentials)
        if signed_in["progress"] != after:
            raise RuntimeError("Signing back in did not restore progress")
        browser_headers, browser_session = request(
            base + "/login", 200, credentials, headers={"Origin": origin}
        )
        cookie = browser_headers.get("Set-Cookie", "")
        flags = {part.strip().lower() for part in cookie.split(";")[1:]}
        if "token" in browser_session or not {"httponly", "secure", "samesite=strict"} <= flags:
            raise RuntimeError("Browser session cookie is missing required flags")
        request(base + "/sync", 403, update, headers={"Cookie": cookie.split(";", 1)[0]})
        _, setup = request(base + "/recovery-code", 200, credentials, token=signed_in["token"])
        restored_credentials = dict(credentials, password=secrets.token_urlsafe(24))
        recovery = dict(restored_credentials, code=setup["code"])
        request(base + "/recover", 204, recovery)
        credentials = restored_credentials
        request(base + "/recover", 401, recovery)
        request(base + "/sync", 401, update, token=signed_in["token"])
        _, recovered = request(base + "/login", 200, credentials)
        if recovered["account"] != registered["account"] or recovered["progress"] != after:
            raise RuntimeError("Recovery did not restore the original account and progress")
    finally:
        request(base + "/delete", 204, credentials)
    request(base + "/sync", 401, update, token=signed_in["token"])
    request(base + "/login", 401, credentials)
    print("Verified TLS, origin checks, session isolation, progress restore, one-time recovery, session revocation, and deletion.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("origin")
    parser.add_argument("--ca-file", help="Use a local test CA to verify a loopback deployment")
    args = parser.parse_args()
    url = urllib.parse.urlsplit(args.origin)
    if url.scheme != "https" or not url.hostname or args.origin != f"https://{url.netloc}" or url.username:
        parser.error("origin must be an exact HTTPS origin, without credentials or a path")
    verify(args.origin, args.ca_file)
