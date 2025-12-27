import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { paymentAPI, ordersAPI } from "../../services/api";
import { Order } from "../../types";

export function PaymentSelect() {
  const { orderId } = useParams<{ orderId: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const [order, setOrder] = useState<Order | null>(
    location.state?.order || null
  );
  const [loading, setLoading] = useState(!order);
  const [processing, setProcessing] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<
    "esewa" | "khalti" | null
  >(null);

  useEffect(() => {
    if (!order && orderId) {
      loadOrder();
    }
  }, [orderId]);

  const loadOrder = async () => {
    try {
      const response = await ordersAPI.getOrderById(orderId!);
      setOrder(response.data.data);
    } catch (err: any) {
      alert("Failed to load order");
      navigate("/orders");
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (provider: "esewa" | "khalti") => {
    if (!order) return;

    setProcessing(true);
    setSelectedProvider(provider);

    try {
      // CRITICAL: Send current version for atomic locking
      const response = await paymentAPI.initiatePayment(
        order.orderId,
        provider,
        order.__v
      );

      const { gateway } = response.data.data;

      if (provider === "esewa") {
        // Auto-submit form to eSewa
        const form = document.createElement("form");
        form.method = "POST";
        form.action = gateway.gatewayUrl;

        Object.keys(gateway.paymentData).forEach((key) => {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = key;
          input.value = gateway.paymentData[key];
          form.appendChild(input);
        });

        document.body.appendChild(form);
        form.submit();
      } else if (provider === "khalti") {
        // Redirect to Khalti
        window.location.href = gateway.payment_url;
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || "Payment initiation failed";
      alert(errorMessage);

      // If version conflict, refresh order
      if (err.response?.status === 409) {
        await loadOrder();
      }

      setProcessing(false);
      setSelectedProvider(null);
    }
  };

  if (loading) return <div className="loading">Loading order...</div>;
  if (!order) return <div className="error">Order not found</div>;

  return (
    <div className="container">
      <div style={{ maxWidth: "600px", margin: "0 auto" }}>
        <div className="card">
          <h2 style={{ textAlign: "center", marginBottom: "30px" }}>
            Complete Payment
          </h2>

          {/* Order Details */}
          <div
            style={{
              marginBottom: "30px",
              padding: "20px",
              backgroundColor: "#f5f5f5",
              borderRadius: "8px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "10px",
              }}
            >
              <span style={{ color: "#666" }}>Order ID:</span>
              <strong>{order.orderId}</strong>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "10px",
              }}
            >
              <span style={{ color: "#666" }}>Amount:</span>
              <strong style={{ fontSize: "24px", color: "#2196f3" }}>
                Rs. {order.totalAmount}
              </strong>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "10px",
              }}
            >
              <span style={{ color: "#666" }}>Status:</span>
              <span
                className={`badge badge-${
                  order.status === "PENDING" ? "warning" : "info"
                }`}
              >
                {order.status}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "12px",
                color: "#999",
              }}
            >
              <span>Version:</span>
              <span>{order.__v}</span>
            </div>
          </div>

          {/* Payment Methods */}
          <h3 style={{ marginBottom: "20px", textAlign: "center" }}>
            Select Payment Method
          </h3>

          <div
            style={{ display: "flex", flexDirection: "column", gap: "15px" }}
          >
            {/* eSewa Button */}
            <button
              onClick={() => handlePayment("esewa")}
              disabled={processing || order.status !== "PENDING"}
              style={{
                padding: "20px",
                border: "2px solid #60bb46",
                borderRadius: "8px",
                backgroundColor:
                  processing && selectedProvider === "esewa"
                    ? "#e8f5e9"
                    : "white",
                cursor:
                  processing || order.status !== "PENDING"
                    ? "not-allowed"
                    : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "15px",
                transition: "all 0.3s",
              }}
              onMouseEnter={(e) => {
                if (!processing && order.status === "PENDING") {
                  e.currentTarget.style.backgroundColor = "#f1f8f4";
                }
              }}
              onMouseLeave={(e) => {
                if (!(processing && selectedProvider === "esewa")) {
                  e.currentTarget.style.backgroundColor = "white";
                }
              }}
            >
              <div
                style={{
                  width: "50px",
                  height: "50px",
                  backgroundColor: "#60bb46",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontWeight: "bold",
                  fontSize: "20px",
                }}
              >
                e
              </div>
              <div style={{ flex: 1, textAlign: "left" }}>
                <div
                  style={{
                    fontWeight: "bold",
                    fontSize: "18px",
                    color: "#333",
                  }}
                >
                  eSewa
                </div>
                <div style={{ fontSize: "14px", color: "#666" }}>
                  Pay with eSewa Digital Wallet
                </div>
              </div>
              {processing && selectedProvider === "esewa" && (
                <div style={{ color: "#60bb46" }}>Processing...</div>
              )}
            </button>

            {/* Khalti Button */}
            <button
              onClick={() => handlePayment("khalti")}
              disabled={processing || order.status !== "PENDING"}
              style={{
                padding: "20px",
                border: "2px solid #5c2d91",
                borderRadius: "8px",
                backgroundColor:
                  processing && selectedProvider === "khalti"
                    ? "#f3e5f5"
                    : "white",
                cursor:
                  processing || order.status !== "PENDING"
                    ? "not-allowed"
                    : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "15px",
                transition: "all 0.3s",
              }}
              onMouseEnter={(e) => {
                if (!processing && order.status === "PENDING") {
                  e.currentTarget.style.backgroundColor = "#f5f0f8";
                }
              }}
              onMouseLeave={(e) => {
                if (!(processing && selectedProvider === "khalti")) {
                  e.currentTarget.style.backgroundColor = "white";
                }
              }}
            >
              <div
                style={{
                  width: "50px",
                  height: "50px",
                  backgroundColor: "#5c2d91",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontWeight: "bold",
                  fontSize: "20px",
                }}
              >
                K
              </div>
              <div style={{ flex: 1, textAlign: "left" }}>
                <div
                  style={{
                    fontWeight: "bold",
                    fontSize: "18px",
                    color: "#333",
                  }}
                >
                  Khalti
                </div>
                <div style={{ fontSize: "14px", color: "#666" }}>
                  Pay with Khalti Digital Wallet
                </div>
              </div>
              {processing && selectedProvider === "khalti" && (
                <div style={{ color: "#5c2d91" }}>Processing...</div>
              )}
            </button>
          </div>

          {order.status !== "PENDING" && (
            <div
              style={{
                marginTop: "20px",
                padding: "15px",
                backgroundColor: "#fff3cd",
                borderRadius: "4px",
                textAlign: "center",
              }}
            >
              This order is already being processed or completed.
            </div>
          )}

          <button
            onClick={() => navigate("/orders")}
            className="btn btn-secondary"
            style={{ width: "100%", marginTop: "20px" }}
            disabled={processing}
          >
            Back to Orders
          </button>
        </div>
      </div>
    </div>
  );
}
