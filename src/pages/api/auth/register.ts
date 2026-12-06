import type { APIRoute } from "astro";
import { API_BASE_URL } from "../../../lib/api";
import { authApiHeaders, safeReturnPath, setCookieHeaders } from "../../../lib/auth";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
	const form = await request.formData();
	const name = String(form.get("name") ?? "").trim();
	const email = String(form.get("email") ?? "").trim();
	const password = String(form.get("password") ?? "");
	const confirmPassword = String(form.get("confirm_password") ?? "");
	if (!name || !email || password.length < 8 || password !== confirmPassword) {
		return Response.redirect(new URL("/register?error=invalid_fields", request.url), 303);
	}
	try {
		const headers = authApiHeaders(request);
		headers.set("Content-Type", "application/json");
		const response = await fetch(`${API_BASE_URL}/api/auth/sign-up/email`, {
			method: "POST", headers, body: JSON.stringify({ name, email, password }),
		});
		if (!response.ok) {
			const message = await response.json().catch(() => null) as { code?: string } | null;
			const error = message?.code?.toLowerCase().includes("already") ? "email_exists" : "registration_failed";
			return Response.redirect(new URL(`/register?error=${error}`, request.url), 303);
		}
		const result = Response.redirect(new URL(safeReturnPath(String(form.get("return_to") ?? ""), "/book-appointment"), request.url), 303);
		setCookieHeaders(response.headers, result.headers);
		return result;
	} catch {
		return Response.redirect(new URL("/register?error=api_unavailable", request.url), 303);
	}
};
