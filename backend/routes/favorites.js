"use strict";

const express = require("express");
const router = express.Router();

const favoritesDAO = require("../dao/favoritesDAO");
const usersDAO = require("../dao/usersDAO");
const postsDAO = require("../dao/postsDAO");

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

// POST /favorites/:postId
router.post("/:postId", requireAuthentication, (req, res) => {
    const postId = req.params.postId;
    const userId = req.user.id;

    if (!isValidId(postId)) {
        return res.status(400).json({
            error: "ID post non valido"
        });
    }

    postsDAO.getPostById(postId, (err, post) => {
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

        favoritesDAO.isFavorite(userId, postId, (err, favorite) => {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            if (favorite) {
                return res.status(409).json({
                    error: "Post già presente nei preferiti"
                });
            }

            favoritesDAO.addFavorite(userId, postId, (err) => {
                if (err) {
                    return res.status(500).json({
                        error: err.message
                    });
                }

                res.status(201).json({
                    message: "Post aggiunto ai preferiti"
                });
            });
        });
    });
});

// DELETE /favorites/:postId
router.delete("/:postId", requireAuthentication, (req, res) => {
    const postId = req.params.postId;
    const userId = req.user.id;

    if (!isValidId(postId)) {
        return res.status(400).json({
            error: "ID post non valido"
        });
    }

    favoritesDAO.removeFavorite(userId, postId, (err, changes) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (changes === 0) {
            return res.status(404).json({
                error: "Post non presente nei preferiti"
            });
        }

        res.json({
            message: "Post rimosso dai preferiti"
        });
    });
});

// GET /post/:postId
router.get("/post/:postId", requireAuthentication, (req, res) => {
    const postId = req.params.postId;
    const userId = req.user.id;

    if (!isValidId(postId)) {
        return res.status(400).json({
            error: "ID post non valido"
        });
    }

    favoritesDAO.isFavorite(userId, postId, (err, favorite) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        res.json({
            favorite: !!favorite
        });
    });
});

// GET /favorites/:userId
router.get("/:userId", (req, res) => {
    const userId = req.params.userId;

    if (!isValidId(userId)) {
        return res.status(400).json({
            error: "ID utente non valido"
        });
    }

    usersDAO.getUserById(userId, (err, user) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (!user) {
            return res.status(404).json({
                error: "Utente non trovato"
            });
        }

        favoritesDAO.getUserFavorites(userId, (err, rows) => {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            rows.forEach(post => {
                post.tags = JSON.parse(post.tags || "[]");
                post.reviews = JSON.parse(post.reviews || "[]");
                post.screenshots = JSON.parse(post.screenshots || "[]");
            });

            res.json(rows);
        });
    });
});

module.exports = router;