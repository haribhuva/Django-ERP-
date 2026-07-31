import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './assets/loginpage.css';
import logoDark from "../../assets/img/logo.webp";
import logoLight from "../../assets/img/Transparent-Qwind-Logo-copy.webp";

function LoginPage() {
    const navigate = useNavigate();
    const [isLightMode, setIsLightMode] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Using relative URL '/login/' which Vite proxies to http://127.0.0.1:8000/login/
            const response = await fetch('/login/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, password }),
            });
            const data = await response.json();
            if (response.ok) {
                localStorage.setItem('username', username);
                alert(data.message || 'Login successful!');
                navigate('/homepage');
            } else {
                alert(data.message || 'Login failed!');
            }
        } catch (error) {
            console.error('Error logging in:', error);
            alert('Could not connect to backend server. Make sure Django server is running on http://127.0.0.1:8000/');
        }
    };

    const toggleTheme = () => {
        setIsLightMode(prev => !prev);
    };

    return (
        <div className={`login-container ${isLightMode ? 'light-mode' : ''}`}>
            {/* Theme Toggle Button */}
            <button
                type="button"
                className="theme-toggle-btn"
                onClick={toggleTheme}
                title={isLightMode ? "Switch to Dark Mode" : "Switch to Light Mode"}
                aria-label="Toggle light/dark theme"
            >
                {isLightMode ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                    </svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="5"></circle>
                        <line x1="12" y1="1" x2="12" y2="3"></line>
                        <line x1="12" y1="21" x2="12" y2="23"></line>
                        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                        <line x1="1" y1="12" x2="3" y2="12"></line>
                        <line x1="21" y1="12" x2="23" y2="12"></line>
                        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                    </svg>
                )}
            </button>

            <div className="login-card">
                <div className="login-card-inner">
                    <div className="logo-container">
                        <a href="https://qwind.in/" target="_blank" rel="noopener noreferrer">
                            <img
                                src={isLightMode ? logoLight : logoDark}
                                alt="Logo"
                                className="login-logo"
                            />
                        </a>
                    </div>

                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="form-group">
                            <label htmlFor="username">Username or Email Address</label>
                            <input
                                id="username"
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                autoComplete="username"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <div className="password-input-wrapper">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                                            <line x1="1" y1="1" x2="23" y2="23"></line>
                                        </svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                            <circle cx="12" cy="12" r="3"></circle>
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        <button className="sign-in-btn" type="submit">
                            Sign In
                        </button>

                        <div className="forgot-password-wrapper">
                            <a href="/" className="forgot-password-link">
                                Forgot Password?
                            </a>
                        </div>
                    </form>
                </div>
            </div>

            <footer className="login-footer">
                © 2026 Qwind Enterprises | <a href="#terms">Terms of Use</a> | <a href="#privacy">Privacy Policy</a>
            </footer>
        </div>
    );
}

export default LoginPage;