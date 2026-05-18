import { useEffect, useRef, useState, useContext } from "react";
import { fabric } from "fabric";
import { useParams, useNavigate } from "react-router-dom";
import { CartContext } from "./context/CartContext";
import axios from "axios";
import toast from "react-hot-toast";
import { Type, Image as ImageIcon, Trash2, ShoppingCart, Loader2 } from "lucide-react";

function Customizer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  
  const canvasRef = useRef(null);
  const canvasInitRef = useRef(null);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [textColor, setTextColor] = useState("#FFD700");
  const [textSize, setTextSize] = useState(24);
  const [activeObject, setActiveObject] = useState(null);
  const [isDrawingMode, setIsDrawingMode] = useState(false);

  const CANVAS_W = 500;
  const CANVAS_H = 500;

  const PRINT_AREA = {
    left: 60,
    top: 60,
    width: 380,
    height: 380,
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await axios.get(`http://localhost:5000/api/products/${id}`);
        setProduct(data);
      } catch (error) {
        toast.error("Product not found");
        navigate("/");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  useEffect(() => {
    if (!product || loading) return;
    if (canvasInitRef.current) return;
    canvasInitRef.current = true;

    const canvasEl = document.getElementById("canvas");
    const canvas = new fabric.Canvas(canvasEl, {
      width: CANVAS_W,
      height: CANVAS_H,
      preserveObjectStacking: true,
      backgroundColor: "#ffffff",
    });
    canvasRef.current = canvas;

    fabric.Image.fromURL(
      product.image,
      function (img, isError) {
        if (isError || !img) {
          toast.error("Could not load product image. You can still design on a blank canvas.");
          canvas.renderAll();
          return;
        }
        const scale = Math.min(CANVAS_W / img.width, CANVAS_H / img.height);
        img.set({
          scaleX: scale, scaleY: scale,
          originX: "center", originY: "center",
          left: CANVAS_W / 2, top: CANVAS_H / 2,
          selectable: false, evented: false,
        });
        canvas.setBackgroundImage(img, function () {
          canvas.renderAll();
        });
      },
      { crossOrigin: "anonymous" }
    );

    const border = new fabric.Rect({
      left: PRINT_AREA.left, top: PRINT_AREA.top,
      width: PRINT_AREA.width, height: PRINT_AREA.height,
      fill: "transparent",
      stroke: "rgba(255, 215, 0, 0.5)",
      strokeWidth: 2, strokeDashArray: [5, 5],
      selectable: false, evented: false,
    });
    canvas.add(border);

    canvas.on("object:moving", function (e) {
      const obj = e.target;
      if (!obj) return;
      const b = obj.getBoundingRect();
      if (b.left < PRINT_AREA.left) obj.set("left", obj.left + PRINT_AREA.left - b.left);
      if (b.top < PRINT_AREA.top) obj.set("top", obj.top + PRINT_AREA.top - b.top);
      if (b.left + b.width > PRINT_AREA.left + PRINT_AREA.width)
        obj.set("left", obj.left - (b.left + b.width - PRINT_AREA.left - PRINT_AREA.width));
      if (b.top + b.height > PRINT_AREA.top + PRINT_AREA.height)
        obj.set("top", obj.top - (b.top + b.height - PRINT_AREA.top - PRINT_AREA.height));
      obj.setCoords();
    });

    canvas.on("selection:created", (e) => setActiveObject(e.selected[0]));
    canvas.on("selection:updated", (e) => setActiveObject(e.selected[0]));
    canvas.on("selection:cleared", () => setActiveObject(null));

    return () => {
      canvas.dispose();
      canvasInitRef.current = false;
    };
  }, [product, loading]);

  const addText = () => {
    if (!canvasRef.current) return;
    const text = new fabric.IText("Your Text", {
      left: PRINT_AREA.left + 20,
      top: PRINT_AREA.top + 20,
      fill: textColor,
      fontSize: textSize,
      fontFamily: "Inter",
      fontWeight: "bold",
      selectable: true,
      evented: true,
      editable: true,
    });
    canvasRef.current.add(text);
    canvasRef.current.setActiveObject(text);
    setActiveObject(text);
    canvasRef.current.renderAll();
  };

  const uploadImage = (e) => {
    if (!canvasRef.current) return;
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (f) {
      fabric.Image.fromURL(f.target.result, function (img) {
        img.scaleToWidth(100);
        img.set({ left: 150, top: 150 });
        canvasRef.current.add(img);
        canvasRef.current.setActiveObject(img);
        setActiveObject(img);
        canvasRef.current.renderAll();
      });
    };
    reader.readAsDataURL(file);
  };

  const deleteSelected = () => {
    if (!canvasRef.current) return;
    const objs = canvasRef.current.getActiveObjects();
    if (objs.length) {
      canvasRef.current.discardActiveObject();
      objs.forEach(function (o) { canvasRef.current.remove(o); });
      canvasRef.current.renderAll();
    }
  };

  const handleAddToCart = () => {
    if (!canvasRef.current) return;
    canvasRef.current.discardActiveObject();
    canvasRef.current.renderAll();

    const dataUrl = canvasRef.current.toDataURL({
      format: "png",
      multiplier: 0.3,
    });

    addToCart(product, 1, dataUrl);
    toast.success("Added customized design to cart!");
    navigate("/cart");
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-10 h-10 text-primary animate-spin" /></div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 flex justify-center items-center">
          <div className="glass-panel p-4 rounded-xl shadow-[0_0_30px_rgba(255,215,0,0.1)]">
            <canvas id="canvas" className="rounded-lg"></canvas>
          </div>
        </div>

        <div className="w-full lg:w-96 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">{product?.name} Designer</h1>
            <p className="text-gray-400">Design inside the highlighted area. Add text or images to make it yours.</p>
          </div>

          <div className="glass-panel p-6 rounded-xl space-y-6 border border-white/5">
            <div className="grid grid-cols-2 gap-4">
              <button onClick={addText}
                className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white p-3 rounded-lg hover:bg-primary hover:text-black hover:border-primary transition-all"
              >
                <Type size={20} /> Add Text
              </button>
              
              <label className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white p-3 rounded-lg hover:bg-primary hover:text-black hover:border-primary transition-all cursor-pointer">
                <ImageIcon size={20} /> Add Image
                <input type="file" className="hidden" onChange={uploadImage} accept="image/*" />
              </label>

              <button onClick={() => {
                  if (!canvasRef.current) return;
                  const next = !canvasRef.current.isDrawingMode;
                  canvasRef.current.isDrawingMode = next;
                  if (next) {
                    canvasRef.current.freeDrawingBrush.color = textColor;
                    canvasRef.current.freeDrawingBrush.width = 5;
                  }
                  setIsDrawingMode(next);
                }}
                className={`col-span-2 flex items-center justify-center gap-2 border border-white/10 p-3 rounded-lg transition-all ${
                  isDrawingMode
                    ? "bg-primary text-black border-primary"
                    : "bg-white/5 text-white hover:bg-primary hover:text-black hover:border-primary"
                }`}
              >
                Toggle Draw Mode
              </button>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10">
              <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider">Manual Options</h3>
              
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <label className="text-xs text-gray-400 block mb-1">Color (Text/Brush)</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={textColor}
                      onChange={(e) => {
                        setTextColor(e.target.value);
                        if (activeObject?.type === 'i-text') {
                          activeObject.set("fill", e.target.value);
                          canvasRef.current?.renderAll();
                        }
                        if (canvasRef.current?.isDrawingMode) {
                          canvasRef.current.freeDrawingBrush.color = e.target.value;
                        }
                      }}
                      className="w-8 h-8 rounded cursor-pointer bg-transparent border-0 p-0"
                    />
                    <span className="text-sm text-gray-300">{textColor}</span>
                  </div>
                </div>
                <div className="flex-1">
                  <label className="text-xs text-gray-400 block mb-1">Text Size</label>
                  <input type="range" min="12" max="72" value={textSize}
                    onChange={(e) => {
                      const size = parseInt(e.target.value, 10);
                      setTextSize(size);
                      if (activeObject?.type === 'i-text') {
                        activeObject.set("fontSize", size);
                        canvasRef.current?.renderAll();
                      }
                    }}
                    className="w-full accent-primary"
                  />
                </div>
              </div>

              {activeObject && (
                <div className="pt-2 space-y-3">
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Rotation ({Math.round(activeObject.angle || 0)}°)</label>
                    <input type="range" min="0" max="360" value={activeObject.angle || 0}
                      onChange={(e) => {
                        activeObject.set("angle", parseInt(e.target.value, 10));
                        canvasRef.current?.renderAll();
                        setActiveObject({ ...activeObject });
                      }}
                      className="w-full accent-primary"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Scale ({(activeObject.scaleX || 1).toFixed(2)}x)</label>
                    <input type="range" min="0.1" max="3" step="0.1" value={activeObject.scaleX || 1}
                      onChange={(e) => {
                        const scale = parseFloat(e.target.value);
                        activeObject.set({ scaleX: scale, scaleY: scale });
                        canvasRef.current?.renderAll();
                        setActiveObject({ ...activeObject });
                      }}
                      className="w-full accent-primary"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-white/10 space-y-3">
              <button onClick={deleteSelected} disabled={!activeObject}
                className="w-full flex items-center justify-center gap-2 bg-red-500/10 text-red-500 p-3 rounded-lg hover:bg-red-500 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-red-500/20"
              >
                <Trash2 size={20} /> Delete Selected
              </button>

              <button onClick={handleAddToCart}
                className="w-full flex items-center justify-center gap-2 bg-primary text-black font-bold p-4 rounded-lg hover:bg-yellow-400 transition-all shadow-[0_0_15px_rgba(255,215,0,0.3)]"
              >
                <ShoppingCart size={20} /> Add to Cart - ₹{product?.price}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Customizer;
