"use strict";

const db = require("../db/database");

function getUserByUsernameOrEmail(username, email, callback) {
    db.get(
        `
        SELECT *
        FROM users
        WHERE username = ? OR email = ?
        `,
        [username, email],
        callback
    );
}

function createUser(username, email, passwordHash, callback) {
    db.run(
        `
        INSERT INTO users
        (
            username,
            email,
            password_hash
        )
        VALUES (?, ?, ?)
        `,
        [username, email, passwordHash],
        function (err) {
            callback(err, this ? this.lastID : null);
        }
    );
}

function getUserById(userId, callback) {
    db.get(
        `
        SELECT id
        FROM users
        WHERE id = ?
        `,
        [userId],
        callback
    );
}

function getUserPosts(userId, callback) {
    db.all(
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
                ORDER BY created_at DESC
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
        ORDER BY created_at DESC
        `,
        [userId],
        callback
    );
}

function getUserProfile(userId, callback) {
    db.get(
        `
        SELECT
            id,
            username,
            role
        FROM users
        WHERE id = ?
        `,
        [userId],
        callback
    );
}

module.exports = {
    getUserByUsernameOrEmail,
    createUser,
    getUserById,
    getUserPosts,
    getUserProfile
};

