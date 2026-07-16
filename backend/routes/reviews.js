const express = require("express");
const router = express.Router();

const db = require("../db/database");

// POST /reviews
router.post("/", (req,res)=>{

    if(!req.isAuthenticated()) {

        return res.status(401).json({
            error:"Devi effettuare il login"
        });

    }

    const {
        post_id,
        is_positive,
        comment
    } = req.body;

    if(!post_id || !comment) {

        return res.status(400).json({
            error:"Dati mancanti"
        });

    }

    db.run(
        `
        INSERT INTO reviews
        (
            post_id,
            user_id,
            is_positive,
            comment
        )
        VALUES (?, ?, ?, ?)
        `,
        [
            post_id,
            req.user.id,
            is_positive,
            comment
        ],
        function(err){

            if(err){

                if(err.message.includes("UNIQUE")){

                    return res.status(400).json({
                        error:"Hai già recensito questo gioco"
                    });

                }
                return res.status(500).json({
                    error:err.message
                });
            }

            res.json({
                message:"Recensione creata",
                id:this.lastID
            });
        }
    );
});


module.exports = router;