const fs = require("fs");
const db = require("./database"); // cambia con il tuo import del db

const image = fs.readFileSync("./db/image.png");

const stmt = db.prepare(`
    INSERT INTO screenshots (post_id, image, mime_type)
    VALUES (?, ?, ?)
`);

stmt.run(
    3,              // id del post a cui collegarlo
    image,          // BLOB
    "image/png"     // tipo MIME
);

console.log("Screenshot inserito!");