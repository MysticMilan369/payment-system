import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { cartAPI, ordersAPI } from "../../services/api";
import { CartItem, Order } from "../../types";

export function Checkout() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      const response = await cartAPI.getCart();
      setCartItems(response.data.data);

      if (response.data.data.length === 0) {
        navigate("/cart");
      }
    } catch (err) {
      console.error("Failed to load cart:", err);
    } finally {
      setLoading(false);
    }
  };

  const createOrder = async () => {
    setCreating(true);

    try {
      const response = await ordersAPI.createOrder([], true);
      const createdOrder = response.data.data;
      setOrder(createdOrder);

      // Proceed to payment selection
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to create order");
      setCreating(false);
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
  };

  if (loading) return <div className="loading">Loading...</div>;

  // If order created, show payment selection
  if (order) {
    return (
      <div className="container">
        <div style={{ maxWidth: "600px", margin: "0 auto" }}>
          <div className="card">
            <h2 style={{ textAlign: "center", marginBottom: "20px" }}>
              Select Payment Method
            </h2>

            <div
              style={{
                marginBottom: "20px",
                padding: "15px",
                backgroundColor: "#f5f5f5",
                borderRadius: "4px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "10px",
                }}
              >
                <span>Order ID:</span>
                <strong>{order.orderId}</strong>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "10px",
                }}
              >
                <span>Total Amount:</span>
                <strong style={{ color: "#2196f3", fontSize: "20px" }}>
                  Rs. {order.totalAmount}
                </strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Status:</span>
                <span className="badge badge-warning">{order.status}</span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: "10px",
                  fontSize: "12px",
                  color: "#666",
                }}
              >
                <span>Version:</span>
                <span>{order.__v}</span>
              </div>
            </div>

            <p
              style={{
                textAlign: "center",
                marginBottom: "20px",
                color: "#666",
              }}
            >
              Choose your preferred payment method to complete the purchase
            </p>

            <button
              onClick={() =>
                navigate(`/payment/${order.orderId}`, { state: { order } })
              }
              className="btn btn-primary"
              style={{ width: "100%" }}
            >
              Continue to Payment
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 style={{ marginBottom: "30px" }}>Checkout</h1>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 350px",
          gap: "20px",
        }}
      >
        <div>
          <div className="card">
            <h3 style={{ marginBottom: "20px" }}>Order Items</h3>

            {cartItems.map((item) => (
              <div
                key={item._id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "15px 0",
                  borderBottom: "1px solid #eee",
                }}
              >
                <div style={{ flex: 1 }}>
                  <h4>{item.product.name}</h4>
                  <p style={{ color: "#666", fontSize: "14px" }}>
                    Quantity: {item.quantity} × Rs. {item.product.price}
                  </p>
                </div>
                <div style={{ fontWeight: "bold", fontSize: "16px" }}>
                  Rs. {item.product.price * item.quantity}
                </div>
              </div>
            ))}
          </div>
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
                onClick={createOrder}
                className="btn btn-success"
                style={{ width: "100%" }}
                disabled={creating}
              >
                {creating ? "Creating Order..." : "Create Order"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
