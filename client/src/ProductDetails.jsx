import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    axios.get("http://localhost:5000/api/products")
      .then(res => {
        const found = res.data.find(p => p._id === id);
        setProduct(found);
      })
      .catch(err => console.log(err));
  }, [id]);

  if (!product) return <h2 style={{ padding: "20px" }}>Loading...</h2>;

  return (
    <div style={{ padding: "20px" }}>
      <div style={{
        display: "flex",
        gap: "30px",
        alignItems: "center"
      }}>
        <img
          src={product.image}
          alt={product.name}
          style={{ width: "300px", borderRadius: "10px" }}
        />

        <div>
          <h1>{product.name}</h1>
          <h2>₹ {product.price}</h2>

          <button style={{
            padding: "10px",
            marginTop: "10px",
            background: "black",
            color: "white",
            border: "none",
            borderRadius: "5px"
          }}>
            Buy Now
          </button>

          <button style={{
            padding: "10px",
            marginTop: "10px",
            marginLeft: "10px",
            background: "blue",
            color: "white",
            border: "none",
            borderRadius: "5px"
          }}>
            Customize 🎨
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;