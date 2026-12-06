import type { APIRoute } from "astro";
import { API_BASE_URL } from "../../../lib/api";
import { authApiHeaders } from "../../../lib/auth";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
	const response = await fetch(`${API_BASE_URL}/api/v1/reviews/eligible`, { headers: authApiHeaders(request) });
	return new Response(await response.text(), { status: response.status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
};
