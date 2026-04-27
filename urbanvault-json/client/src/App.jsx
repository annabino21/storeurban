import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load cart
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("cart")) || [];
    setCart(saved);
  }, []);

  // Save cart
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // Fetch from JSON Server
  const fetchProducts = async () => {
    const res = await axios.get("http://localhost:3001/products");
    setProducts(res.data);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Add to cart
  const addToCart = (product) => {
    const existing = cart.find((item) => item.id === product.id);

    if (existing) {
      setCart(
        cart.map((item) =>
          item.id === product.id
            ? { ...item, qty: item.qty + 1 }
            : item
        )
      );
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  };

  // Remove item
  const removeFromCart = (id) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  // Total
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  // Fake payment
  const handlePayment = () => {
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      setPaymentSuccess(true);
      setCart([]);
      localStorage.removeItem("cart");
    }, 2000);
  };

  // Filter + search
  const filteredProducts = products.filter((p) => {
    return (
      (filter === "all" || p.category === filter) &&
      p.name.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="app">
      <h1>URBANVAULT</h1>

      <input
        placeholder="Search drip..."
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="filters">
        <button onClick={() => setFilter("all")}>All</button>
        <button onClick={() => setFilter("shoes")}>Shoes</button>
        <button onClick={() => setFilter("hoodie")}>Hoodies</button>
        <button onClick={() => setFilter("pants")}>Pants</button>
      </div>

      <div className="grid">
        {filteredProducts.map((p) => (
          <div className="card" key={p.id}>
            {p.trending && <span className="badge">🔥 Trending</span>}
            <img src={p.image} />
            <h2>{p.name}</h2>
            <p>₹{p.price}</p>
            <button onClick={() => addToCart(p)}>
              Add to Cart
            </button>
          </div>
        ))}
      </div>

      <div className="cart">
        <h2>🛒 Cart</h2>

        {cart.map((item) => (
          <div key={item.id} className="cart-item">
            <p>{item.name}</p>
            <p>Qty: {item.qty}</p>
            <p>₹{item.price * item.qty}</p>
            <button onClick={() => removeFromCart(item.id)}>
              X
            </button>
          </div>
        ))}

        <h3>Total: ₹{total}</h3>

        {cart.length > 0 && (
          <button onClick={() => setShowCheckout(true)}>
            Checkout 💳
          </button>
        )}
      </div>

      {showCheckout && !paymentSuccess && (
        <div className="checkout">
          <h2>💳 Checkout</h2>

          <input placeholder="Card Number" />
          <input placeholder="Name on Card" />
          <input placeholder="Expiry Date" />
          <input placeholder="CVV" />

          <button onClick={handlePayment}>
            {loading ? "Processing..." : `Pay ₹${total}`}
          </button>
        </div>
      )}

      {paymentSuccess && (
        <div className="success">
          <h2>✅ Payment Successful!</h2>
          <p>Your order is on the way 🚀</p>
        </div>
      )}
    </div>
  );
}

export default App;