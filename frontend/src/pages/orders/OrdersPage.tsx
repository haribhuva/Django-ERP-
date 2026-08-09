import './orders.css';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar/Navbar';

interface OrderItem {
    id: number;
    orderNumber: string;
    customerName: string;
    status: string;
    totalAmount: number;
    itemCount: number;
    orderDate: string;
}

interface OrdersResponse {
    orders: OrderItem[];
}

export default function OrdersPage() {
    const [orders, setOrders] = useState<OrderItem[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');
    
    const navigate = useNavigate();
    const [username, setUsername] = useState<string>('');
    const [isLightMode, setIsLightMode] = useState<boolean>(() => localStorage.getItem('theme') === 'light');

    useEffect(() => {
        const storedUser = localStorage.getItem('username');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        setUsername(storedUser);

        const fetchOrders = async () => {
            try {
                setIsLoading(true);
                const response = await fetch('/orders/', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (!response.ok) {
                    throw new Error('Unable to load orders');
                }

                const data: OrdersResponse = await response.json();
                setOrders(data.orders || []);
            } catch (fetchError) {
                console.error('Failed to load orders:', fetchError);
                setError('Unable to load orders from the database.');
            } finally {
                setIsLoading(false);
            }
        };

        fetchOrders();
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
        <div className={`orders-page-wrapper ${isLightMode ? 'light-mode' : ''}`}>
            <Navbar 
                username={username} 
                isLightMode={isLightMode} 
                toggleTheme={toggleTheme} 
                handleLogout={handleLogout} 
            />
            <div className='orders-container w-full min-h-screen bg-slate-900 text-white p-8'>
                <div className="mb-6 flex gap-4 text-sm text-amber-400">
                    <Link to="/homepage" className="hover:underline">&larr; Back to Dashboard</Link>
                </div>

            <h1 className='text-4xl font-bold mb-2'>My Orders</h1>
            <p className='text-gray-400 mb-8'>Orders are loaded directly from the Django database.</p>

            {error && (
                <div className='mb-6 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-red-200'>
                    {error}
                </div>
            )}

            {isLoading ? (
                <div className='order-cards bg-slate-800 text-slate-100 p-6 rounded-xl border border-amber-600/40 shadow-xl'>
                    Loading orders from the database...
                </div>
            ) : orders.length > 0 ? (
                <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
                    {orders.map(order => (
                        <div key={order.id} className='order-cards bg-slate-800 text-slate-100 p-6 rounded-xl border border-amber-600/40 shadow-xl'>
                            <h2 className='text-xl font-bold text-amber-400 mb-2'>Order Id: {order.orderNumber}</h2>
                            <p className='text-sm text-gray-300'>Customer: {order.customerName}</p>
                            <p className='text-sm text-gray-300'>Order Date: {new Date(order.orderDate).toLocaleDateString()}</p>
                            <p className='text-sm text-gray-300'>Order Total: ${order.totalAmount.toFixed(2)}</p>
                            <p className='text-sm font-semibold text-emerald-400'>Order Status: {order.status}</p>
                            <p className='text-sm text-gray-400 mt-2'>Order Items: {order.itemCount} units</p>
                        </div>
                    ))}
                </div>
            ) : (
                <div className='order-cards bg-slate-800 text-slate-100 p-6 rounded-xl border border-amber-600/40 shadow-xl'>
                    No orders found in the database.
                </div>
            )}
            </div>
        </div>
    );
}
