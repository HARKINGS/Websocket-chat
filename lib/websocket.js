const Websocket = require("ws");
const { spawn } = require("child_process");
const { type } = require("os");
const { text } = require("stream/consumers");
const { timeStamp } = require("console");

const wss = new Websocket.Server({ port: 8080 });
const clientNames = new Map();

wss.on("connection", (ws) => {
	ws.send(JSON.stringify({ type: "request_name" }));

	ws.on("message", (data) => {
		const msg = JSON.parse(data);

		if (msg.type === "set_name") {
			clientNames.set(ws, msg.username);
			return;
		}

		if (msg.type === "chat") {
			const broadcastMsg = {
				type: "chat",
				username: clientNames.get(ws),
				text: msg.text,
				timeStamp: new Date().toLocaleTimeString(),
			};

			wss.clients.forEach((client) => {
				if (client.readyState === Websocket.OPEN)
					client.send(JSON.stringify(broadcastMsg));
			});
		}

		ws.on("close", () => clientNames.delete(ws));
	});

	console.log("WebSocket server: localhost:8080");
});
