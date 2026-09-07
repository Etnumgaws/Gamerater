"use strict";

const express = require("express");
const bcrypt = require("bcrypt");
const router = express.Router();
const passport = require("passport");

const usersDAO = require("../dao/usersDAO");

function isValidId(value) {
    return /^\d+$/.test(value) && Number(value) > 0;
}

function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

// GET /users/me
router.get("/me", (req, res) => {
    if (req.isAuthenticated()) {
        return res.json({
            logged: true,
            user: req.user
        });
    }

    res.json({
        logged: false
    });
});

// POST /users/login
router.post("/login", (req, res, next) => {
    passport.authenticate("local", (err, user, info) => {
        if (err) {
            return next(err);
        }

        if (!user) {
            return res.status(401).json({
                error: info.message || "Credenziali non valide"
            });
        }

        req.logIn(user, err => {
            if (err) {
                return next(err);
            }

            res.json({
                message: "Login effettuato",
                user: req.user
            });
        });
    })(req, res, next);
});

// POST /users/logout
router.post("/logout", (req, res) => {
    req.logout(err => {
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

// POST /users/register
router.post("/register", async (req, res) => {
    let { username, email, password } = req.body;

    if (typeof username !== "string" || typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json({
            error: "Dati non validi"
        });
    }

    username = username.trim();
    email = email.trim();

    if (username.length === 0 || email.length === 0 || password.length === 0) {
        return res.status(400).json({
            error: "Tutti i campi sono obbligatori"
        });
    }

    if (username.length < 3 || username.length > 30) {
        return res.status(400).json({
            error: "Lo username deve contenere tra 3 e 30 caratteri"
        });
    }

    if (!isValidEmail(email)) {
        return res.status(400).json({
            error: "Email non valida"
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            error: "La password deve contenere almeno 8 caratteri"
        });
    }

    usersDAO.getUserByUsernameOrEmail(username, email, async (err, user) => {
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

        try {
            const passwordHash = await bcrypt.hash(password, 10);

            usersDAO.createUser(username, email, passwordHash, (err, userId) => {
                if (err) {
                    return res.status(500).json({
                        error: err.message
                    });
                }

                res.status(201).json({
                    message: "Registrazione completata",
                    user_id: userId
                });
            });
        } catch (err) {
            res.status(500).json({
                error: "Errore nella registrazione"
            });
        }
    });
});

//GET /users/:id
router.get("/:id", (req, res) => {
    const userId = req.params.id;

    if (!isValidId(userId)) {
        return res.status(400).json({
            error: "ID utente non valido"
        });
    }

    usersDAO.getUserProfile(userId, (err, user) => {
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

        res.json(user);
    });
});

// GET /users/:id/posts
router.get("/:id/posts", (req, res) => {
    const userId = req.params.id;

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

        usersDAO.getUserPosts(userId, (err, rows) => {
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