import { useSearchParams, useNavigate } from "react-router-dom";

export function PaymentFailure() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const paymentId = searchParams.get("paymentId");
  const error = searchParams.get("error");

  const getErrorMessage = () => {
    switch (error) {
      case "no_data":
        return "No payment data received from gateway";
      case "invalid_signature":
        return "Invalid payment signature - security check failed";
      case "processing_error":
        return "Error processing payment";
      case "invalid_callback":
        return "Invalid callback data";
      default:
        return "Payment failed or was cancelled";
    }
  };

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
            backgroundColor: "#f44336",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "40px",
            color: "white",
          }}
        >
          ✕
        </div>

        <h1 style={{ color: "#f44336", marginBottom: "10px" }}>
          Payment Failed
        </h1>

        <p style={{ color: "#666", marginBottom: "30px" }}>
          {getErrorMessage()}
        </p>

        {paymentId && (
          <div
            style={{
              backgroundColor: "#f5f5f5",
              padding: "20px",
              borderRadius: "8px",
              marginBottom: "20px",
            }}
          >
            <div>
              <span style={{ color: "#666" }}>Payment ID:</span>{" "}
              <strong style={{ fontFamily: "monospace" }}>{paymentId}</strong>
            </div>
          </div>
        )}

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
