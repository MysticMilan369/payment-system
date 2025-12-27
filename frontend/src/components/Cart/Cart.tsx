import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { cartAPI } from "../../services/api";
import { CartItem } from "../../types";

export function Cart() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      const response = await cartAPI.getCart();
      setCartItems(response.data.data);
    } catch (err) {
      console.error("Failed to load cart:", err);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    try {
      await cartAPI.addToCart(productId, quantity);
      await loadCart();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update cart");
    }
  };

  const removeItem = async (productId: string) => {
    try {
      await cartAPI.removeFromCart(productId);
      await loadCart();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to remove item");
    }
  };

  const clearCart = async () => {
    if (!confirm("Are you sure you want to clear the cart?")) return;

    try {
      await cartAPI.clearCart();
      await loadCart();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to clear cart");
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
  };

  if (loading) return <div className="loading">Loading cart...</div>;

  if (cartItems.length === 0) {
    return (
      <div className="container">
        <div className="empty">
          <h2>Your cart is empty</h2>
          <button
            onClick={() => navigate("/products")}
            className="btn btn-primary"
            style={{ marginTop: "20px" }}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "30px",
        }}
      >
        <h1>Shopping Cart</h1>
        <button onClick={clearCart} className="btn btn-danger">
          Clear Cart
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 350px",
          gap: "20px",
        }}
      >
        <div>
          {cartItems.map((item) => (
            <div
              key={item._id}
              className="card"
              style={{ display: "flex", gap: "20px" }}
            >
              <img
                src={item.product.imageUrl || "https://via.placeholder.com/150"}
                alt={item.product.name}
                style={{
                  width: "150px",
                  height: "150px",
                  objectFit: "cover",
                  borderRadius: "4px",
                }}
              />

              <div style={{ flex: 1 }}>
                <h3>{item.product.name}</h3>
                <p
                  style={{
                    fontSize: "18px",
                    fontWeight: "bold",
                    color: "#2196f3",
                    margin: "10px 0",
                  }}
                >
                  Rs. {item.product.price}
                </p>

                <div
                  style={{ display: "flex", gap: "10px", alignItems: "center" }}
                >
                  <button
                    onClick={() =>
                      updateQuantity(item.productId, item.quantity - 1)
                    }
                    className="btn btn-secondary"
                    disabled={item.quantity <= 1}
                  >
                    -
                  </button>
                  <span style={{ padding: "0 15px", fontSize: "18px" }}>
                    {item.quantity}
                  </span>
                  <button
                    onClick={() =>
                      updateQuantity(item.productId, item.quantity + 1)
                    }
                    className="btn btn-secondary"
                    disabled={
                      item.product.stock !== null &&
                      item.quantity >= item.product.stock!
                    }
                  >
                    +
                  </button>
                  <button
                    onClick={() => removeItem(item.productId)}
                    className="btn btn-danger"
                    style={{ marginLeft: "auto" }}
                  >
                    Remove
                  </button>
                </div>

                <p style={{ marginTop: "10px", fontSize: "16px" }}>
                  Subtotal:{" "}
                  <strong>Rs. {item.product.price * item.quantity}</strong>
                </p>
              </div>
            </div>
          ))}
        </div>

        <div>
          <div className="card" style={{ position: "sticky", top: "20px" }}>
            <h3 style={{ marginBottom: "20px" }}>Order Summary</h3>

            <div style={{ borderTop: "1px solid #ddd", paddingTop: "15px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "10px",
                }}
              >
                <span>Items ({cartItems.length})</span>
                <span>Rs. {calculateTotal()}</span>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "20px",
                  fontSize: "20px",
                  fontWeight: "bold",
                }}
              >
                <span>Total</span>
                <span style={{ color: "#2196f3" }}>Rs. {calculateTotal()}</span>
              </div>

              <button
                onClick={() => navigate("/checkout")}
                className="btn btn-success"
                style={{ width: "100%" }}
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
