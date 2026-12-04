"use strict";

const express = require("express");
const cors = require("cors");

const session = require("express-session");
const passport = require("passport");
require("./passport-config")(passport);

const app = express();

require("./db/database");

const postsRouter = require("./routes/posts");
const usersRouter = require("./routes/users");
const screenshotsRouter = require("./routes/screenshots");
const reviewsRouter = require("./routes/reviews");
const favoritesRouter = require("./routes/favorites");
const commentsRouter = require("./routes/comments");

app.use(cors({
    origin: "http://localhost:5500",
    credentials: true
}));
app.use(express.json());
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        sameSite: "lax"
    }
}));
app.use(passport.initialize());
app.use(passport.session());

//route
app.use("/posts", postsRouter);
app.use("/users", usersRouter);
app.use("/screenshots", screenshotsRouter);
app.use("/reviews", reviewsRouter);
app.use("/favorites", favoritesRouter);
app.use("/comments", commentsRouter);

app.listen(3000, () => {
    console.log("Server avviato sulla porta 3000");
});