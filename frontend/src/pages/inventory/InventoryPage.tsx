import React, { useState, useEffect } from "react";
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/Navbar/Navbar';
import './inventory.css';

interface InventoryItem {
    id: number;
    sku: string;
    name: string;
    category: string;
    stock: number;
    reorderPoint: number;
    price: number;
    status: 'In Stock' | 'Low Stock' | 'Out of Stock';
}

interface InventoryApiResponse {
    items: InventoryItem[];
}

interface InventoryCreateResponse {
    item: InventoryItem;
}

export default function InventoryPage() {
    const navigate = useNavigate();
    const [username, setUsername] = useState<string>('');
    const [isLightMode, setIsLightMode] = useState<boolean>(() => localStorage.getItem('theme') === 'light');
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [selectedCategory, setSelectedCategory] = useState<string>('All');
    const [selectedStatus, setSelectedStatus] = useState<string>('All');
    const [showAddModal, setShowAddModal] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [loadError, setLoadError] = useState<string>('');

    const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);

    // New item form state
    const [newItem, setNewItem] = useState({
        sku: '',
        name: '',
        category: 'Hardware',
        stock: '',
        reorderPoint: '',
        price: ''
    });

    useEffect(() => {
        const storedUser = localStorage.getItem('username');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        setUsername(storedUser);

        const fetchInventory = async () => {
            try {
                setIsLoading(true);
                setLoadError('');
                const response = await fetch('/inventory/', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (!response.ok) {
                    throw new Error('Unable to load inventory from the database.');
                }

                const data: InventoryApiResponse = await response.json();
                setInventoryItems(data.items || []);
            } catch (error) {
                console.error('Failed to load inventory:', error);
                setLoadError('Unable to load inventory data from the backend.');
            } finally {
                setIsLoading(false);
            }
        };

        fetchInventory();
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

    // KPI Calculations
    const totalItemsCount = inventoryItems.length;
    const totalValuation = inventoryItems.reduce((acc, item) => acc + (item.stock * item.price), 0);
    const lowStockCount = inventoryItems.filter(item => item.status === 'Low Stock').length;
    const outOfStockCount = inventoryItems.filter(item => item.status === 'Out of Stock').length;

    // Filter Logic
    const filteredItems = inventoryItems.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              item.sku.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
        const matchesStatus = selectedStatus === 'All' || item.status === selectedStatus;
        return matchesSearch && matchesCategory && matchesStatus;
    });

    // Add Item Handler
    const handleAddItemSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!newItem.sku || !newItem.name || !newItem.stock || !newItem.price) {
            alert('Please fill out all required fields');
            return;
        }

        try {
            const response = await fetch('/inventory/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    sku: newItem.sku,
                    name: newItem.name,
                    category: newItem.category,
                    stock: Number(newItem.stock),
                    reorderPoint: Number(newItem.reorderPoint || 0),
                    price: Number(newItem.price),
                }),
            });

            const data: InventoryCreateResponse | { message?: string } = await response.json();
            if (!response.ok || !('item' in data)) {
                throw new Error('message' in data && data.message ? data.message : 'Failed to save inventory item');
            }

            setInventoryItems(prev => [data.item, ...prev]);
            setNewItem({ sku: '', name: '', category: 'Hardware', stock: '', reorderPoint: '', price: '' });
            setShowAddModal(false);
        } catch (error) {
            console.error('Failed to add inventory item:', error);
            alert('Unable to save inventory item to the database.');
        }
    };

    // Delete Item
    const handleDeleteItem = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this stock item?')) {
            try {
                const response = await fetch('/inventory/', {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ id }),
                });

                if (!response.ok) {
                    throw new Error('Failed to delete inventory item');
                }

                setInventoryItems(prev => prev.filter(item => item.id !== id));
            } catch (error) {
                console.error('Failed to delete inventory item:', error);
                alert('Unable to delete inventory item from the database.');
            }
        }
    };

    return (
        <div className={`inventory-page-container ${isLightMode ? 'light-mode' : ''}`}>
            {/* Top Navbar */}
            <Navbar 
                username={username} 
                isLightMode={isLightMode} 
                toggleTheme={toggleTheme} 
                handleLogout={handleLogout} 
            />

            {/* Main Content */}
            <main className="inventory-main-content">
                {/* Header & Breadcrumbs */}
                <div className="inventory-header-section">
                    <div className="inventory-title-wrap">
                        <div className="inventory-breadcrumb">
                            <Link to="/homepage">Dashboard</Link>
                            <span>/</span>
                            <span>Inventory</span>
                        </div>
                        <h1>Inventory Management <span>Module</span></h1>
                        <p className="inventory-subtitle">Monitor stock metrics, warehouse items, and stock replenishment.</p>
                    </div>

                    <button className="gold-btn" onClick={() => setShowAddModal(true)}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="12" y1="5" x2="12" y2="19"></line>
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                        Add Stock Item
                    </button>
                </div>

                {/* KPI Cards Grid */}
                <div className="inventory-kpi-grid">
                    <div className="kpi-card">
                        <div>
                            <div className="kpi-info-val">{totalItemsCount}</div>
                            <div className="kpi-info-lbl">Total Catalog Items</div>
                        </div>
                        <div className="kpi-icon-wrap">
                            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                            </svg>
                        </div>
                    </div>

                    <div className="kpi-card">
                        <div>
                            <div className="kpi-info-val">${totalValuation.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                            <div className="kpi-info-lbl">Total Valuation</div>
                        </div>
                        <div className="kpi-icon-wrap success">
                            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="12" y1="1" x2="12" y2="23"></line>
                                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                            </svg>
                        </div>
                    </div>

                    <div className="kpi-card">
                        <div>
                            <div className="kpi-info-val">{lowStockCount}</div>
                            <div className="kpi-info-lbl">Low Stock Alerts</div>
                        </div>
                        <div className="kpi-icon-wrap alert">
                            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                                <line x1="12" y1="9" x2="12" y2="13"></line>
                                <line x1="12" y1="17" x2="12.01" y2="17"></line>
                            </svg>
                        </div>
                    </div>

                    <div className="kpi-card">
                        <div>
                            <div className="kpi-info-val">{outOfStockCount}</div>
                            <div className="kpi-info-lbl">Out of Stock</div>
                        </div>
                        <div className="kpi-icon-wrap danger">
                            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10"></circle>
                                <line x1="15" y1="9" x2="9" y2="15"></line>
                                <line x1="9" y1="9" x2="15" y2="15"></line>
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Main Table Card */}
                <div className="table-card-container">
                    {loadError && (
                        <div style={{ marginBottom: '16px', color: '#fca5a5' }}>
                            {loadError}
                        </div>
                    )}
                    <div className="table-toolbar">
                        <div className="search-filter-group">
                            <div className="search-input-wrapper">
                                <svg className="search-icon-svg" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="11" cy="11" r="8"></circle>
                                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                </svg>
                                <input
                                    type="text"
                                    placeholder="Search by Item Name or SKU..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>

                            <select
                                className="filter-select"
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                            >
                                <option value="All">All Categories</option>
                                <option value="Hardware">Hardware</option>
                                <option value="Machinery">Machinery</option>
                                <option value="Chemicals">Chemicals</option>
                                <option value="Electronics">Electronics</option>
                            </select>

                            <select
                                className="filter-select"
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                            >
                                <option value="All">All Statuses</option>
                                <option value="In Stock">In Stock</option>
                                <option value="Low Stock">Low Stock</option>
                                <option value="Out of Stock">Out of Stock</option>
                            </select>
                        </div>
                    </div>

                    <div className="table-responsive">
                        <table className="inventory-table">
                            <thead>
                                <tr>
                                    <th>SKU</th>
                                    <th>Product Name</th>
                                    <th>Category</th>
                                    <th>Stock Level</th>
                                    <th>Reorder Point</th>
                                    <th>Unit Price</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={8} style={{ textAlign: 'center', padding: '30px', color: '#8c8e94' }}>
                                            Loading inventory data from the database...
                                        </td>
                                    </tr>
                                ) : filteredItems.length > 0 ? (
                                    filteredItems.map(item => (
                                        <tr key={item.id}>
                                            <td className="product-sku">{item.sku}</td>
                                            <td className="product-name-cell">{item.name}</td>
                                            <td>
                                                <span className="category-badge">{item.category}</span>
                                            </td>
                                            <td>{item.stock} units</td>
                                            <td>{item.reorderPoint} units</td>
                                            <td>${item.price.toFixed(2)}</td>
                                            <td>
                                                <span className={`status-pill-badge ${item.status === 'In Stock' ? 'instock' : item.status === 'Low Stock' ? 'lowstock' : 'outstock'}`}>
                                                    {item.status}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="action-btn-group">
                                                    <button className="icon-action-btn delete" onClick={() => handleDeleteItem(item.id)} title="Delete Item">
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <polyline points="3 6 5 6 21 6"></polyline>
                                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                        </svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={8} style={{ textAlign: 'center', padding: '30px', color: '#8c8e94' }}>
                                            No matching inventory items found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>

            {/* Modal for Adding Item */}
            {showAddModal && (
                <div className="modal-overlay">
                    <div className="modal-content-card">
                        <div className="modal-card-inner">
                            <div className="modal-header">
                                <h3 className="modal-title">Add New Inventory Item</h3>
                                <button className="modal-close-btn" onClick={() => setShowAddModal(false)}>&times;</button>
                            </div>

                            <form onSubmit={handleAddItemSubmit} className="modal-form">
                                <div className="form-group">
                                    <label>Item SKU Code</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. INV-2045"
                                        value={newItem.sku}
                                        onChange={(e) => setNewItem({ ...newItem, sku: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Item Name</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Heavy Duty Bearings"
                                        value={newItem.name}
                                        onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Category</label>
                                    <select
                                        value={newItem.category}
                                        onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                                    >
                                        <option value="Hardware">Hardware</option>
                                        <option value="Machinery">Machinery</option>
                                        <option value="Chemicals">Chemicals</option>
                                        <option value="Electronics">Electronics</option>
                                    </select>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                    <div className="form-group">
                                        <label>Current Stock</label>
                                        <input
                                            type="number"
                                            placeholder="100"
                                            value={newItem.stock}
                                            onChange={(e) => setNewItem({ ...newItem, stock: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Reorder Point</label>
                                        <input
                                            type="number"
                                            placeholder="20"
                                            value={newItem.reorderPoint}
                                            onChange={(e) => setNewItem({ ...newItem, reorderPoint: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Unit Price ($)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="49.99"
                                        value={newItem.price}
                                        onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="modal-actions">
                                    <button type="button" className="cancel-btn" onClick={() => setShowAddModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="gold-btn">
                                        Save Item
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
