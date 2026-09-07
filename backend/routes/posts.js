"use strict";

const express = require("express");
const router = express.Router();

const multer = require("multer");
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.mimetype)) {
            return cb(
                new Error(
                    "Sono consentite solo immagini JPG, PNG o WebP."
                )
            );
        }

        cb(null, true);
    }
});

const postsDAO = require("../dao/postsDAO");

function isValidUrl(value) {
    try {
        const url = new URL(value);

        return (
            url.protocol === "http:" ||
            url.protocol === "https:"
        );
    } catch {
        return false;
    }
}

function isValidId(value) {
    return /^\d+$/.test(value) && Number(value) > 0;
}

function requireAuthentication(req, res, next) {
    if (!req.isAuthenticated()) {
        return res.status(401).json({
            error: "Devi effettuare il login."
        });
    }

    next();
}


// GET /posts
router.get("/", (req, res) => {
    const { q, tag } = req.query;

    let conditions = [];
    let params = [];

    if (q !== undefined) {
        if (
            typeof q !== "string" ||
            q.length > 100
        ) {
            return res.status(400).json({
                error: "Query di ricerca non valida."
            });
        }

        const keyword = `%${q.trim()}%`;

        conditions.push(`
            (
                posts.title LIKE ?
                OR posts.short_descr LIKE ?
                OR posts.full_descr LIKE ?
            )
        `);

        params.push(
            keyword,
            keyword,
            keyword
        );
    }

    if (tag !== undefined) {
        if (
            typeof tag !== "string" ||
            tag.trim().length === 0 ||
            tag.length > 30
        ) {
            return res.status(400).json({
                error: "Tag non valido."
            });
        }

        conditions.push(`
            EXISTS (
                SELECT *
                FROM post_tags
                JOIN tags
                    ON tags.id = post_tags.tag_id
                WHERE post_tags.post_id = posts.id
                AND tags.name = ?
            )
        `);

        params.push(tag.trim());
    }

    postsDAO.getPosts(
        conditions,
        params,
        (err, rows) => {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            rows.forEach(post => {
                post.tags =
                    JSON.parse(post.tags || "[]");

                post.reviews =
                    JSON.parse(post.reviews || "[]");

                post.screenshots =
                    JSON.parse(
                        post.screenshots || "[]"
                    );
            });

            res.json(rows);
        }
    );
});


// POST /posts
router.post("/", (req, res) => {
    upload.array("screenshots")(
        req,
        res,
        err => {
            if (err) {
                return res.status(400).json({
                    error: err.message
                });
            }

            if (!req.isAuthenticated()) {
                return res.status(401).json({
                    error: "Devi effettuare il login."
                });
            }

            let {
                title,
                short_descr,
                full_descr,
                steam_link,
                itch_link,
                tags
            } = req.body;

            if (
                typeof title !== "string" ||
                typeof short_descr !== "string" ||
                typeof full_descr !== "string"
            ) {
                return res.status(400).json({
                    error: "Dati del post non validi."
                });
            }

            title = title.trim();
            short_descr = short_descr.trim();
            full_descr = full_descr.trim();

            if (
                title.length === 0 ||
                short_descr.length === 0 ||
                full_descr.length === 0
            ) {
                return res.status(400).json({
                    error:
                        "Compila tutti i campi obbligatori."
                });
            }

            if (
                title.length < 3 ||
                title.length > 100
            ) {
                return res.status(400).json({
                    error:
                        "Il titolo deve contenere tra 3 e 100 caratteri."
                });
            }

            if (
                short_descr.length < 10 ||
                short_descr.length > 300
            ) {
                return res.status(400).json({
                    error:
                        "La descrizione breve deve contenere tra 10 e 300 caratteri."
                });
            }

            if (
                full_descr.length < 10 ||
                full_descr.length > 5000
            ) {
                return res.status(400).json({
                    error:
                        "La descrizione deve contenere tra 10 e 5000 caratteri."
                });
            }

            if (
                steam_link !== undefined &&
                steam_link !== ""
            ) {
                if (
                    typeof steam_link !== "string" ||
                    !isValidUrl(steam_link.trim())
                ) {
                    return res.status(400).json({
                        error: "Link Steam non valido."
                    });
                }

                steam_link = steam_link.trim();
            }

            if (
                itch_link !== undefined &&
                itch_link !== ""
            ) {
                if (
                    typeof itch_link !== "string" ||
                    !isValidUrl(itch_link.trim())
                ) {
                    return res.status(400).json({
                        error: "Link itch.io non valido."
                    });
                }

                itch_link = itch_link.trim();
            }

            if (
                typeof tags !== "string" ||
                tags.trim().length === 0
            ) {
                return res.status(400).json({
                    error: "Inserisci almeno un tag."
                });
            }

            const tagList = [
                ...new Set(
                    tags
                        .split(",")
                        .map(tag => tag.trim())
                        .filter(tag => tag.length > 0)
                )
            ];

            if (tagList.length === 0) {
                return res.status(400).json({
                    error:
                        "Inserisci almeno un tag valido."
                });
            }

            if (tagList.length > 10) {
                return res.status(400).json({
                    error:
                        "Puoi inserire al massimo 10 tag."
                });
            }

            for (const tag of tagList) {
                if (tag.length > 30) {
                    return res.status(400).json({
                        error:
                            "Ogni tag può contenere al massimo 30 caratteri."
                    });
                }
            }

            postsDAO.createPost(
                req.user.id,
                title,
                short_descr,
                full_descr,
                steam_link || null,
                itch_link || null,
                (err, postId) => {
                    if (err) {
                        return res.status(500).json({
                            error: err.message
                        });
                    }

                    if (
                        req.files &&
                        req.files.length > 0
                    ) {
                        req.files.forEach(file => {
                            postsDAO.addScreenshot(
                                postId,
                                file.buffer,
                                file.mimetype,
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

                    tagList.forEach(tag => {
                        postsDAO.addTag(
                            tag,
                            err => {
                                if (err) {
                                    console.error(
                                        "Errore inserimento tag:",
                                        err.message
                                    );
                                    return;
                                }

                                postsDAO.getTagId(
                                    tag,
                                    (err, row) => {
                                        if (err) {
                                            console.error(
                                                "Errore recupero tag:",
                                                err.message
                                            );
                                            return;
                                        }

                                        postsDAO.addPostTag(
                                            postId,
                                            row.id,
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

                    res.json({
                        message: "Post creato",
                        post_id: postId
                    });
                }
            );
        }
    );
});


// GET /posts/:id
router.get("/:id", (req, res) => {
    const postId = req.params.id;

    if (!isValidId(postId)) {
        return res.status(400).json({
            error: "ID del post non valido."
        });
    }

    postsDAO.getPostById(
        postId,
        (err, post) => {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            if (!post) {
                return res.status(404).json({
                    error: "Post not found"
                });
            }

            post.tags =
                JSON.parse(post.tags || "[]");

            post.reviews =
                JSON.parse(post.reviews || "[]");

            post.screenshots =
                JSON.parse(
                    post.screenshots || "[]"
                );

            res.json(post);
        }
    );
});


// DELETE /posts/:id
router.delete(
    "/:id",
    requireAuthentication,
    (req, res) => {
        const postId = req.params.id;

        if (!isValidId(postId)) {
            return res.status(400).json({
                error: "ID del post non valido."
            });
        }

        postsDAO.getPostById(
            postId,
            (err, post) => {
                if (err) {
                    return res.status(500).json({
                        error: err.message
                    });
                }

                if (!post) {
                    return res.status(404).json({
                        error: "Post non trovato"
                    });
                }

                if (
                    req.user.role !== 1 &&
                    post.user_id !== req.user.id
                ) {
                    return res.status(403).json({
                        error:
                            "Non puoi eliminare questo post."
                    });
                }

                postsDAO.deletePost(
                    postId,
                    (err, changes) => {
                        if (err) {
                            return res.status(500).json({
                                error: err.message
                            });
                        }

                        if (changes === 0) {
                            return res.status(404).json({
                                error:
                                    "Post non trovato"
                            });
                        }

                        res.json({
                            message:
                                "Post eliminato"
                        });
                    }
                );
            }
        );
    }
);


module.exports = router;