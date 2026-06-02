import { useState } from 'react';
import axios from 'axios';
import { initializeEcho } from '../echo';

const Login = ({ onLoginSuccess }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await axios.post('/api/login', { email, password });

            // Save token to localStorage or cookie
            const token = response.data.access_token;
            localStorage.setItem('auth_token', token);
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

            initializeEcho(token);

            onLoginSuccess(response.data.user);
        } catch (err) {
            setError(err.response?.data?.message || 'فشل في تسجيل الدخول. تأكد من البريد الإلكتروني وكلمة المرور.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-wrapper" style={{
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}>
            <div className="login-card" style={{
                background: '#fff',
                padding: '40px',
                borderRadius: '12px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                width: '100%',
                maxWidth: '400px',
                textAlign: 'center'
            }}>
                <h2 style={{ marginBottom: '20px', color: '#333' }}>تسجيل الدخول للنظام</h2>
                <p style={{ color: '#666', marginBottom: '30px' }}>أدخل بياناتك للبدء بالمحادثة</p>

                {error && <div style={{ color: '#ff4d4d', marginBottom: '20px', fontSize: '14px' }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px', textAlign: 'left' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#555' }}>البريد الإلكتروني</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="example@mail.com"
                            required
                            style={{
                                width: '100%',
                                padding: '12px',
                                borderRadius: '6px',
                                border: '1px solid #ddd',
                                outline: 'none',
                                boxSizing: 'border-box'
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '30px', textAlign: 'left' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#555' }}>كلمة المرور</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="********"
                            required
                            style={{
                                width: '100%',
                                padding: '12px',
                                borderRadius: '6px',
                                border: '1px solid #ddd',
                                outline: 'none',
                                boxSizing: 'border-box'
                            }}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '14px',
                            background: '#764ba2',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '16px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'background 0.3s'
                        }}
                        onMouseOver={(e) => e.target.style.background = '#5a3a8a'}
                        onMouseOut={(e) => e.target.style.background = '#764ba2'}
                    >
                        {loading ? 'جاري التحميل...' : 'دخول'}
                    </button>
                </form>

                <div style={{ marginTop: '20px', fontSize: '13px', color: '#888' }}>
                    <p>المستخدمين التجريبيين:</p>
                    <p>user1@mail.com | user2@mail.com</p>
                    <p>كلمة المرور: password</p>
                </div>
            </div>
        </div>
    );
};

export default Login;
