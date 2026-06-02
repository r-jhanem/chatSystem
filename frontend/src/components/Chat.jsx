import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import '../echo';

const Chat = ({ currentUser, receiverId }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        fetchMessages();

        // تهيئة ملف الصوت خارج المستمع لتفادي بعض قيود المتصفحات
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2867/2867-preview.mp3');
        // شحنه مسبقا
        audio.load();

        const channel = window.Echo.private(`chat.${currentUser.id}`);

        channel.listen('.message.sent', (e) => {
            console.log('Message received:', e);
            if (e.message.sender_id === receiverId || e.message.receiver_id === receiverId) {
                setMessages((prev) => {
                    // التحقق مما إذا كانت الرسالة موجودة بالفعل لتجنب التكرار
                    const exists = prev.some(m => m.id === e.message.id);
                    if (exists) return prev;
                    return [...prev, e.message];
                });
                
                // تشغيل صوت الإشعار إذا كانت الرسالة من المستخدم الآخر وليس منك
                if (e.message.sender_id !== currentUser.id) {
                    audio.currentTime = 0; // إعادة الصوت من البداية لتشغيله بسلاسة لو تكرر بسرعة
                    let playPromise = audio.play();
                    
                    if (playPromise !== undefined) {
                        playPromise.catch(error => {
                            console.log('تعذر تشغيل الصوت تلقائياً بسبب سياسة المتصفح:', error);
                        });
                    }
                }
            }
        });

        return () => {
            window.Echo.leave(`chat.${currentUser.id}`);
        };
    }, [receiverId, currentUser.id]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const fetchMessages = async () => {
        try {
            const response = await axios.get(`/api/messages/${receiverId}`);
            setMessages(response.data);
        } catch (error) {
            console.error('Error fetching messages:', error);
        }
    };

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            const response = await axios.post('/api/messages', {
                message: newMessage,
                receiver_id: receiverId
            });
            setMessages((prev) => [...prev, response.data]);
            setNewMessage('');
        } catch (error) {
            console.error('Error sending message:', error);
        }
    };

    return (
        <div className="chat-container" style={{ maxWidth: '600px', margin: '20px auto', border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '500px' }}>
            <div className="chat-header" style={{ padding: '10px', background: '#f5f5f5', borderBottom: '1px solid #ccc' }}>
                Chat with User {receiverId}
            </div>
            <div className="chat-messages" style={{ flex: 1, overflowY: 'auto', padding: '10px', background: '#fff' }}>
                {messages.map((msg, index) => {
                    const timeString = msg.created_at 
                        ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                    return (
                        <div key={index} style={{
                            margin: '5px 0',
                            textAlign: msg.sender_id === currentUser.id ? 'right' : 'left'
                        }}>
                            <div style={{
                                display: 'inline-block',
                                padding: '8px 12px',
                                borderRadius: '15px',
                                background: msg.sender_id === currentUser.id ? '#007bff' : '#e9ecef',
                                color: msg.sender_id === currentUser.id ? '#fff' : '#000',
                                maxWidth: '80%',
                                textAlign: 'left'
                            }}>
                                <div>{msg.message}</div>
                                <div style={{
                                    fontSize: '0.75em',
                                    marginTop: '4px',
                                    textAlign: 'right',
                                    color: msg.sender_id === currentUser.id ? '#dcdcdc' : '#666',
                                }}>
                                    {timeString}
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>
            <form onSubmit={sendMessage} style={{ display: 'flex', padding: '10px', background: '#f5f5f5' }}>
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid #ccc', marginRight: '10px' }}
                />
                <button type="submit" style={{ padding: '8px 16px', background: '#007bff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    Send
                </button>
            </form>
        </div>
    );
};

export default Chat;
