const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'database.json');

// Aumenta o limite para aceitar imagens em Base64 vindas do celular/iPad
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Inicializa o banco de dados em arquivo JSON se não existir
function readDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      products: [
        { id: 1, name: "iPad 4 Retina 32GB", price: 499.00, icon: "📱", image: null, desc: "Classic iOS 6 edition, pristine condition." },
        { id: 2, name: "Blue Soda Pack (12x)", price: 12.50, icon: "🥤", image: null, desc: "Refreshing Sellwell signature blue soda." },
        { id: 3, name: "Retro Handheld DS", price: 129.99, icon: "🎮", image: null, desc: "Dual screen classic portable console." },
        { id: 4, name: "Sellwell Plush Mascot", price: 24.00, icon: "🧸", image: null, desc: "Official blue & white store collector toy." }
      ]
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
    return initialData;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// Rota para listar todos os produtos salvos no servidor
app.get('/api/products', (req, res) => {
  const db = readDB();
  res.json(db.products);
});

// Rota para cadastrar novo produto (com ou sem foto)
app.post('/api/products', (req, res) => {
  const { name, price, icon, image, desc } = req.body;
  if (!name || isNaN(price) || price <= 0) {
    return res.status(400).json({ error: 'Dados inválidos' });
  }

  const db = readDB();
  const newProduct = {
    id: Date.now(),
    name: String(name).trim(),
    price: parseFloat(price),
    icon: icon || "📦",
    image: image || null,
    desc: desc ? String(desc).trim() : ""
  };

  db.products.unshift(newProduct);
  writeDB(db);
  res.status(201).json(newProduct);
});

app.listen(PORT, () => {
  console.log('Servidor Sellwell rodando na porta ' + PORT);
});
