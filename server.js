const express = require('express');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Pastikan folder uploads ada
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Konfigurasi Multer untuk upload gambar
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const productId = req.body.productId;
    const ext = path.extname(file.originalname);
    const filename = `product-${productId}${ext}`;
    cb(null, filename);
  }
});

const upload = multer({ storage: storage });

// Baca data produk
function readProducts() {
  try {
    const data = fs.readFileSync('./data/products.json', 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

// Tulis data produk
function writeProducts(products) {
  fs.writeFileSync('./data/products.json', JSON.stringify(products, null, 2));
}

// Routes
app.get('/products', (req, res) => {
  const products = readProducts();
  res.json(products);
});

app.post('/admin/upload', upload.single('image'), (req, res) => {
  const { productId } = req.body;
  const products = readProducts();
  
  const productIndex = products.findIndex(p => p.id === productId);
  if (productIndex !== -1) {
    const updatedAt = Date.now();
    products[productIndex].image = `/uploads/product-${productId}${path.extname(req.file.originalname)}`;
    products[productIndex].updatedAt = updatedAt;
    
    writeProducts(products);
    res.json({ success: true, updatedAt });
  } else {
    res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
  }
});

app.post('/admin/edit', (req, res) => {
  const { id, name, price, description } = req.body;
  const products = readProducts();
  
  const productIndex = products.findIndex(p => p.id === id);
  if (productIndex !== -1) {
    products[productIndex].name = name;
    products[productIndex].price = price;
    products[productIndex].description = description;
    products[productIndex].updatedAt = Date.now();
    
    writeProducts(products);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
  }
});

app.delete('/admin/delete/:id', (req, res) => {
  const { id } = req.params;
  let products = readProducts();
  
  const productIndex = products.findIndex(p => p.id === id);
  if (productIndex !== -1) {
    // Hapus file gambar
    const product = products[productIndex];
    if (product.image) {
      const imagePath = path.join(__dirname, 'public', product.image.split('?')[0]);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }
    
    products = products.filter(p => p.id !== id);
    writeProducts(products);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});