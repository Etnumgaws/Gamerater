const express = require("express");

const app = express();

app.use(express.json());

app.listen(3000, () => {
    console.log("Server avviato sulla porta 3000");
});