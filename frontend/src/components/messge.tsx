
import { useAuth } from "@/providers/AuthProvider"


export type ChatMessage = {
    id: string,
    content: string,
    sender_id: string,
    created_at: string,
}

function Message({ message }: { message: ChatMessage }) {
    const user_id = useAuth().user?.user_id
    const date  = message.created_at.match(/\d{4}-\d\d-\d\d/);
    const hours = message.created_at.match(/T([^.]*)/)?.[1].match(/\d\d:\d\d/);
    return (
        <div
            key={message.id}
            className={`flex ${message.sender_id === user_id ? "justify-end" : "justify-start"}`}
        >
            <div>
                {/* dropdown */}
            </div>
            <div
                className={`max-w-[80%] rounded-2xl px-4 py-2 text-lg border ${message.sender_id === user_id
                    ? "rounded-br-sm bg-primary text-primary-foreground"
                    : "rounded-bl-sm bg-white text-foreground"
                    }`}
            >
                <p>{message.content}</p>
                <p className={`mt-1 ${message.sender_id === user_id ? "text-right" : "text-left"} text-[10px] opacity-70`}>
                    {message.created_at !== "now" ? ( date + " | " + hours) : "now"} 
                </p>
            </div>
        </div>
    )
}

export default Message;