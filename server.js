const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Data file location
const dataFolder = path.join(__dirname, "data");
const dataFile = path.join(dataFolder, "items.json");

// Create data folder if it does not exist
if (!fs.existsSync(dataFolder)) {
    fs.mkdirSync(dataFolder, { recursive: true });
}

// Create items.json if it does not exist
if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, "[]");
}

// Read items from JSON
function readItems() {
    try {
        const data = fs.readFileSync(dataFile, "utf8");
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

// Save items to JSON
function saveItems(items) {
    fs.writeFileSync(
        dataFile,
        JSON.stringify(items, null, 2)
    );
}

// Home route
app.get("/", (req, res) => {
    res.send("Campus Lost & Found Backend is Running!");
});

// Test route
app.get("/api/test", (req, res) => {
    res.json({
        message: "Backend connection successful!"
    });
});

// Get all items
app.get("/api/items", (req, res) => {
    const items = readItems();
    res.json(items);
});

// Add new item
app.post("/api/items", (req, res) => {

    const {
        itemName,
        type,
        location,
        description
    } = req.body;

    if (!itemName || !type || !location || !description) {
        return res.status(400).json({
            message: "Please fill all fields"
        });
    }

    const items = readItems();

    const newItem = {
        id: Date.now(),
        itemName: itemName,
        type: type,
        location: location,
        description: description,
        date: new Date().toLocaleDateString()
    };

    items.push(newItem);

    saveItems(items);

    res.status(201).json({
        message: "Report added successfully",
        item: newItem
    });
});

// Update item
app.put("/api/items/:id", (req, res) => {

    const id = Number(req.params.id);

    const {
        itemName,
        type,
        location,
        description
    } = req.body;

    const items = readItems();

    const index = items.findIndex(
        item => item.id === id
    );

    if (index === -1) {
        return res.status(404).json({
            message: "Report not found"
        });
    }

    items[index] = {
        ...items[index],
        itemName,
        type,
        location,
        description
    };

    saveItems(items);

    res.json({
        message: "Report updated successfully",
        item: items[index]
    });
});

// Delete item
app.delete("/api/items/:id", (req, res) => {

    const id = Number(req.params.id);

    const items = readItems();

    const updatedItems = items.filter(
        item => item.id !== id
    );

    if (items.length === updatedItems.length) {
        return res.status(404).json({
            message: "Report not found"
        });
    }

    saveItems(updatedItems);

    res.json({
        message: "Report deleted successfully"
    });
});

// Search items
app.get("/api/items/search", (req, res) => {

    const search = String(
        req.query.q || ""
    ).toLowerCase();

    const items = readItems();

    const results = items.filter(item =>
        item.itemName.toLowerCase().includes(search) ||
        item.type.toLowerCase().includes(search) ||
        item.location.toLowerCase().includes(search) ||
        item.description.toLowerCase().includes(search)
    );

    res.json(results);
});

// 404 route
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(
        `Backend running at http://localhost:${PORT}`
    );
});