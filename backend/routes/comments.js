"use strict";

const express = require("express");
const router = express.Router();

const commentsDAO = require("../dao/commentsDAO");

function isValidId(value) {
    return /^\d+$/.test(value) && Number(value) > 0;
}


// GET /comments/:postId
router.get("/:postId", (req, res) => {
    const postId = req.params.postId;

    if (!isValidId(postId)) {
        return res.status(400).json({
            error: "ID del post non valido"
        });
    }

    commentsDAO.getPostById(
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

            commentsDAO.getCommentsByPostId(
                postId,
                (err, comments) => {
                    if (err) {
                        return res.status(500).json({
                            error: err.message
                        });
                    }

                    res.json(comments);
                }
            );
        }
    );
});


// POST /comments
router.post("/", (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({
            error: "Devi effettuare il login"
        });
    }

    let {
        post_id,
        parent_id,
        comment
    } = req.body;

    if (
        typeof post_id !== "string" &&
        typeof post_id !== "number"
    ) {
        return res.status(400).json({
            error: "ID del post non valido"
        });
    }

    post_id = String(post_id);

    if (!isValidId(post_id)) {
        return res.status(400).json({
            error: "ID del post non valido"
        });
    }

    if (
        parent_id !== null &&
        parent_id !== undefined &&
        typeof parent_id !== "string" &&
        typeof parent_id !== "number"
    ) {
        return res.status(400).json({
            error:
                "ID del commento padre non valido"
        });
    }

    if (
        parent_id !== null &&
        parent_id !== undefined
    ) {
        parent_id = String(parent_id);

        if (!isValidId(parent_id)) {
            return res.status(400).json({
                error:
                    "ID del commento padre non valido"
            });
        }
    } else {
        parent_id = null;
    }

    if (typeof comment !== "string") {
        return res.status(400).json({
            error: "Commento non valido"
        });
    }

    comment = comment.trim();

    if (comment.length === 0) {
        return res.status(400).json({
            error:
                "Il commento non può essere vuoto"
        });
    }

    if (comment.length > 1000) {
        return res.status(400).json({
            error:
                "Il commento può contenere al massimo 1000 caratteri"
        });
    }

    commentsDAO.getPostById(
        post_id,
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

            function create() {
                commentsDAO.createComment(
                    post_id,
                    req.user.id,
                    parent_id,
                    comment,
                    (err, commentId) => {
                        if (err) {
                            return res.status(500).json({
                                error: err.message
                            });
                        }

                        res.status(201).json({
                            message:
                                "Commento creato",
                            id: commentId
                        });
                    }
                );
            }

            if (parent_id === null) {
                return create();
            }

            commentsDAO.getCommentById(
                parent_id,
                (err, parentComment) => {
                    if (err) {
                        return res.status(500).json({
                            error: err.message
                        });
                    }

                    if (!parentComment) {
                        return res.status(404).json({
                            error:
                                "Commento padre non trovato"
                        });
                    }

                    if (
                        String(
                            parentComment.post_id
                        ) !== post_id
                    ) {
                        return res.status(400).json({
                            error:
                                "Il commento padre appartiene a un altro post"
                        });
                    }

                    create();
                }
            );
        }
    );
});


// DELETE /comments/:id
router.delete("/:id", (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({
            error: "Devi effettuare il login"
        });
    }

    const commentId = req.params.id;

    if (!isValidId(commentId)) {
        return res.status(400).json({
            error:
                "ID del commento non valido"
        });
    }

    commentsDAO.getCommentById(
        commentId,
        (err, comment) => {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            if (!comment) {
                return res.status(404).json({
                    error:
                        "Commento non trovato"
                });
            }

            if (
                req.user.role !== 1 &&
                comment.user_id !== req.user.id
            ) {
                return res.status(403).json({
                    error:
                        "Non puoi eliminare questo commento"
                });
            }

            commentsDAO.deleteComment(
                commentId,
                (err, changes) => {
                    if (err) {
                        return res.status(500).json({
                            error: err.message
                        });
                    }

                    if (changes === 0) {
                        return res.status(404).json({
                            error:
                                "Commento non trovato"
                        });
                    }

                    res.json({
                        message:
                            "Commento eliminato"
                    });
                }
            );
        }
    );
});


module.exports = router;