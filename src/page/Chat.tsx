import { useEffect, useState } from "react"
import socket from "../socket/socket"

const Chat = () => {
    const [message, setMessage] = useState("")
    const [room, setRoom] = useState("")
    const [joined, setJoined] = useState(false)
    const [username, setUsername] = useState("")
    const [messages, setMessages] = useState<any[]>([])

    const joinRoom = () => {
        if (!room || !username) return
        socket.emit("join_room", { room, username })
        setJoined(true)
    }

    useEffect(() => {
        if (!joined) return

        if (joined) {
            socket.on("connect", () => {
                console.log('first', socket.id)
            })

            socket.on("chat_history", (message) => {
                setMessages(message)
                console.log('message', message)
            })

            socket.emit("join_room", { room, username })
            socket.on("recive_message", (data) => {
                console.log('data', data)
                setMessages((prev) => [...prev, data])
            })

            return () => {
                socket.off("recive_message")
                socket.off("chat_history")
            }
        }
    }, [joined])


    const sendMessage = () => {
        if (!message) return
        socket.emit("send_message", {
            room: room,
            message: message
        })
        setMessage("")
    }

    if (!joined) {

        return (

            <div style={{ padding: "40px" }}>

                <h2>Join Chat</h2>

                <input
                    placeholder="Enter Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                />

                <br /><br />

                <input
                    placeholder="Enter Room"
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                />

                <br /><br />

                <button onClick={joinRoom}>
                    Join Room
                </button>

            </div>

        )

    }

    return (
        <div className="m-10 my-auto">
            <h2>RealTime Chat</h2>
            <div>
                {messages.map((msg, index) => (
                    <p key={index}>
                        <b>{msg.sender}</b>:{msg.message}
                    </p>
                ))}
            </div>

            <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type Message"
            />

            <button onClick={sendMessage}>
                send Message
            </button>

        </div>
    )
}

export default Chat