const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// File paths
const dataFile = path.join(__dirname, "items.json");
const indexFile = path.join(__dirname, "index.html");

// Create items.json if it does not exist
if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, "[]", "utf8");
}

// Read items
function readItems() {
  try {
    const data = fs.readFileSync(dataFile, "utf8");
    const items = JSON.parse(data || "[]");
    return Array.isArray(items) ? items : [];
  } catch (error) {
    return [];
  }
}

// Save items
function saveItems(items) {
  fs.writeFileSync(dataFile, JSON.stringify(items, null, 2), "utf8");
}

// Home page
app.get("/", (req, res) => {
  res.sendFile(indexFile);
});

// Test route
app.get("/api/test", (req, res) => {
  res.json({
    message: "Campus Lost and Found API is working!"
  });
});

// Get all items
app.get("/api/items", (req, res) => {
  res.json(readItems());
});

// Search items
app.get("/api/items/search", (req, res) => {
  const search = String(req.query.q || "").toLowerCase();

  const results = readItems().filter(item =>
    JSON.stringify(item).toLowerCase().includes(search)
  );

  res.json(results);
});

// Add new item
app.post("/api/items", (req, res) => {
  const items = readItems();

  const newItem = {
    id: Date.now().toString(),
    ...req.body,
    createdAt: new Date().toISOString()
  };

  items.push(newItem);
  saveItems(items);

  res.status(201).json({
    message: "Item added successfully",
    item: newItem
  });
});

// Update item
app.put("/api/items/:id", (req, res) => {
  const items = readItems();
  const index = items.findIndex(
    item => String(item.id) === req.params.id
  );

  if (index === -1) {
    return res.status(404).json({ message: "Item not found" });
  }

  items[index] = {
    ...items[index],
    ...req.body,
    id: items[index].id
  };

  saveItems(items);
  res.json(items[index]);
});

// Delete item
app.delete("/api/items/:id", (req, res) => {
  const items = readItems();
  const updatedItems = items.filter(
    item => String(item.id) !== req.params.id
  );

  if (updatedItems.length === items.length) {
    return res.status(404).json({ message: "Item not found" });
  }

  saveItems(updatedItems);
  res.json({ message: "Item deleted successfully" });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Campus Lost and Found is running on port ${PORT}`);
});
