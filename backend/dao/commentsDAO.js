"use strict";

const db = require("../db/database");

function getPostById(
    postId,
    callback
) {
    db.get(
        `
        SELECT id
        FROM posts
        WHERE id = ?
        `,
        [postId],
        callback
    );
}


function getCommentsByPostId(
    postId,
    callback
) {
    db.all(
        `
        SELECT
            comments.id,
            comments.comment,
            comments.parent_id,
            comments.created_at,
            users.username,
            users.id AS user_id
        FROM comments
        JOIN users
            ON comments.user_id = users.id
        WHERE comments.post_id = ?
        ORDER BY comments.created_at ASC
        `,
        [postId],
        callback
    );
}


function createComment(
    postId,
    userId,
    parentId,
    comment,
    callback
) {
    db.run(
        `
        INSERT INTO comments
        (
            post_id,
            user_id,
            parent_id,
            comment
        )
        VALUES (?, ?, ?, ?)
        `,
        [
            postId,
            userId,
            parentId,
            comment
        ],
        function (err) {
            callback(
                err,
                this ? this.lastID : null
            );
        }
    );
}


function getCommentById(
    commentId,
    callback
) {
    db.get(
        `
        SELECT
            id,
            post_id,
            user_id
        FROM comments
        WHERE id = ?
        `,
        [commentId],
        callback
    );
}


function deleteComment(
    commentId,
    callback
) {
    db.run(
        `
        DELETE FROM comments
        WHERE id = ?
        `,
        [commentId],
        function (err) {
            callback(
                err,
                this ? this.changes : 0
            );
        }
    );
}


module.exports = {
    getPostById,
    getCommentsByPostId,
    createComment,
    getCommentById,
    deleteComment
};