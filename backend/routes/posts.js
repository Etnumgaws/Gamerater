const express = require("express");
const router = express.Router();

const db = require("../db/database");

// GET /posts
router.get("/", (req, res) => {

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
                            'username', users.username,
                            'is_positive', reviews.is_positive,
                            'comment', reviews.comment
                        )
                    )
                    FROM reviews
                    JOIN users ON reviews.user_id = users.id
                    WHERE reviews.post_id = posts.id
                    ORDER BY created_at desc
                    LIMIT 2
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
            ORDER BY created_at desc
        `;

    db.all(
        query,
        [],
        (err, rows) => {
            if (err) {
                res.status(500).json({
                    error: err.message
                });
                return;
            }

            rows.forEach(post => {
                post.tags = JSON.parse(post.tags);
                post.reviews = JSON.parse(post.reviews);
                post.screenshots = JSON.parse(post.screenshots);
            });

            res.json(rows);
        }
    );
});

//GET /posts/:id
router.get("/:id", (req, res) => {
    const postId = req.params.id;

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
            if(err) {
                res.status(500).json({
                    error: err.message
                });
                return;
            }

            if(!post) {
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

module.exports = router;