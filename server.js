const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const prices = {
  Coke: 50,
  Fanta: 60,
  Sprite: 55
};

const stock = {
  NAIROBI: {
    Coke: 120,
    Fanta: 100,
    Sprite: 90
  },
  KISUMU: {
    Coke: 10,
    Fanta: 8,
    Sprite: 7
  },
  NAKURU: {
    Coke: 12,
    Fanta: 9,
    Sprite: 6
  },
  MOMBASA: {
    Coke: 11,
    Fanta: 10,
    Sprite: 8
  }
};

const orders = [];

app.get("/api/stock", (req, res) => {
  res.json(stock);
});

app.get("/api/orders", (req, res) => {
  res.json(orders);
});

app.post("/api/order", (req, res) => {
  const { customerName, branch, drink, quantity } = req.body;

  if (!customerName || !branch || !drink || !quantity) {
    return res.status(400).json({
      success: false,
      message: "All fields are required."
    });
  }

  if (!["KISUMU", "NAKURU", "MOMBASA"].includes(branch)) {
    return res.status(400).json({
      success: false,
      message: "Invalid branch selected."
    });
  }

  if (!prices[drink]) {
    return res.status(400).json({
      success: false,
      message: "Invalid drink selected."
    });
  }

  const qty = Number(quantity);

  if (isNaN(qty) || qty <= 0) {
    return res.status(400).json({
      success: false,
      message: "Quantity must be greater than 0."
    });
  }

  const hqAvailable = stock.NAIROBI[drink];

  if (qty > hqAvailable) {
    return res.status(400).json({
      success: false,
      message: `Not enough stock in Nairobi HQ. Available ${drink}: ${hqAvailable}`
    });
  }

  // Transfer stock from Nairobi HQ to the selected branch
  stock.NAIROBI[drink] -= qty;
  stock[branch][drink] += qty;

  const unitPrice = prices[drink];
  const totalPrice = unitPrice * qty;

  const receipt = {
    id: orders.length + 1,
    customerName,
    branch,
    headquarter: "NAIROBI",
    drink,
    quantity: qty,
    unitPrice,
    totalPrice,
    nairobiRemaining: stock.NAIROBI[drink],
    branchNewStock: stock[branch][drink],
    message: `Stock transfer successful. ${qty} ${drink} moved from Nairobi HQ to ${branch}.`,
    createdAt: new Date().toLocaleString()
  };

  orders.unshift(receipt);

  res.json({
    success: true,
    receipt
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});