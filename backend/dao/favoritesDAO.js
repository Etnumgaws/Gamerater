"use strict";

const db = require("../db/database");

function addFavorite(userId, postId, callback) {
    db.run(
        `
        INSERT INTO favorites
        (
            user_id,
            post_id
        )
        VALUES (?, ?)
        `,
        [userId, postId],
        function (err) {
            callback(err, this ? this.changes : 0);
        }
    );
}

function removeFavorite(userId, postId, callback) {
    db.run(
        `
        DELETE FROM favorites
        WHERE user_id = ?
        AND post_id = ?
        `,
        [userId, postId],
        function (err) {
            callback(err, this ? this.changes : 0);
        }
    );
}

function isFavorite(userId, postId, callback) {
    db.get(
        `
        SELECT 1
        FROM favorites
        WHERE user_id = ?
        AND post_id = ?
        `,
        [userId, postId],
        callback
    );
}

function getUserFavorites(userId, callback) {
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
                ORDER BY reviews.created_at DESC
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
        FROM favorites
        JOIN posts ON favorites.post_id = posts.id
        JOIN users ON posts.user_id = users.id
        WHERE favorites.user_id = ?
        ORDER BY posts.created_at DESC
        `,
        [userId],
        callback
    );
}

module.exports = {
    addFavorite,
    removeFavorite,
    isFavorite,
    getUserFavorites
};