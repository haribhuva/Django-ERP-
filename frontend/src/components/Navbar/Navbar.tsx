import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logoDark from '../../assets/images/logo_white.svg';
import logoLight from '../../assets/images/logo_black.svg';
import './Navbar.css';

interface NavbarProps {
    username: string;
    isLightMode: boolean;
    toggleTheme: () => void;
    handleLogout: () => void;
}

export default function Navbar({ username, isLightMode, toggleTheme, handleLogout }: NavbarProps) {
    const [showNavMenu, setShowNavMenu] = useState<boolean>(false);
    const [showUserMenu, setShowUserMenu] = useState<boolean>(false);
    const location = useLocation();

    const closeNavMenu = () => {
        setShowNavMenu(false);
    };

    const closeUserMenu = () => {
        setShowUserMenu(false);
    };

    const isActive = (path: string) => {
        return location.pathname === path ? 'active' : '';
    };

    return (
        <nav className={`navbar ${isLightMode ? 'light-mode' : ''}`}>
            <div className="nav-brand">
                <img 
                    src={isLightMode ? logoLight : logoDark} 
                    alt="Qwind ERP Logo" 
                    className="nav-logo" 
                />
                <span className="brand-badge">ERP Enterprise</span>
            </div>

            <ul className="nav-links">
                <li><Link to="/homepage" className={`nav-item ${isActive('/homepage')}`}>Dashboard</Link></li>
                <li><Link to="/inventory" className={`nav-item ${isActive('/inventory')}`}>Inventory</Link></li>
                <li><Link to="/orders" className={`nav-item ${isActive('/orders')}`}>Orders</Link></li>
            </ul>

            <div className="nav-right">
                {/* Theme Toggle Button */}
                <button
                    type="button"
                    className="header-theme-toggle"
                    onClick={toggleTheme}
                    title={isLightMode ? "Switch to Dark Mode" : "Switch to Light Mode"}
                    aria-label="Toggle theme"
                >
                    {isLightMode ? (
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                        </svg>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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

                <div className="user-menu">
                    <button
                        type="button"
                        className="user-profile-trigger"
                        onClick={() => setShowUserMenu(prev => !prev)}
                        aria-expanded={showUserMenu}
                        aria-label="Open user profile menu"
                    >
                        <div className="user-avatar">
                            {username ? username.charAt(0).toUpperCase() : 'U'}
                        </div>
                    </button>

                    {showUserMenu && (
                        <>
                            <div className="user-profile-backdrop" onClick={closeUserMenu}></div>
                            <div className="user-profile-menu glass-panel" role="menu" aria-label="User profile options">
                                <div className="user-profile-header">
                                    <div className="user-avatar user-avatar-large">
                                        {username ? username.charAt(0).toUpperCase() : 'U'}
                                    </div>
                                    <div className="user-profile-info">
                                        <div className="user-profile-name">{username || 'User'}</div>
                                        <div className="user-profile-role">Administrator</div>
                                    </div>
                                </div>
                                <div className="user-profile-divider"></div>
                                <button type="button" className="user-profile-item user-profile-action" onClick={() => { closeUserMenu(); handleLogout(); }}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                                        <polyline points="16 17 21 12 16 7"></polyline>
                                        <line x1="21" y1="12" x2="9" y2="12"></line>
                                    </svg>
                                    Logout
                                </button>
                            </div>
                        </>
                    )}
                </div>

                <button
                    type="button"
                    className="nav-more-btn"
                    onClick={() => setShowNavMenu(prev => !prev)}
                    aria-expanded={showNavMenu}
                    aria-label="Open navigation menu"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <line x1="3" y1="12" x2="21" y2="12"></line>
                        <line x1="3" y1="6" x2="21" y2="6"></line>
                        <line x1="3" y1="18" x2="21" y2="18"></line>
                    </svg>
                </button>

                {showNavMenu && (
                    <>
                        <div className="nav-more-backdrop" onClick={closeNavMenu}></div>
                        <div className="nav-more-menu glass-panel" role="menu" aria-label="More navigation options">
                            <Link to="/homepage" className={`nav-more-item ${isActive('/homepage')}`} onClick={closeNavMenu}>Dashboard</Link>
                            <Link to="/inventory" className={`nav-more-item ${isActive('/inventory')}`} onClick={closeNavMenu}>Inventory</Link>
                            <Link to="/orders" className={`nav-more-item ${isActive('/orders')}`} onClick={closeNavMenu}>Orders</Link>
                            <div className="user-profile-divider"></div>
                            <button type="button" className="nav-more-item nav-more-action" onClick={() => { closeNavMenu(); handleLogout(); }}>
                                Logout
                            </button>
                        </div>
                    </>
                )}
            </div>
        </nav>
    );
}
