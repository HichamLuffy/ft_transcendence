
export const MessageStatus = {
    Sending: "Sending",
    Sent: "sent",
    Delivered: "delivered",
    Read: "read"
}


export type ChatMessage = {
    id: string,
    text: string,
    sender: "me" | "them",
    time: string,
    status: string
}

function Message({ message }: { message: ChatMessage }) {

    return (
        <div
            key={message.id}
            className={`flex ${message.sender === "me" ? "justify-end" : "justify-start"}`}
        >
            <div>
                {/* dropdown */}
            </div>
            <div
                className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm shadow-sm ${message.sender === "me"
                    ? "rounded-br-sm bg-primary text-primary-foreground"
                    : "rounded-bl-sm bg-white text-foreground"
                    }`}
            >
                <p>{message.text}</p>
                <p className={`mt-1 ${message.sender === "me" ? "text-right" : "text-left"} text-[10px] opacity-70`}>
                    {message.time}  {message.sender === "me" ? message.status : ""}
                </p>
            </div>
        </div>
    )
}

export default Message;