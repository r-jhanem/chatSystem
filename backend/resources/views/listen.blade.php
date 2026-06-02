<!doctype html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <title>Reverb Listener</title>
    @vite('resources/js/app.js') {{-- contains Echo setup; see below --}}
</head>

<body class="bg-gray-100 font-sans antialiased p-4 md:p-8">
    <div id="app-wrapper" class="max-w-2xl mx-auto">
        <!-- Login Section -->
        <div id="login-section" class="bg-white p-6 rounded-lg shadow-md">
            <h1 class="text-2xl font-bold mb-4 text-gray-800 text-center">Login to Chat</h1>
            <div class="space-y-4">
                <div>
                    <label class="block text-sm font-medium text-gray-700">Email</label>
                    <input type="email" id="email" value="user1@example.com" class="w-full p-2 border rounded border-gray-300">
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700">Password</label>
                    <input type="password" id="password" value="password" class="w-full p-2 border rounded border-gray-300">
                </div>
                <button onclick="login()" class="w-full py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 transition">Login</button>
                <div class="text-xs text-gray-500 text-center">
                    Demo: user1@example.com | user2@example.com (password)
                </div>
            </div>
        </div>

        <!-- Chat Section (Hidden by default) -->
        <div id="chat-section" class="hidden bg-white rounded-lg shadow-md flex flex-col h-[600px] overflow-hidden">
            <header class="bg-gray-800 text-white p-4 flex justify-between items-center">
                <div>
                    <span id="user-display-name" class="font-bold"></span>
                    <span id="status-dot" class="ml-2 inline-block w-2 h-2 rounded-full bg-red-500"></span>
                </div>
                <button onclick="logout()" class="text-sm bg-red-600 px-3 py-1 rounded hover:bg-red-700">Logout</button>
            </header>

            <div class="p-4 bg-gray-50 border-b flex items-center gap-4">
                <label class="text-sm font-bold">Chat with:</label>
                <select id="receiver-id" onchange="fetchMessages()" class="p-1 border rounded text-sm">
                    <option value="1">User 1</option>
                    <option value="2" selected>User 2</option>
                </select>
            </div>

            <div id="messages-feed" class="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
                <!-- Messages will appear here -->
            </div>

            <div class="p-4 bg-gray-50 border-t">
                <div class="flex gap-2">
                    <input type="text" id="message-body" placeholder="Type a message..." class="flex-1 p-2 border rounded border-gray-300">
                    <button onclick="sendMessage()" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-bold transition">Send</button>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/axios/dist/axios.min.js"></script>
    <script>
        let currentUser = null;
        let activeChannel = null;

        document.addEventListener('DOMContentLoaded', () => {
            const token = localStorage.getItem('chat_token');
            if (token) {
                checkAuth(token);
            }
        });

        async function login() {
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            try {
                const res = await axios.post('/api/login', { email, password });
                localStorage.setItem('chat_token', res.data.access_token);
                setupApp(res.data.user, res.data.access_token);
            } catch (err) {
                alert('Login failed: ' + (err.response?.data?.message || 'Unknown error'));
            }
        }

        async function checkAuth(token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            try {
                const res = await axios.get('/api/user');
                setupApp(res.data, token);
            } catch (err) {
                localStorage.removeItem('chat_token');
            }
        }

        function setupApp(user, token) {
            currentUser = user;
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            
            document.getElementById('login-section').classList.add('hidden');
            document.getElementById('chat-section').classList.remove('hidden');
            document.getElementById('user-display-name').textContent = `Hello, ${user.name}`;
            
            // Adjust receiver options
            const select = document.getElementById('receiver-id');
            if (user.id === 1) {
                select.value = "2";
            } else {
                select.value = "1";
            }

            initEcho(token);
            fetchMessages();
        }

        function initEcho(token) {
            if (typeof Echo === 'undefined') {
                setTimeout(() => initEcho(token), 500);
                return;
            }

            // We use the global Echo instance configured in app.js
            // But we need to ensure headers are set for private channels
            if (window.Echo.connector.options.auth && window.Echo.connector.options.auth.headers) {
                window.Echo.connector.options.auth.headers['Authorization'] = `Bearer ${token}`;
            } else {
                window.Echo.connector.options.auth = {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                    }
                };
            }
            
            if (activeChannel) window.Echo.leave(activeChannel);
            
            activeChannel = `chat.${currentUser.id}`;
            window.Echo.private(activeChannel)
                .listen('.message.sent', (e) => {
                    const receiverId = parseInt(document.getElementById('receiver-id').value);
                    if (e.message.sender_id === receiverId || e.message.receiver_id === receiverId) {
                        appendMessage(e.message);
                    }
                });

            window.Echo.connector.pusher.connection.bind('connected', () => {
                document.getElementById('status-dot').className = 'ml-2 inline-block w-2 h-2 rounded-full bg-green-500';
            });
        }

        async function fetchMessages() {
            const receiverId = document.getElementById('receiver-id').value;
            if (receiverId == currentUser.id) return;

            try {
                const res = await axios.get(`/api/messages/${receiverId}`);
                const feed = document.getElementById('messages-feed');
                feed.innerHTML = '';
                res.data.forEach(msg => appendMessage(msg));
            } catch (err) {
                console.error('Fetch failed', err);
            }
        }

        async function sendMessage() {
            const body = document.getElementById('message-body').value;
            const receiverId = document.getElementById('receiver-id').value;
            if (!body) return;

            try {
                const res = await axios.post('/api/messages', {
                    message: body,
                    receiver_id: receiverId
                });
                document.getElementById('message-body').value = '';
                appendMessage(res.data);
            } catch (err) {
                alert('Failed to send');
            }
        }

        function appendMessage(msg) {
            const feed = document.getElementById('messages-feed');
            const isMe = msg.sender_id === currentUser.id;
            
            const div = document.createElement('div');
            div.className = `flex ${isMe ? 'justify-end' : 'justify-start'}`;
            div.innerHTML = `
                <div class="max-w-[80%] p-3 rounded-lg ${isMe ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-200 text-gray-800 rounded-bl-none'}">
                    <div class="text-sm">${msg.message}</div>
                    <div class="text-[10px] mt-1 ${isMe ? 'text-blue-100' : 'text-gray-500'} text-right">
                        ${new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                </div>
            `;
            feed.appendChild(div);
            feed.scrollTop = feed.scrollHeight;
        }

        function logout() {
            localStorage.removeItem('chat_token');
            location.reload();
        }
    </script>
    <style>
        .hidden { display: none; }
    </style>
</body>

</html>