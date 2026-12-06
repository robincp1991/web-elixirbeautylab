import type { APIRoute } from "astro";
import { API_BASE_URL } from "../../../lib/api";
import { authApiHeaders, safeReturnPath, setCookieHeaders } from "../../../lib/auth";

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
			method: "POST", headers, body: JSON.stringify({ email, password }),
		});
		if (!response.ok) return Response.redirect(new URL("/login?error=invalid_credentials", request.url), 303);
		const result = Response.redirect(new URL(returnTo, request.url), 303);
		setCookieHeaders(response.headers, result.headers);
		return result;
	} catch {
		return Response.redirect(new URL("/login?error=api_unavailable", request.url), 303);
	}
};
