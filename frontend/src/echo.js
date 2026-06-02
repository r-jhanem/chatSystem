// src/components/echo.js
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

const initializeEcho = (token) => {
    if (window.Echo) {
        window.Echo.disconnect();
    }

    const scheme = import.meta.env.VITE_REVERB_SCHEME ?? 'https';
    
    window.Echo = new Echo({
        broadcaster: 'reverb',
        key: import.meta.env.VITE_REVERB_APP_KEY,
        wsHost: import.meta.env.VITE_REVERB_HOST,
        wsPort: import.meta.env.VITE_REVERB_PORT ?? 80,
        wssPort: import.meta.env.VITE_REVERB_PORT ?? 443,
        forceTLS: scheme === 'https',
        enabledTransports: ['ws', 'wss'],
        authEndpoint: `${import.meta.env.VITE_API_BASE_URL}/broadcasting/auth`,
        auth: {
            headers: {
                Authorization: token ? `Bearer ${token}` : '',
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest'
            },
        },
    });

    console.log('Echo initialized with token:', token ? 'Yes' : 'No');

    // ✅ أضف هذا هنا مباشرة بعد تهيئة window.Echo
    window.Echo.connector.pusher.connection.bind('connected', () => {
        console.log('Reverb / Echo server متصل بنجاح!');
    });

    window.Echo.connector.pusher.connection.bind('error', (err) => {
        console.error('Reverb connection error:', err);
    });
};

// Initialize automatically if token exists
const existingToken = localStorage.getItem('auth_token');
initializeEcho(existingToken);

export { initializeEcho };