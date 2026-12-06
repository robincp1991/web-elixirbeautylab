import type { APIRoute } from "astro";
import { API_BASE_URL } from "../../lib/api";
import { authApiHeaders } from "../../lib/auth";

export const prerender = false;

async function forward(response: Response) {
	const body = await response.text();
	return new Response(body, { status: response.status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}

export const GET: APIRoute = async ({ request }) => {
	const response = await fetch(`${API_BASE_URL}/api/v1/bookings/mine`, { headers: authApiHeaders(request) });
	return forward(response);
};

export const POST: APIRoute = async ({ request }) => {
	const headers = authApiHeaders(request);
	headers.set("Content-Type", "application/json");
	const response = await fetch(`${API_BASE_URL}/api/v1/bookings`, {
		method: "POST", headers, body: JSON.stringify(await request.json().catch(() => ({}))),
	});
	return forward(response);
};
