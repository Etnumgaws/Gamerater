const express = require("express");
const router = express.Router();
const db = require("../db/database");

// GET /screenshots/:id
router.get("/:id", (req, res) => {
    const screenshotId = req.params.id;

    const query = `
        SELECT image, mime_type
        FROM screenshots
        WHERE id = ?
    `;

    db.get(query, [screenshotId], (err, screenshot) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (!screenshot) {
            return res.status(404).json({
                error: "Screenshot non trovato"
            });
        }

        res.set("Content-Type", screenshot.mime_type);
        res.send(screenshot.image);
    });
});

module.exports = router;