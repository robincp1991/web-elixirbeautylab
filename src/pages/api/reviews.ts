import type { APIRoute } from "astro";
import { API_BASE_URL } from "../../lib/api";
import { authApiHeaders } from "../../lib/auth";

export const prerender = false;

export const GET: APIRoute = async () => {
	const response = await fetch(`${API_BASE_URL}/api/v1/reviews`, { headers: { Accept: "application/json" } });
	return new Response(await response.text(), { status: response.status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
};

export const POST: APIRoute = async ({ request }) => {
	const headers = authApiHeaders(request);
	headers.set("Content-Type", "application/json");
	const response = await fetch(`${API_BASE_URL}/api/v1/reviews`, {
		method: "POST", headers, body: JSON.stringify(await request.json().catch(() => ({}))),
	});
	return new Response(await response.text(), { status: response.status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
};
