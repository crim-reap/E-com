import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faClockRotateLeft, faXmark, faBoxOpen } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import "../components/AddToCart.css";

function AddToCart() {
  const [cart, setCart] = useState([]);
  const [showOrders, setShowOrders] = useState(false);
  const [pastOrders, setPastOrders] = useState([]);
  const [user, setUser] = useState(null);

  const navigate = useNavigate();

  const loadCart = async () => {
    const storedUser = localStorage.getItem('loggedInUser');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      
      try {
        const res = await fetch(`http://localhost:8080/api/cart/${parsedUser.id}`);
        if (res.ok) {
          const data = await res.json();
          // Map backend CartItem (which has nested product and quantity) to frontend format
          const mappedCart = data.map(item => ({
            ...item.product,
            quantity: item.quantity
          }));
          setCart(mappedCart);
        }
      } catch (error) {
        console.error("Error loading cart from backend", error);
      }
    } else {
      const stored = localStorage.getItem("cart");
      if (stored) {
        const parsed = JSON.parse(stored);
        const fixed = parsed.map((item) => ({ ...item, quantity: item.quantity || 1 }));
        setCart(fixed);
      } else {
        setCart([]);
      }
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  useEffect(() => {
    window.addEventListener("focus", loadCart);
    return () => window.removeEventListener("focus", loadCart);
  }, []);

  const updateQuantityOnBackend = async (productId, newQuantity) => {
    if (user) {
      try {
        await fetch(`http://localhost:8080/api/cart/${user.id}/update/${productId}?quantity=${newQuantity}`, {
          method: 'POST'
        });
      } catch (error) {
        console.error("Failed to update quantity on backend", error);
      }
    }
  };

  const increaseQty = (id) => {
    const updated = cart.map((item) => {
      if (item.id === id) {
        const newQty = item.quantity + 1;
        updateQuantityOnBackend(id, newQty);
        return { ...item, quantity: newQty };
      }
      return item;
    });

    setCart(updated);
    if (!user) localStorage.setItem("cart", JSON.stringify(updated));
  };

  const decreaseQty = (id) => {
    const updated = cart.map((item) => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity - 1);
        updateQuantityOnBackend(id, newQty);
        return { ...item, quantity: newQty };
      }
      return item;
    });

    setCart(updated);
    if (!user) localStorage.setItem("cart", JSON.stringify(updated));
  };

  const removeItem = async (id) => {
    if (user) {
      try {
        await fetch(`http://localhost:8080/api/cart/${user.id}/remove/${id}`, { method: 'DELETE' });
      } catch (error) {
        console.error("Failed to remove item on backend", error);
      }
    }
    const updated = cart.filter((item) => item.id !== id);
    setCart(updated);
    if (!user) localStorage.setItem("cart", JSON.stringify(updated));
  };

  const totalAmount = cart.reduce((sum, item) => sum + (item.price * 80) * item.quantity, 0);

  const handleOpenOrders = () => {
    const orders = JSON.parse(localStorage.getItem("allOrders") || "[]");
    setPastOrders([...orders].reverse());
    setShowOrders(true);
  };

  const handleCloseOrders = () => setShowOrders(false);

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
    });
  };

  return (
    <div className="cart-page">
      <section className="cart-top-banner">
        <h1>Your Shopping Cart</h1>
        <p>Review items, manage quantities and checkout securely.</p>
      </section>

      <div className="cart-header-row">
        <button className="past-orders-btn" onClick={handleOpenOrders}>
          <FontAwesomeIcon icon={faClockRotateLeft} />&nbsp; Past Orders
        </button>
      </div>

      <section className="cards-container">
        {cart.length === 0 ? (
          <p className="empty-msg">Your cart is empty.</p>
        ) : (
          cart.map((product) => (
            <div className="box cart-box" key={product.id}>
              <img src={product.thumbnail} alt={product.title} />

              <p><b>{product.title}</b></p>
              <p><b>Price:</b> ₹{(product.price * 80).toLocaleString('en-IN')}</p>

              <div className="qty-controls">
                <button className="qty-btn" onClick={() => decreaseQty(product.id)}>−</button>
                <span className="qty-count">{product.quantity}</span>
                <button className="qty-btn" onClick={() => increaseQty(product.id)}>+</button>
              </div>

              <p className="item-total">
                <b>Subtotal:</b> ₹{((product.price * 80) * product.quantity).toLocaleString('en-IN')}
              </p>

              <div className="del" onClick={() => removeItem(product.id)}>
                <FontAwesomeIcon icon={faTrash} />
              </div>
            </div>
          ))
        )}
      </section>

      {cart.length > 0 && (
        <div className="checkout-section">
          <h2 className="total-amount">Total: ₹{totalAmount.toLocaleString('en-IN')}</h2>
          <button className="order-btn" onClick={() => navigate("/Special")}>
            Proceed to Order 🛍️
          </button>
        </div>
      )}

      {showOrders && (
        <div className="modal-overlay" onClick={handleCloseOrders}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Past Orders</h2>
              <button className="modal-close" onClick={handleCloseOrders}>
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            {pastOrders.length === 0 ? (
              <div className="no-orders">
                <FontAwesomeIcon icon={faBoxOpen} size="2x" />
                <p>No past orders found.</p>
              </div>
            ) : (
              <div className="orders-list">
                {pastOrders.map((order, idx) => (
                  <div className="order-card" key={idx}>
                    <div className="order-card-header">
                      <span className="order-date">{formatDate(order.orderedAt)}</span>
                      <span className="order-badge">{order.cartItems?.length || 0} item(s)</span>
                    </div>

                    <div className="order-info">
                      <p><b>Name:</b> {order.customerName}</p>
                      <p><b>Phone:</b> {order.phone}</p>
                      <p><b>Address:</b> {order.address}</p>
                      <p><b>Payment:</b> {order.paymentMethod}</p>
                    </div>

                    <div className="order-items">
                      {order.cartItems?.map((item, i) => (
                        <div className="order-item-row" key={i}>
                          <img src={item.thumbnail} alt={item.title} className="order-item-img" />
                          <span>{item.title}</span>
                          <span className="order-item-qty">×{item.quantity}</span>
                          <span>₹{((item.price * 80) * item.quantity).toLocaleString('en-IN')}</span>
                        </div>
                      ))}
                    </div>

                    <div className="order-total">
                      Total: ₹
                      {order.cartItems?.reduce((sum, item) => sum + (item.price * 80) * item.quantity, 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AddToCart;