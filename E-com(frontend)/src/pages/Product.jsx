import { useEffect, useState } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash, faHeart, faCartShopping } from '@fortawesome/free-solid-svg-icons';
import "../components/Product.css";
import heroImg from "../assets/about/product-hero.png";

const Product = () => {
  const [products, setApiData] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [outOfStockIds, setOutOfStockIds] = useState(new Set());
  const [user, setUser] = useState(null);

  const loadData = async () => {
    try {
      // Load Categories
      const catRes = await fetch('http://localhost:8080/api/products/categories');
      if (catRes.ok) {
        const catData = await catRes.json();
        setCategories(catData);
      }

      // Load Products
      const apiRes = await fetch('http://localhost:8080/api/products');
      if (apiRes.ok) {
        const apiResJson = await apiRes.json();
        const prods = apiResJson.products;
        setApiData(prods);

        const shuffled = [...prods].sort(() => Math.random() - 0.5);
        const oos = new Set(shuffled.slice(0, 3).map(p => p.id));
        setOutOfStockIds(oos);
      }
    } catch (error) {
      console.log("Error loading products/categories:", error);
    }
  };

  const loadUserCartAndWishlist = async (userId) => {
    try {
      // Load Wishlist
      const wishRes = await fetch(`http://localhost:8080/api/wishlist/${userId}`);
      if (wishRes.ok) {
        const wishData = await wishRes.json();
        setWishlist(wishData.map(item => item.product));
      }

      // Load Cart
      const cartRes = await fetch(`http://localhost:8080/api/cart/${userId}`);
      if (cartRes.ok) {
        const cartData = await cartRes.json();
        setCart(cartData.map(item => item.product));
      }
    } catch (error) {
      console.error("Error loading user data:", error);
    }
  };

  useEffect(() => {
    loadData();

    const storedUser = localStorage.getItem('loggedInUser');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      loadUserCartAndWishlist(parsedUser.id);
    } else {
      const storedWishlist = localStorage.getItem("wishlist");
      if (storedWishlist) setWishlist(JSON.parse(storedWishlist));

      const storedCart = localStorage.getItem("cart");
      if (storedCart) setCart(JSON.parse(storedCart));
    }
  }, []);

  const isInWishlist = (productId) => wishlist.some(item => item.id === productId);

  const toggleWishlist = async (product) => {
    if (user) {
      const exists = isInWishlist(product.id);
      try {
        if (exists) {
          await fetch(`http://localhost:8080/api/wishlist/${user.id}/remove/${product.id}`, { method: 'DELETE' });
          setWishlist(wishlist.filter(item => item.id !== product.id));
        } else {
          await fetch(`http://localhost:8080/api/wishlist/${user.id}/add/${product.id}`, { method: 'POST' });
          setWishlist([...wishlist, product]);
        }
      } catch (error) {
        console.error("Error toggling wishlist:", error);
      }
    } else {
      // Fallback for guest
      const current = JSON.parse(localStorage.getItem("wishlist")) || [];
      const exists = current.find(item => item.id === product.id);
      const updated = exists
        ? current.filter(item => item.id !== product.id)
        : [...current, { ...product, outOfStock: outOfStockIds.has(product.id) }];
      localStorage.setItem("wishlist", JSON.stringify(updated));
      setWishlist(updated);
    }
  };

  const isInCart = (productId) => cart.some(item => item.id === productId);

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
        console.error("Error toggling cart:", error);
      }
    } else {
      const current = JSON.parse(localStorage.getItem("cart")) || [];
      const exists = current.find(item => item.id === product.id);
      const updated = exists
        ? current.filter(item => item.id !== product.id)
        : [...current, { ...product, quantity: 1 }];
      localStorage.setItem("cart", JSON.stringify(updated));
      setCart(updated);
    }
  };

  const BlinkGone = (id) => {
    setApiData(products.filter(product => product.id !== id));
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="product-page">
      <section className="product-hero" style={{ backgroundImage: `url(${heroImg})` }}></section>

      <div className="contai">
        <div className="search-wrapper">
          <input
            type="text"
            className="search-input"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Categories Filter Bar */}
        <div className="categories-wrapper" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '30px' }}>
          <button 
            onClick={() => setSelectedCategory("All")}
            style={{ padding: '8px 16px', borderRadius: '20px', border: 'none', background: selectedCategory === "All" ? '#000' : '#e0e0e0', color: selectedCategory === "All" ? '#fff' : '#000', cursor: 'pointer', fontWeight: 'bold' }}
          >
            All
          </button>
          {categories.map(cat => (
            <button 
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{ padding: '8px 16px', borderRadius: '20px', border: 'none', background: selectedCategory === cat ? '#000' : '#e0e0e0', color: selectedCategory === cat ? '#fff' : '#000', cursor: 'pointer', textTransform: 'capitalize' }}
            >
              {cat}
            </button>
          ))}
        </div>

        {search && filteredProducts.length === 0 && (
          <p className="no-results">Sorry, product not available :(</p>
        )}
        
        {!search && filteredProducts.length === 0 && selectedCategory !== "All" && (
          <p className="no-results">No products found in {selectedCategory}</p>
        )}

        <section className="cards-container">
          {filteredProducts.map((product) => {
            const oos = outOfStockIds.has(product.id);
            const priceInRupees = (product.price * 80).toLocaleString('en-IN');

            return (
              <div className={`box ${oos ? "oos-box" : ""}`} key={product.id}>
                {oos && <div className="oos-badge">Out of Stock</div>}

                <div
                  className={`wish ${isInWishlist(product.id) ? "active" : ""}`}
                  onClick={() => toggleWishlist(product)}
                >
                  <FontAwesomeIcon icon={faHeart} />
                </div>

                <div
                  className={`cart ${isInCart(product.id) ? "active" : ""} ${oos ? "icon-disabled" : ""}`}
                  onClick={() => !oos && toggleCart(product)}
                >
                  <FontAwesomeIcon icon={faCartShopping} />
                </div>

                <img src={product.thumbnail} alt={product.title} />

                <p><b>{product.title}</b></p>
                <p><b>Price:</b> ₹{priceInRupees}</p>
                <p><b>Rating:</b> ⭐{product.rating}</p>

                {oos && (
                  <p className="notify-msg">You will be notified when available</p>
                )}

                {!oos && (
                  <div className="del" onClick={() => BlinkGone(product.id)}>
                    <FontAwesomeIcon icon={faTrash} />
                  </div>
                )}
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
};

export default Product;