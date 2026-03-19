"use client";
import { useState, useEffect, useRef } from "react";

export default function ChatPage() {
	const [ws, setWs] = useState(null);
	const [messages, setMessages] = useState([]);
	const [input, setInput] = useState("");
	const [myName, setMyName] = useState("");
	const [showNameInput, setShowNameInput] = useState(true);
	const messagesEndRef = useRef(null);

	const scrollToBottom = () => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	};

	useEffect(() => {
		scrollToBottom();
	}, [messages]);

	useEffect(() => {
		const websocket = new WebSocket("ws://localhost:8080");

		websocket.onopen = () => {
			console.log("Connected to chat server");
		};

		websocket.onmessage = (event) => {
			const msg = JSON.parse(event.data);
			if (msg.type === "request_name") {
				return;
			}

			if (msg.type === "chat") {
				setMessages((prev) => [...prev, msg]);
			}
		};

		setWs(websocket);
		return () => websocket.close();
	}, []);

	const sendName = () => {
		if (ws && myName) {
			ws.send(
				JSON.stringify({
					type: "set_name",
					username: myName,
				}),
			);
			setShowNameInput(false);
		}
	};

	const sendMessage = (e) => {
    e.preventDefault();
    if (ws && input.trim() && myName) {
      ws.send(JSON.stringify({ 
        type: 'chat', 
        text: input.trim() 
      }));
      setInput('');
    }
  };

	if (showNameInput) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-400 to-purple-600">
				<div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full">
					<h1 className="text-3xl font-bold text-center mb-6 text-gray-800">
						Chat Room
					</h1>
					<input
						type="text"
						value={myName}
						onChange={(e) => setMyName(e.target.value)}
						placeholder="Nhập tên của bạn"
						className="w-full p-4 border border-gray-300 rounded-xl text-lg mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500"
						onKeyDown={(e) => e.key === "Enter" && sendName()}
					/>
					<button
						onClick={sendName}
						className="w-full bg-blue-500 text-white py-3 rounded-xl text-lg font-semibold hover:bg-blue-600 transition-all">
						Vào phòng chat
					</button>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400">
			<div className="max-w-2xl mx-auto h-screen flex flex-col">
				{/* Header */}
				<div className="bg-white/80 backdrop-blur-md border-b border-white/50 p-6">
					<h1 className="text-2xl font-bold text-gray-800">
						💬 Chat Room - {myName}
					</h1>
					<p className="text-gray-600 mt-1">
						Mở thêm tab /chat để chat cùng bạn!
					</p>
				</div>

				{/* Messages */}
				<div className="flex-1 overflow-y-auto p-6 space-y-4">
					{messages.map((msg, index) => (
						<div
							key={index}
							className={`flex ${msg.username === myName ? "justify-end" : "justify-start"}`}>
							<div
								className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl shadow ${
									msg.username === myName
										? "bg-blue-500 text-white rounded-br-sm"
										: "bg-white text-gray-900 rounded-bl-sm"
								}`}>
								<div className="font-semibold text-sm opacity-90">
									{msg.username === myName
										? "Tôi"
										: msg.username}
								</div>
								<div className="text-sm">{msg.text}</div>
								<div className="text-xs opacity-75 mt-1">
									{msg.timestamp}
								</div>
							</div>
						</div>
					))}
					<div ref={messagesEndRef} />
				</div>

				{/* Input */}
				<form
					onSubmit={sendMessage}
					className="bg-white/80 backdrop-blur-md p-6 border-t border-white/50">
					<div className="flex gap-3">
						<input
							value={input}
							onChange={(e) => setInput(e.target.value)}
							placeholder="Gõ tin nhắn..."
							className="flex-1 p-4 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500"
							onKeyDown={(e) =>
								e.key === "Enter" &&
								!e.shiftKey &&
								sendMessage(e)
							}
						/>
						<button
							type="submit"
							className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-4 rounded-2xl font-semibold transition-all">
							Gửi
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
