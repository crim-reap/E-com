import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faCartShopping } from "@fortawesome/free-solid-svg-icons";
import "../components/wishlist.css";
import heroImg from "../assets/about/wishlist-hero.png";

function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);

  const loadData = async () => {
    const storedUser = localStorage.getItem('loggedInUser');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);

      try {
        const wishRes = await fetch(`http://localhost:8080/api/wishlist/${parsedUser.id}`);
        if (wishRes.ok) {
          const wishData = await wishRes.json();
          setWishlist(wishData.map(item => item.product));
        }

        const cartRes = await fetch(`http://localhost:8080/api/cart/${parsedUser.id}`);
        if (cartRes.ok) {
          const cartData = await cartRes.json();
          setCart(cartData.map(item => item.product));
        }
      } catch (error) {
        console.error("Error loading wishlist/cart from backend", error);
      }
    } else {
      const storedWishlist = localStorage.getItem("wishlist");
      if (storedWishlist) setWishlist(JSON.parse(storedWishlist));

      const storedCart = localStorage.getItem("cart");
      if (storedCart) setCart(JSON.parse(storedCart));
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const isInCart = (id) => cart.some((item) => item.id === id);

  const removeWish = async (id) => {
    if (user) {
      try {
        await fetch(`http://localhost:8080/api/wishlist/${user.id}/remove/${id}`, { method: 'DELETE' });
      } catch (error) {
        console.error("Failed to remove item on backend", error);
      }
    }
    const updated = wishlist.filter((product) => product.id !== id);
    setWishlist(updated);
    if (!user) localStorage.setItem("wishlist", JSON.stringify(updated));
  };

  const toggleCart = async (product) => {
    if (user) {
      const exists = isInCart(product.id);
      try {
        if (exists) {
          await fetch(`http://localhost:8080/api/cart/${user.id}/remove/${product.id}`, { method: 'DELETE' });
          setCart(cart.filter(item => item.id !== product.id));
        } else {
          await fetch(`http://localhost:8080/api/cart/${user.id}/add/${product.id}`, { method: 'POST' });
          setCart([...cart, product]);
        }
      } catch (error) {
        console.error("Failed to toggle cart on backend", error);
      }
    } else {
      const current = JSON.parse(localStorage.getItem("cart")) || [];
      const exists = current.find((item) => item.id === product.id);

      let updated;
      if (exists) {
        updated = current.filter((item) => item.id !== product.id);
      } else {
        updated = [...current, { ...product, quantity: 1 }];
      }

      localStorage.setItem("cart", JSON.stringify(updated));
      setCart(updated);
    }
  };

  return (
    <div className="wishlist-page">
      <section
        className="wishlist-hero"
        style={{ backgroundImage: `url(${heroImg})` }}
      ></section>

      <section className="wishlist-head">
        <h2>Your Wishlist</h2>
        <p>Saved favorites waiting for you.</p>
      </section>

      <section className="cards-container">
        {wishlist.length === 0 ? (
          <div className="empty-wishlist">
            <h3>Your wishlist is empty</h3>
            <p>Add products you love and they’ll appear here.</p>
          </div>
        ) : (
          wishlist.map((product) => (
            <div className="box" key={product.id}>
              <img src={product.thumbnail} alt={product.title} />

              <p><b>{product.title}</b></p>
              <p><b>Price:</b> ₹{(product.price * 80).toLocaleString('en-IN')}</p>
              <p><b>Rating:</b> ⭐ {product.rating}</p>

              <div className="wishlist-actions">
                <div
                  className={`cart ${isInCart(product.id) ? "active" : ""}`}
                  onClick={() => toggleCart(product)}
                >
                  <FontAwesomeIcon icon={faCartShopping} />
                </div>

                <div
                  className="del"
                  onClick={() => removeWish(product.id)}
                >
                  <FontAwesomeIcon icon={faTrash} />
                </div>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default Wishlist;