import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { productsAPI, cartAPI } from "../../services/api";
import { Product } from "../../types";
import { ProductCard } from "./ProductCard";

export function ProductList() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<
    "all" | "product" | "service" | "subscription"
  >("all");

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await productsAPI.getAll();
      setProducts(response.data.data);
    } catch (err: any) {
      setError("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId: string) => {
    try {
      await cartAPI.addToCart(productId, 1);
      alert("Product added to cart! 🛒");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to add to cart");
    }
  };

  const handleBuyNow = async (productId: string) => {
    try {
      await cartAPI.addToCart(productId, 1);
      navigate("/cart");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to proceed");
    }
  };

  const filteredProducts =
    filter === "all" ? products : products.filter((p) => p.type === filter);

  if (loading) {
    return (
      <div style={styles.loading}>
        <div style={styles.spinner}></div>
        <p>Loading products...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.error}>
        <p>{error}</p>
        <button onClick={loadProducts} style={styles.retryButton}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.pageTitle}>Products & Services</h1>
        <p style={styles.subtitle}>
          Choose from our wide range of products, services, and subscriptions
        </p>
      </div>

      {/* Filter Buttons */}
      <div style={styles.filterContainer}>
        <button
          onClick={() => setFilter("all")}
          style={{
            ...styles.filterButton,
            ...(filter === "all" && styles.filterButtonActive),
          }}
        >
          All ({products.length})
        </button>
        <button
          onClick={() => setFilter("product")}
          style={{
            ...styles.filterButton,
            ...(filter === "product" && styles.filterButtonActive),
          }}
        >
          Products ({products.filter((p) => p.type === "product").length})
        </button>
        <button
          onClick={() => setFilter("service")}
          style={{
            ...styles.filterButton,
            ...(filter === "service" && styles.filterButtonActive),
          }}
        >
          Services ({products.filter((p) => p.type === "service").length})
        </button>
        <button
          onClick={() => setFilter("subscription")}
          style={{
            ...styles.filterButton,
            ...(filter === "subscription" && styles.filterButtonActive),
          }}
        >
          Subscriptions (
          {products.filter((p) => p.type === "subscription").length})
        </button>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div style={styles.empty}>
          <p>No products found in this category</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {filteredProducts.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              onAddToCart={handleAddToCart}
              onBuyNow={handleBuyNow}
            />
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "20px",
  },
  header: {
    textAlign: "center" as const,
    marginBottom: "30px",
  },
  pageTitle: {
    fontSize: "32px",
    fontWeight: "bold" as const,
    color: "#333",
    marginBottom: "8px",
  },
  subtitle: {
    fontSize: "16px",
    color: "#666",
  },
  filterContainer: {
    display: "flex",
    gap: "10px",
    justifyContent: "center",
    marginBottom: "30px",
    flexWrap: "wrap" as const,
  },
  filterButton: {
    padding: "10px 20px",
    border: "2px solid #e0e0e0",
    borderRadius: "20px",
    backgroundColor: "white",
    color: "#666",
    fontSize: "14px",
    fontWeight: "500" as const,
    cursor: "pointer",
    transition: "all 0.2s",
  },
  filterButtonActive: {
    backgroundColor: "#2196f3",
    color: "white",
    borderColor: "#2196f3",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: "24px",
  },
  loading: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    minHeight: "400px",
    color: "#666",
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: "4px solid #f3f3f3",
    borderTop: "4px solid #2196f3",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  error: {
    textAlign: "center" as const,
    padding: "40px",
    color: "#f44336",
  },
  retryButton: {
    marginTop: "20px",
    padding: "10px 24px",
    backgroundColor: "#2196f3",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "16px",
  },
  empty: {
    textAlign: "center" as const,
    padding: "60px 20px",
    color: "#999",
    fontSize: "16px",
  },
};
