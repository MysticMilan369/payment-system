import { Product } from "../../types";

interface ProductCardProps {
  product: Product;
  onAddToCart: (productId: string) => void;
  onBuyNow: (productId: string) => void;
}

export function ProductCard({
  product,
  onAddToCart,
  onBuyNow,
}: ProductCardProps) {
  const isOutOfStock =
    product.stock !== null &&
    product.stock !== undefined &&
    product.stock === 0;

  const getProductTypeBadgeColor = () => {
    switch (product.type) {
      case "product":
        return "#2196f3";
      case "service":
        return "#4caf50";
      case "subscription":
        return "#ff9800";
      default:
        return "#9e9e9e";
    }
  };

  const getStockStatus = () => {
    if (product.stock === null || product.stock === undefined) {
      return { text: "Unlimited", color: "#4caf50" };
    }
    if (product.stock === 0) {
      return { text: "Out of Stock", color: "#f44336" };
    }
    if (product.stock <= 5) {
      return { text: `Only ${product.stock} left`, color: "#ff9800" };
    }
    return { text: `${product.stock} in stock`, color: "#4caf50" };
  };

  const stockStatus = getStockStatus();

  return (
    <div style={styles.card}>
      {/* Product Image */}
      <div style={styles.imageContainer}>
        <img
          src={
            product.imageUrl ||
            "https://via.placeholder.com/300x200?text=No+Image"
          }
          alt={product.name}
          style={styles.image}
        />

        {/* Product Type Badge */}
        <div
          style={{
            ...styles.typeBadge,
            backgroundColor: getProductTypeBadgeColor(),
          }}
        >
          {product.type.toUpperCase()}
        </div>
      </div>

      {/* Product Details */}
      <div style={styles.content}>
        <h3 style={styles.title}>{product.name}</h3>

        <p style={styles.description}>{product.description}</p>

        {/* Price */}
        <div style={styles.priceContainer}>
          <span style={styles.price}>Rs. {product.price.toLocaleString()}</span>
        </div>

        {/* Stock Status */}
        <div style={styles.stockContainer}>
          <span
            style={{
              ...styles.stockText,
              color: stockStatus.color,
            }}
          >
            {stockStatus.text}
          </span>
        </div>

        {/* Action Buttons */}
        <div style={styles.buttonContainer}>
          <button
            onClick={() => onAddToCart(product._id)}
            disabled={isOutOfStock}
            style={{
              ...styles.button,
              ...styles.addToCartButton,
              ...(isOutOfStock && styles.buttonDisabled),
            }}
          >
            Add to Cart
          </button>

          <button
            onClick={() => onBuyNow(product._id)}
            disabled={isOutOfStock}
            style={{
              ...styles.button,
              ...styles.buyNowButton,
              ...(isOutOfStock && styles.buttonDisabled),
            }}
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: {
    backgroundColor: "white",
    borderRadius: "8px",
    overflow: "hidden",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
    transition: "transform 0.2s, box-shadow 0.2s",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column" as const,
    height: "100%",
  },
  imageContainer: {
    position: "relative" as const,
    width: "100%",
    height: "200px",
    overflow: "hidden",
    backgroundColor: "#f5f5f5",
  },
  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover" as const,
  },
  typeBadge: {
    position: "absolute" as const,
    top: "10px",
    right: "10px",
    color: "white",
    padding: "4px 12px",
    borderRadius: "4px",
    fontSize: "12px",
    fontWeight: "bold" as const,
    textTransform: "uppercase" as const,
  },
  content: {
    padding: "16px",
    display: "flex",
    flexDirection: "column" as const,
    flexGrow: 1,
  },
  title: {
    margin: "0 0 8px 0",
    fontSize: "18px",
    fontWeight: "600" as const,
    color: "#333",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap" as const,
  },
  description: {
    margin: "0 0 12px 0",
    fontSize: "14px",
    color: "#666",
    lineHeight: "1.5",
    overflow: "hidden",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical" as const,
    flexGrow: 1,
  },
  priceContainer: {
    marginBottom: "8px",
  },
  price: {
    fontSize: "24px",
    fontWeight: "bold" as const,
    color: "#2196f3",
  },
  stockContainer: {
    marginBottom: "12px",
    minHeight: "20px",
  },
  stockText: {
    fontSize: "12px",
    fontWeight: "500" as const,
  },
  buttonContainer: {
    display: "flex",
    gap: "8px",
    marginTop: "auto",
  },
  button: {
    flex: 1,
    padding: "10px 16px",
    border: "none",
    borderRadius: "4px",
    fontSize: "14px",
    fontWeight: "600" as const,
    cursor: "pointer",
    transition: "all 0.2s",
  },
  addToCartButton: {
    backgroundColor: "#9e9e9e",
    color: "white",
  },
  buyNowButton: {
    backgroundColor: "#2196f3",
    color: "white",
  },
  buttonDisabled: {
    opacity: 0.5,
    cursor: "not-allowed",
  },
};
