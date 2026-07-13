const sqlite = require("sqlite3").verbose();

const db = new sqlite.Database("./db/database.db", (err) => {
    if (err) {
        console.error("Errore apertura database:", err.message);
    } else {
        console.log("Database collegato");
    }
});

db.run("PRAGMA foreign_keys = ON");

module.exports = db;