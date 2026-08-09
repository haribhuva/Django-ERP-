import { useState, useEffect } from "react";
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/Navbar/Navbar';
import './homepage.css';

interface DashboardStats {
    inventoryCount: number;
    totalValuation: number;
    lowStockCount: number;
    outOfStockCount: number;
    orderCount: number;
}

interface FeaturedInventoryItem {
    id: number;
    name: string;
    sku: string;
    stock: number;
    status: string;
}

interface DashboardResponse {
    message?: string;
    stats?: DashboardStats;
    featuredInventory?: FeaturedInventoryItem[];
}

export default function HomePage() {
    const navigate = useNavigate();
    const [username, setUsername] = useState<string>('');
    const [message, setMessage] = useState<string>('Connecting to backend...');
    const [isLightMode, setIsLightMode] = useState<boolean>(() => localStorage.getItem('theme') === 'light');
    const [backendOnline, setBackendOnline] = useState<boolean>(false);
    const [dashboardStats, setDashboardStats] = useState<DashboardStats>({
        inventoryCount: 0,
        totalValuation: 0,
        lowStockCount: 0,
        outOfStockCount: 0,
        orderCount: 0,
    });
    const [featuredInventory, setFeaturedInventory] = useState<FeaturedInventoryItem[]>([]);

    useEffect(() => {
        const storedUser = localStorage.getItem('username');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        setUsername(storedUser);

        // Fetch welcome message from Django dashboard endpoint
        const fetchDashboard = async () => {
            try {
                const res = await fetch('/dashboard/', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    }
                });
                if (res.ok) {
                    const data: DashboardResponse = await res.json();
                    setMessage(data.message || 'Django ERP Core Active');
                    setDashboardStats(data.stats || {
                        inventoryCount: 0,
                        totalValuation: 0,
                        lowStockCount: 0,
                        outOfStockCount: 0,
                        orderCount: 0,
                    });
                    setFeaturedInventory(data.featuredInventory || []);
                    setBackendOnline(true);
                } else {
                    throw new Error('Dashboard request failed');
                }
            } catch (error) {
                console.log('Backend connection info:', error);
                setMessage('Unable to load dashboard data from the database.');
                setBackendOnline(false);
            }
        };

        fetchDashboard();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('username');
        navigate('/login');
    };

    const toggleTheme = () => {
        setIsLightMode(prev => {
            const next = !prev;
            localStorage.setItem('theme', next ? 'light' : 'dark');
            return next;
        });
    };

    return (
        <div className={`homepage-container ${isLightMode ? 'light-mode' : ''}`}>
            {/* Top Navbar Header */}
            <Navbar 
                username={username} 
                isLightMode={isLightMode} 
                toggleTheme={toggleTheme} 
                handleLogout={handleLogout} 
            />

            {/* Dashboard Body */}
            <main className="dashboard-content">
                {/* Hero Card */}
                <div className="hero-card">
                    <h1 className="hero-title">
                        Welcome back, <span className="gold-accent">{username}</span>
                    </h1>
                    <p className="hero-subtitle">{message}</p>
                    
                    <div className="hero-status-pills">
                        <div className="status-pill">
                            <span className="status-dot"></span>
                            Backend Status: {backendOnline ? 'Connected (http://127.0.0.1:8000)' : 'Connecting...'}
                        </div>
                        <div className="status-pill">
                            System Engine: Django 6.0 + Vite React
                        </div>
                    </div>
                </div>

                {/* Section Header */}
                <div className="section-header">
                    <h2 className="section-title">Core Operations</h2>
                </div>

                {/* Featured Inventory Banner */}
                <div className="featured-inventory-card">
                    <div className="inventory-featured-info">
                        <h3>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#bfa05d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                                <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                                <line x1="12" y1="22.08" x2="12" y2="12"></line>
                            </svg>
                            Inventory Management
                        </h3>
                        <p>
                            Track stock levels, monitor reorder points, analyze valuation, and manage warehouse supplies seamlessly with direct Django backend synchronization.
                        </p>

                        <div className="inventory-quick-stats">
                            <div className="stat-box">
                                <div className="stat-value">{dashboardStats.inventoryCount}</div>
                                <div className="stat-label">Total SKUs</div>
                            </div>
                            <div className="stat-box">
                                <div className="stat-value">${dashboardStats.totalValuation.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                                <div className="stat-label">Valuation</div>
                            </div>
                            <div className="stat-box">
                                <div className="stat-value" style={{ color: '#fbbf24' }}>{dashboardStats.lowStockCount}</div>
                                <div className="stat-label">Low Stock</div>
                            </div>
                        </div>

                        <Link to="/inventory" className="gold-btn">
                            Open Inventory Module
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                                <polyline points="12 5 19 12 12 19"></polyline>
                            </svg>
                        </Link>
                    </div>

                    <div className="inventory-visual-box">
                        {featuredInventory.length > 0 ? featuredInventory.map(item => (
                            <div className="visual-item" key={item.id}>
                                <span className="visual-item-title">{item.name}</span>
                                <span className={`visual-item-tag ${item.status === 'Low Stock' ? 'warning' : ''}`}>
                                    {item.stock} Units
                                </span>
                            </div>
                        )) : (
                            <div className="visual-item">
                                <span className="visual-item-title">No inventory records yet</span>
                                <span className="visual-item-tag warning">Connect the database</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Enterprise Modules Grid */}
                <div className="section-header">
                    <h2 className="section-title">Enterprise System Modules</h2>
                </div>

                <div className="modules-grid">
                    <div className="module-card">
                        <div className="module-header">
                            <div className="module-icon">
                                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                    <polyline points="14 2 14 8 20 8"></polyline>
                                    <line x1="16" y1="13" x2="8" y2="13"></line>
                                    <line x1="16" y1="17" x2="8" y2="17"></line>
                                </svg>
                            </div>
                            <h4 className="module-title">Sales & Orders</h4>
                        </div>
                        <p className="module-desc">
                            Create quotes, track order fulfillment, handle customer billing, and issue invoices.
                        </p>
                        <div className="module-footer">
                            <Link to="/orders" className="module-action-link">
                                View Orders &rarr;
                            </Link>
                        </div>
                    </div>

                    <div className="module-card">
                        <div className="module-header">
                            <div className="module-icon">
                                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="12" y1="1" x2="12" y2="23"></line>
                                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                                </svg>
                            </div>
                            <h4 className="module-title">Financial Accounting</h4>
                        </div>
                        <p className="module-desc">
                            General ledger, accounts payable/receivable, balance sheets, and real-time cash flow statements.
                        </p>
                        <div className="module-footer">
                            <span className="module-action-link" style={{ opacity: 0.6 }}>
                                Active Module &rarr;
                            </span>
                        </div>
                    </div>

                    <div className="module-card">
                        <div className="module-header">
                            <div className="module-icon">
                                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                                    <circle cx="9" cy="7" r="4"></circle>
                                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                                </svg>
                            </div>
                            <h4 className="module-title">Human Resources</h4>
                        </div>
                        <p className="module-desc">
                            Employee management, attendance tracking, payroll processing, and department hierarchies.
                        </p>
                        <div className="module-footer">
                            <span className="module-action-link" style={{ opacity: 0.6 }}>
                                Active Module &rarr;
                            </span>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
