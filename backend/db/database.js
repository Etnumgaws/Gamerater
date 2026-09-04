"use strict";

const sqlite = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.join(__dirname, "database.db");


const db = new sqlite.Database(dbPath, (err) => {
    if (err) {
        console.error("Errore apertura database:", err.message);
    } else {
        console.log("Database collegato");
    }
});

db.run("PRAGMA foreign_keys = ON");

module.exports = db;