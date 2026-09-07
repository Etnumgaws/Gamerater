"use strict";

const db = require("../db/database");

function getPosts(conditions, params, callback) {
    let where = "";

    if (conditions.length > 0) {
        where =
            "WHERE " +
            conditions.join(" AND ");
    }

    const query = `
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
                JOIN post_tags
                    ON tags.id = post_tags.tag_id
                WHERE post_tags.post_id = posts.id
            ) AS tags,
            (
                SELECT
                    CASE
                        WHEN COUNT(*) = 0 THEN 0
                        ELSE ROUND(
                            SUM(
                                CASE
                                    WHEN reviews.is_positive = 1
                                    THEN 1
                                    ELSE 0
                                END
                            ) * 100.0 / COUNT(*)
                        )
                    END
                FROM reviews
                WHERE reviews.post_id = posts.id
            ) AS positive_percentage,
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
                        'mime_type',
                        screenshots.mime_type
                    )
                )
                FROM screenshots
                WHERE screenshots.post_id = posts.id
            ) AS screenshots
        FROM posts
        JOIN users
            ON posts.user_id = users.id
        ${where}
        ORDER BY created_at DESC
    `;

    db.all(
        query,
        params,
        callback
    );
}


function createPost(
    userId,
    title,
    shortDescr,
    fullDescr,
    steamLink,
    itchLink,
    callback
) {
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
        VALUES (?, ?, ?, ?, ?, ?)
        `,
        [
            userId,
            title,
            shortDescr,
            fullDescr,
            steamLink,
            itchLink
        ],
        function (err) {
            callback(
                err,
                this ? this.lastID : null
            );
        }
    );
}


function addScreenshot(
    postId,
    image,
    mimeType,
    callback
) {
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
            image,
            mimeType
        ],
        callback
    );
}


function addTag(tag, callback) {
    db.run(
        `
        INSERT OR IGNORE INTO tags(name)
        VALUES(?)
        `,
        [tag],
        callback
    );
}


function getTagId(tag, callback) {
    db.get(
        `
        SELECT id
        FROM tags
        WHERE name = ?
        `,
        [tag],
        callback
    );
}


function addPostTag(
    postId,
    tagId,
    callback
) {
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
            tagId
        ],
        callback
    );
}


function getPostById(
    postId,
    callback
) {
    const query = `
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
                JOIN post_tags
                    ON tags.id = post_tags.tag_id
                WHERE post_tags.post_id = posts.id
            ) AS tags,
            (
                SELECT
                    CASE
                        WHEN COUNT(*) = 0 THEN 0
                        ELSE ROUND(
                            SUM(
                                CASE
                                    WHEN reviews.is_positive = 1
                                    THEN 1
                                    ELSE 0
                                END
                            ) * 100.0 / COUNT(*)
                        )
                    END
                FROM reviews
                WHERE reviews.post_id = posts.id
            ) AS positive_percentage,
            (
                SELECT json_group_array(
                    json_object(
                        'id', reviews.id,
                        'username', users.username,
                        'is_positive',
                            reviews.is_positive,
                        'comment', reviews.comment
                    )
                )
                FROM reviews
                JOIN users
                    ON reviews.user_id = users.id
                WHERE reviews.post_id = posts.id
            ) AS reviews,
            (
                SELECT json_group_array(
                    json_object(
                        'id', screenshots.id,
                        'mime_type',
                            screenshots.mime_type
                    )
                )
                FROM screenshots
                WHERE screenshots.post_id = posts.id
            ) AS screenshots
        FROM posts
        JOIN users
            ON posts.user_id = users.id
        WHERE posts.id = ?
        ORDER BY created_at DESC
    `;

    db.get(
        query,
        [postId],
        callback
    );
}


function deletePost(
    postId,
    callback
) {
    db.run(
        `
        DELETE FROM posts
        WHERE id = ?
        `,
        [postId],
        function (err) {
            callback(
                err,
                this ? this.changes : 0
            );
        }
    );
}


module.exports = {
    getPosts,
    createPost,
    addScreenshot,
    addTag,
    getTagId,
    addPostTag,
    getPostById,
    deletePost
};