const express = require("express");
const bcrypt = require("bcrypt");
const router = express.Router();
const passport = require("passport");

const db = require("../db/database");

//GET /users/me
router.get("/me", (req, res) => {
    if (req.isAuthenticated()) {
        res.json({
            logged: true,
            user: req.user
        });
    } else {
        res.json({
            logged: false
        });
    }
})

//POST /users/login
router.post("/login", passport.authenticate("local"), (req, res) => {

    console.log("USER:", req.user);
    console.log("SESSION:", req.session);

    res.json({
        message: "Login effettuato",
        user: req.user
    });
});

//POST /users/logout
router.post("/logout", (req, res) => {

    req.logout((err) => {

        if (err) {
            return res.status(500).json({
                error: "Errore logout"
            });
        }


        res.json({
            message: "Logout effettuato"
        });

    });

});

//POST /users/register
router.post("/register", async (req, res) => {

    const {username, email, password} = req.body;

    //controllo dati
    if (!username || !email || !password) {
        return res.status(400).json({
            error: "Tutti i campi sono obbligatori"
        });
    }

    //controllo se dati gia esistono
    db.get(
        "SELECT * FROM users WHERE username = ? OR email = ?",
        [username, email],
        async (err, user) => {

            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            if (user) {
                return res.status(409).json({
                    error: "Username o email gia esistenti"
                });
            }

            const passwordHash = await bcrypt.hash(password, 10);

            //inserimento nuovo utente
            db.run(
                `INSERT INTO users
                (username, email, password_hash)
                VALUES (?, ?, ?)`,
                [username, email, passwordHash],
                function(err) {
                    if (err) {
                        return res.status(500).json({
                            error: err.message
                        });
                    }

                    res.status(201).json({
                        message: "Registrazione completata",
                        user_id: this.lastID
                    });
                }
            )
        }
    )
});

//GET /users/:id/posts
router.get("/:id/posts", (req, res) => {
  const userId = req.params.id;

  const query = 
        `
            SELECT
                posts.id,
                posts.title,
                posts.short_descr,
                posts.steam_link,
                posts.itch_link,
                users.username,
                users.id AS user_id,
                (
                    SELECT json_group_array(tags.name)
                    FROM tags
                    JOIN post_tags ON tags.id = post_tags.tag_id
                    WHERE post_tags.post_id = posts.id
                ) AS tags,
                (
                    SELECT json_group_array(
                        json_object(
                            'username', users.username,
                            'is_positive', reviews.is_positive,
                            'comment', reviews.comment
                        )
                    )
                    FROM reviews
                    JOIN users ON reviews.user_id = users.id
                    WHERE reviews.post_id = posts.id
                    ORDER BY created_at desc
                ) AS reviews,
                (
                    SELECT json_group_array(
                        json_object(
                            'id', screenshots.id,
                            'mime_type', screenshots.mime_type
                        )
                    )
                    FROM screenshots
                    WHERE screenshots.post_id = posts.id
                ) AS screenshots

            FROM posts
            JOIN users ON posts.user_id = users.id
            WHERE posts.user_id = ?
            ORDER BY created_at desc
        `;

        db.all(query, [userId], 
            (err, rows) => {
                if (err) {
                    res.status(500).json({
                        error: err.message
                    });
                    return;
                }
                
                rows.forEach(post => {
                    post.tags = JSON.parse(post.tags);
                    post.reviews = JSON.parse(post.reviews);
                    post.screenshots = JSON.parse(post.screenshots);
                });

                res.json(rows);
        });
});

module.exports = router;
