const express = require("express");
const router = express.Router();

const multer = require("multer");
const upload = multer({
    storage: multer.memoryStorage()
});

const admin = require("../middleware/admin");

const db = require("../db/database");

// GET /posts
router.get("/", (req, res) => {

    const { q, tag } = req.query;

    let conditions = [];
    let params = [];

    //crea una where dinamica in base alla query di ricerca
    if(q) {

        conditions.push(`
            (
                posts.title LIKE ?
                OR posts.short_descr LIKE ?
                OR posts.full_descr LIKE ?
            )
        `);


        const keyword = `%${q}%`;

        params.push(
            keyword,
            keyword,
            keyword
        );

    }

    if(tag) {

        conditions.push(`
            EXISTS (

                SELECT *
                FROM post_tags
                JOIN tags
                    ON tags.id = post_tags.tag_id

                WHERE 
                    post_tags.post_id = posts.id
                    AND tags.name = ?

            )
        `);


        params.push(tag);

    }

    let where = "";

    if (conditions.length > 0) {
        where = "WHERE " + conditions.join(" AND ");
    }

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
                        'username', username,
                        'is_positive', is_positive,
                        'comment', comment
                    )
                )
                FROM (
                    SELECT 
                        users.username,
                        reviews.is_positive,
                        reviews.comment
                    FROM reviews
                    JOIN users 
                        ON reviews.user_id = users.id
                    WHERE reviews.post_id = posts.id
                    ORDER BY reviews.created_at DESC
                    LIMIT 2
                )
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
            ${where}
            ORDER BY created_at DESC
        `;

    db.all(
        query,
        params,
        (err, rows) => {
            if (err) {
                res.status(500).json({
                    error: err.message
                });
                return;
            }

            rows.forEach(post => {
                post.tags = JSON.parse(post.tags || "[]");
                post.reviews = JSON.parse(post.reviews || "[]");
                post.screenshots = JSON.parse(post.screenshots || "[]");
            });

            res.json(rows);
        }
    );
});

//POST /posts
router.post("/", upload.array("screenshots"),
    //controllo autenticazione
    (req, res) => {
        if (!req.isAuthenticated()) {
            return res.status(401).json({
                error: "Devi effettuare il login."
            });
        }

        //recupero dati
        const { title, short_descr, full_descr, steam_link, itch_link, tags } = req.body;

        if (!title || !short_descr || !full_descr) {
            return res.status(400).json({
                error: "Compila tutti i campi obbligatori."
            });
        }

        if (!tags) {
            return res.status(400).json({
                error: "Inserisci almeno un tag."
            });
        }

        db.run(
            `
            INSERT INTO posts
            (
                user_id,
                title,
                short_descr,
                full_descr,
                steam_link,
                itch_link
            )
            VALUES
            (?, ?, ?, ?, ?, ?)
            `,
            [
                req.user.id,
                title,
                short_descr,
                full_descr,
                steam_link || null,
                itch_link || null
            ],
            function (err) {
                if (err) {
                    return res.status(500).json({
                        error: err.message
                    });
                }

                const postId = this.lastID;

                //inserimento screenshot
                if (req.files && req.files.length > 0) {


                    req.files.forEach(file => {


                        db.run(
                            `
                            INSERT INTO screenshots
                            (
                                post_id,
                                image,
                                mime_type
                            )
                            VALUES (?, ?, ?)
                            `,
                            [
                                postId,
                                file.buffer,
                                file.mimetype
                            ],
                            err => {

                                if (err) {
                                    console.error(
                                        "Errore screenshot:",
                                        err.message
                                    );
                                }

                            }
                        );


                    });


                }

                //inserimento tags
                if (tags) {

                    const tagList = tags
                        .split(",")
                        .map(tag => tag.trim())
                        .filter(tag => tag.length > 0);

                    tagList.forEach(tag => {

                        db.run(
                            `
                            INSERT OR IGNORE INTO tags(name)
                            VALUES(?)
                            `,
                            [tag],
                            err => {
                                if (err) {
                                    console.error(
                                        "Errore inserimento tag:",
                                        err.message
                                    );
                                    return;
                                }

                                db.get(
                                    `
                                    SELECT id
                                    FROM tags
                                    WHERE name = ?
                                    `,
                                    [tag],
                                    (err, row) => {


                                        if (err) {

                                            console.error(
                                                "Errore recupero tag:",
                                                err.message
                                            );

                                            return;

                                        }

                                        db.run(
                                            `
                                            INSERT INTO post_tags
                                            (
                                                post_id,
                                                tag_id
                                            )
                                            VALUES (?, ?)
                                            `,
                                            [
                                                postId,
                                                row.id
                                            ],
                                            err => {
                                                if (err) {
                                                    console.error(
                                                        "Errore collegamento tag:",
                                                        err.message
                                                    );
                                                }
                                            }
                                        );
                                    }
                                );
                            }
                        );
                    });
                }

                res.json({

                    message: "Post creato",

                    post_id: postId

                });
            });
    }
);

//GET /posts/:id
router.get("/:id", (req, res) => {
    const postId = req.params.id;

    //select con subquery per ottenere review, tag e screenshot
    query =
        `
        SELECT
        posts.id,
        posts.title,
        posts.steam_link,
        posts.itch_link,
        posts.full_descr,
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
                    'id', reviews.id,
                    'username', users.username,
                    'is_positive', reviews.is_positive,
                    'comment', reviews.comment
                )
            )
            FROM reviews
            JOIN users ON reviews.user_id = users.id
            WHERE reviews.post_id = posts.id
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
        WHERE posts.id = ?
        ORDER BY created_at desc
    `;

    db.get(query, [postId],
        (err, post) => {
            if (err) {
                res.status(500).json({
                    error: err.message
                });
                return;
            }

            if (!post) {
                res.status(404).json({
                    error: "Post not found"
                });
                return;
            }

            post.tags = JSON.parse(post.tags);
            post.reviews = JSON.parse(post.reviews);
            post.screenshots = JSON.parse(post.screenshots);


            res.json(post);
        });
});

//DELETE /posts/:id
router.delete("/:id", admin, (req,res)=>{

    const postId = req.params.id;

    db.run(
        `
        DELETE FROM posts
        WHERE id = ?
        `,
        [postId],
        function(err){

            if(err){

                return res.status(500).json({
                    error: err.message
                });

            }

            if(this.changes === 0){

                return res.status(404).json({
                    error:"Post non trovato"
                });

            }

            res.json({
                message:"Post eliminato"
            });
        }
    );
});

module.exports = router;