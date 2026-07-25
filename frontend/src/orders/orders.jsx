import './assets/order.css';

function Orders() {
    return (
        <div className='orders-container w-full h-[calc(100vh-4rem)]'>
            <h1 className='text-5xl'>My Orders</h1>
            <p className='text-xl pt-3'>Welcome to orders UI</p>

            <div className='order cards'>
                <h2 className='order id'>Order Id: 1</h2>
                <h3 className='order date'>Order Date: 12/12/2022</h3>
                <h4 className='order total'>Order Total: $100</h4>
                <h5 className='order status'>Order Status: Delivered</h5>
                <h6 className='order items'>Order Items: 1</h6>
                <p className='order items'>Order Items: 1</p>
            </div>
        </div>
    )
}

export default Orders
