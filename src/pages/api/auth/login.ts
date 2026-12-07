import type { APIRoute } from "astro";
import { API_BASE_URL } from "../../../lib/api";
import { authApiHeaders, redirectWithCookies, safeReturnPath } from "../../../lib/auth";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
	const form = await request.formData();
	const email = String(form.get("email") ?? "").trim();
	const password = String(form.get("password") ?? "");
	const returnTo = safeReturnPath(String(form.get("return_to") ?? ""), "/account");
	if (!email || !password) return Response.redirect(new URL("/login?error=missing_fields", request.url), 303);
	try {
		const headers = authApiHeaders(request);
		headers.set("Content-Type", "application/json");
		const response = await fetch(`${API_BASE_URL}/api/auth/sign-in/email`, {
			method: "POST", headers, body: JSON.stringify({ email, password, callbackURL: new URL(returnTo, request.url).toString() }),
		});
		if (!response.ok) {
			const payload = await response.json().catch(() => null) as { code?: string } | null;
			const target = new URL("/login", request.url);
			target.searchParams.set("error", payload?.code?.toUpperCase().includes("EMAIL_NOT_VERIFIED") ? "email_unverified" : "invalid_credentials");
			target.searchParams.set("return_to", returnTo);
			return Response.redirect(target, 303);
		}
		return redirectWithCookies(response.headers, new URL(returnTo, request.url));
	} catch {
		return Response.redirect(new URL("/login?error=api_unavailable", request.url), 303);
	}
};
