import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ordersAPI } from "../../services/api";
import { Order } from "../../types";

export function OrderHistory() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const response = await ordersAPI.getUserOrders();
      setOrders(response.data.data);
    } catch (err) {
      console.error("Failed to load orders:", err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "success";
      case "PENDING":
        return "warning";
      case "PROCESSING":
        return "info";
      case "FAILED":
      case "CANCELLED":
        return "danger";
      default:
        return "info";
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString();
  };

  if (loading) return <div className="loading">Loading orders...</div>;

  if (orders.length === 0) {
    return (
      <div className="container">
        <div className="empty">
          <h2>No orders yet</h2>
          <button
            onClick={() => navigate("/products")}
            className="btn btn-primary"
            style={{ marginTop: "20px" }}
          >
            Start Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 style={{ marginBottom: "30px" }}>My Orders</h1>

      {orders.map((order) => (
        <div key={order._id} className="card" style={{ marginBottom: "20px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "start",
              marginBottom: "15px",
            }}
          >
            <div>
              <h3>{order.orderId}</h3>
              <p style={{ color: "#666", fontSize: "14px" }}>
                {formatDate(order.createdAt)}
              </p>
            </div>
            <span className={`badge badge-${getStatusColor(order.status)}`}>
              {order.status}
            </span>
          </div>

          <div style={{ borderTop: "1px solid #eee", paddingTop: "15px" }}>
            <h4 style={{ marginBottom: "10px" }}>Items:</h4>
            {order.items.map((item) => (
              <div
                key={item._id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "10px 0",
                  borderBottom: "1px solid #f5f5f5",
                }}
              >
                <div>
                  <div style={{ fontWeight: "500" }}>{item.productName}</div>
                  <div style={{ fontSize: "14px", color: "#666" }}>
                    {item.quantity} × Rs. {item.price}
                  </div>
                </div>
                <div style={{ fontWeight: "bold" }}>Rs. {item.subtotal}</div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "15px",
              paddingTop: "15px",
              borderTop: "2px solid #eee",
            }}
          >
            <div style={{ fontSize: "18px", fontWeight: "bold" }}>
              Total:{" "}
              <span style={{ color: "#2196f3" }}>Rs. {order.totalAmount}</span>
            </div>

            {order.status === "PENDING" && (
              <button
                onClick={() =>
                  navigate(`/payment/${order.orderId}`, { state: { order } })
                }
                className="btn btn-primary"
              >
                Complete Payment
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
