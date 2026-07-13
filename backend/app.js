const express = require("express");
const cors = require("cors");
const app = express();

require("./db/database");

const postsRouter = require("./routes/posts");
const usersRouter = require("./routes/users");
const screenshotsRouter = require("./routes/screenshots");

app.use(cors());
app.use(express.json());
app.use("/posts", postsRouter);
app.use("/users", usersRouter);
app.use("/screenshots", screenshotsRouter);

app.listen(3000, () => {
    console.log("Server avviato sulla porta 3000");
});