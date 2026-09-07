"use strict";

const express = require("express");
const router = express.Router();

const reviewsDAO = require("../dao/reviewsDAO");

function isValidId(value) {
    return /^\d+$/.test(value) && Number(value) > 0;
}

function requireAuthentication(req, res, next) {
    if (!req.isAuthenticated()) {
        return res.status(401).json({
            error: "Devi effettuare il login"
        });
    }

    next();
}


// POST /reviews
router.post("/", (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({
            error: "Devi effettuare il login"
        });
    }

    let {
        post_id,
        is_positive,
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
        is_positive !== 0 &&
        is_positive !== 1 &&
        is_positive !== "0" &&
        is_positive !== "1"
    ) {
        return res.status(400).json({
            error:
                "Valore della recensione non valido"
        });
    }

    is_positive = Number(is_positive);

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

    reviewsDAO.getPostById(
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

            reviewsDAO.createReview(
                post_id,
                req.user.id,
                is_positive,
                comment,
                (err, reviewId) => {
                    if (err) {
                        if (
                            err.message.includes(
                                "UNIQUE"
                            )
                        ) {
                            return res.status(400).json({
                                error:
                                    "Hai già recensito questo gioco"
                            });
                        }

                        return res.status(500).json({
                            error: err.message
                        });
                    }

                    res.json({
                        message:
                            "Recensione creata",
                        id: reviewId
                    });
                }
            );
        }
    );
});


// DELETE /reviews/:id
router.delete(
    "/:id",
    requireAuthentication,
    (req, res) => {
        const reviewId = req.params.id;

        if (!isValidId(reviewId)) {
            return res.status(400).json({
                error:
                    "ID della recensione non valido"
            });
        }

        reviewsDAO.getReviewById(
            reviewId,
            (err, review) => {
                if (err) {
                    return res.status(500).json({
                        error: err.message
                    });
                }

                if (!review) {
                    return res.status(404).json({
                        error:
                            "Recensione non trovata"
                    });
                }

                if (
                    req.user.role !== 1 &&
                    review.user_id !== req.user.id
                ) {
                    return res.status(403).json({
                        error:
                            "Non puoi eliminare questa recensione"
                    });
                }

                reviewsDAO.deleteReview(
                    reviewId,
                    (err, changes) => {
                        if (err) {
                            return res.status(500).json({
                                error: err.message
                            });
                        }

                        if (changes === 0) {
                            return res.status(404).json({
                                error:
                                    "Recensione non trovata"
                            });
                        }

                        res.json({
                            message:
                                "Recensione eliminata"
                        });
                    }
                );
            }
        );
    }
);


module.exports = router;