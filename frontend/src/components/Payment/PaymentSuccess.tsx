import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

export function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(5);

  const paymentId = searchParams.get("paymentId");
  const refId = searchParams.get("refId");

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          navigate("/orders");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "80vh",
      }}
    >
      <div className="card" style={{ maxWidth: "500px", textAlign: "center" }}>
        <div
          style={{
            width: "80px",
            height: "80px",
            margin: "0 auto 20px",
            backgroundColor: "#4caf50",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "40px",
            color: "white",
          }}
        >
          ✓
        </div>

        <h1 style={{ color: "#4caf50", marginBottom: "10px" }}>
          Payment Successful!
        </h1>

        <p style={{ color: "#666", marginBottom: "30px" }}>
          Your payment has been processed successfully.
        </p>

        <div
          style={{
            backgroundColor: "#f5f5f5",
            padding: "20px",
            borderRadius: "8px",
            marginBottom: "20px",
          }}
        >
          {paymentId && (
            <div style={{ marginBottom: "10px" }}>
              <span style={{ color: "#666" }}>Payment ID:</span>{" "}
              <strong style={{ fontFamily: "monospace" }}>{paymentId}</strong>
            </div>
          )}
          {refId && (
            <div>
              <span style={{ color: "#666" }}>Reference ID:</span>{" "}
              <strong style={{ fontFamily: "monospace" }}>{refId}</strong>
            </div>
          )}
        </div>

        <p style={{ color: "#999", fontSize: "14px", marginBottom: "20px" }}>
          Redirecting to orders in {countdown} seconds...
        </p>

        <button
          onClick={() => navigate("/orders")}
          className="btn btn-primary"
          style={{ marginRight: "10px" }}
        >
          View Orders
        </button>

        <button
          onClick={() => navigate("/products")}
          className="btn btn-secondary"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}
