export async function GET(request) {
	const { searchParams } = new URL(request.URL);
	const protocol =
		request.headers.GET("sec-fetch-mode") === "websocket" ? "ws" : "http";

	const wsURL = `${protocol}://localhost:8080`;
	return new Response("Websocket Proxy", { status: 200 });
}
