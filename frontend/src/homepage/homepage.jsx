import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import logoDark from "../../assets/img/logo.webp";
import logoLight from "../../assets/img/Transparent-Qwind-Logo-copy.webp";
import './assets/homepage.css';

function HomePage() {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [message, setMessage] = useState('Loading dashboard...');

    useEffect(() => {
        const storedUser = localStorage.getItem('username');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        setUsername(storedUser);

        // Fetch welcome message from Django dashboard endpoint
        // Vite proxies '/dashboard/' requests to http://127.0.0.1:8000/dashboard/
        const fetchDashboard = async () => {
            try {
                const res = await fetch('/dashboard/', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    }
                });
                if (res.ok) {
                    const data = await res.json();
                    setMessage(data.message || 'Welcome to your Dashboard');
                } else {
                    setMessage('Welcome! Dashboard loaded.');
                }
            } catch (error) {
                const logo = <img src={logoLight} className="logo" alt="Logo"></img>
                console.error('Error fetching dashboard:', error);
                setMessage('Error connecting to backend dashboard server.');
            }
        };

        fetchDashboard();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('username');
        navigate('/login');
    };

    return (
        <div className="homepage-container">
            <div style={{ padding: '40px', textAlign: 'center' }}>
                <h1>Welcome Back, {username}!</h1>
                <p style={{ margin: '20px 0', fontSize: '18px', opacity: 0.9 }}>
                    Backend Response: {message}
                </p>
                <div style={{ maxWidth: '200px', margin: '0 auto' }}>
                    <button className="logout-btn" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </div>
        </div>
    );
}

export default HomePage;