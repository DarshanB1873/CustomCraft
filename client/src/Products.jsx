import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Products() {
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get("http://localhost:5000/api/products")
      .then(res => {
        console.log("Products:", res.data); // 🔥 debug
        setProducts(res.data);
      })
      .catch(err => {
        console.log("Error fetching products:", err);
      });
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h1 style={{ textAlign: "center" }}>Our Products 🛍️</h1>

      {/* GRID */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
        gap: "20px",
        marginTop: "20px"
      }}>
        {products.length === 0 ? (
          <h2>Loading products...</h2>
        ) : (
          products.map((p) => (
            <div
              key={p._id}
              onClick={() => {
                console.log("Clicked ID:", p._id); // 🔥 debug
                navigate(`/product/${p._id}`);
              }}
              style={{
                border: "1px solid #ddd",
                borderRadius: "10px",
                padding: "15px",
                cursor: "pointer",
                boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                transition: "0.3s"
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.05)"}
              onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
            >
              {/* IMAGE */}
              <img
                src={p.image}
                alt={p.name}
                style={{
                  width: "100%",
                  height: "200px",
                  objectFit: "cover",
                  borderRadius: "8px"
                }}
              />

              <h3>{p.name}</h3>
              <p>₹ {p.price}</p>

              {/* BUTTONS */}
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    flex: 1,
                    padding: "8px",
                    background: "black",
                    color: "white",
                    border: "none",
                    borderRadius: "5px"
                  }}
                >
                  Buy Now
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/customize/${p._id}`);
                  }}
                  style={{
                    flex: 1,
                    padding: "8px",
                    background: "blue",
                    color: "white",
                    border: "none",
                    borderRadius: "5px"
                  }}
                >
                  Customize 🎨
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Products;