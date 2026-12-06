import type { APIRoute } from "astro";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
    let body: unknown;
    try { body = await request.json(); }
    catch { return Response.json({ success: false, error: "Please check your message and try again." }, { status: 400 }); }

    const response = await fetch(`${(import.meta.env.API_BASE_URL || "https://api.elixirbeautylab.com").replace(/\/+$/, "")}/api/v1/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body),
    });
    const payload = await response.json().catch(() => ({ success: false, error: "We couldn't send your message. Please try again." }));
    return Response.json(payload, {
        status: response.status,
        headers: { "Cache-Control": "no-store" },
    });
};
