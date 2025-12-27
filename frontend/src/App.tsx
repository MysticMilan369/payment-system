import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
} from "react-router-dom";
import { Login } from "./components/Auth/Login";
import { Register } from "./components/Auth/Register";
import { ProductList } from "./components/Products/ProductList";
import { Cart } from "./components/Cart/Cart";
import { Checkout } from "./components/Checkout/Checkout";
import { PaymentSelect } from "./components/Payment/PaymentSelect";
import { PaymentSuccess } from "./components/Payment/PaymentSuccess";
import { PaymentFailure } from "./components/Payment/PaymentFailure";
import { OrderHistory } from "./components/Orders/OrderHistory";
import "./App.css";

function Header() {
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");
  const username = localStorage.getItem("username");

  const handleLogout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("username");
    navigate("/login");
  };

  if (!userId) return null;

  return (
    <div className="header">
      <div className="header-content">
        <Link to="/products" className="logo">
          🛒 Payment System
        </Link>

        <nav className="nav">
          <Link to="/products">Products</Link>
          <Link to="/cart">Cart</Link>
          <Link to="/orders">Orders</Link>
          <span style={{ color: "#666" }}>Welcome, {username}</span>
          <button
            onClick={handleLogout}
            className="btn btn-secondary"
            style={{ padding: "8px 16px" }}
          >
            Logout
          </button>
        </nav>
      </div>
    </div>
  );
}

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const userId = localStorage.getItem("userId");
  return userId ? <>{children}</> : <Navigate to="/login" />;
}

function App() {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route
          path="/products"
          element={
            <PrivateRoute>
              <ProductList />
            </PrivateRoute>
          }
        />
        <Route
          path="/cart"
          element={
            <PrivateRoute>
              <Cart />
            </PrivateRoute>
          }
        />
        <Route
          path="/checkout"
          element={
            <PrivateRoute>
              <Checkout />
            </PrivateRoute>
          }
        />
        <Route
          path="/payment/:orderId"
          element={
            <PrivateRoute>
              <PaymentSelect />
            </PrivateRoute>
          }
        />
        <Route
          path="/payment/success"
          element={
            <PrivateRoute>
              <PaymentSuccess />
            </PrivateRoute>
          }
        />
        <Route
          path="/payment/failure"
          element={
            <PrivateRoute>
              <PaymentFailure />
            </PrivateRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <PrivateRoute>
              <OrderHistory />
            </PrivateRoute>
          }
        />

        {/* Default Route */}
        <Route path="/" element={<Navigate to="/products" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
