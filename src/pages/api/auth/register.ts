import type { APIRoute } from "astro";
import { API_BASE_URL } from "../../../lib/api";
import { authApiHeaders, redirectWithCookies, safeReturnPath } from "../../../lib/auth";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
	const form = await request.formData();
	const name = String(form.get("name") ?? "").trim();
	const email = String(form.get("email") ?? "").trim();
	const password = String(form.get("password") ?? "");
	const confirmPassword = String(form.get("confirm_password") ?? "");
	const returnTo = safeReturnPath(String(form.get("return_to") ?? ""), "/book-appointment");
	if (!name || !email || password.length < 8 || password !== confirmPassword) {
		const target = new URL("/login", request.url);
		target.searchParams.set("mode", "create");
		target.searchParams.set("error", "invalid_fields");
		target.searchParams.set("return_to", returnTo);
		return Response.redirect(target, 303);
	}
	try {
		const headers = authApiHeaders(request);
		headers.set("Content-Type", "application/json");
		const response = await fetch(`${API_BASE_URL}/api/auth/sign-up/email`, {
			method: "POST", headers, body: JSON.stringify({ name, email, password, callbackURL: new URL("/account?verified=1", request.url).toString() }),
		});
		if (!response.ok) {
			const target = new URL("/login", request.url);
			target.searchParams.set("mode", "create");
			target.searchParams.set("error", "registration_failed");
			target.searchParams.set("return_to", returnTo);
			return Response.redirect(target, 303);
		}
		const target = new URL("/login", request.url);
		target.searchParams.set("verification_sent", "1");
		target.searchParams.set("return_to", returnTo);
		return Response.redirect(target, 303);
	} catch {
		const target = new URL("/login", request.url);
		target.searchParams.set("mode", "create");
		target.searchParams.set("error", "api_unavailable");
		target.searchParams.set("return_to", returnTo);
		return Response.redirect(target, 303);
	}
};
