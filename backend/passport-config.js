const LocalStrategy = require("passport-local").Strategy;
const bcrypt = require("bcrypt");
const db = require("./db/database");


module.exports = function(passport) {

    passport.use(
        new LocalStrategy(
            {
                usernameField: "email"
            },
            (email, password, done) => {

                db.get(
                    "SELECT * FROM users WHERE email = ?",
                    [email],
                    async (err, user) => {

                        if (err) {
                            return done(err);
                        }

                        if (!user) {
                            return done(null, false, {
                                message: "Email non trovata"
                            });
                        }


                        const match = await bcrypt.compare(
                            password,
                            user.password_hash
                        );


                        if (!match) {
                            return done(null, false, {
                                message: "Password errata"
                            });
                        }


                        return done(null, {
                            id: user.id,
                            username: user.username,
                            email: user.email,
                            role: user.role
                        });
                    }
                );

            }
        )
    );


    passport.serializeUser((user, done) => {
        done(null, user.id);
    });


    passport.deserializeUser((id, done) => {

        db.get(
            "SELECT id, username, email, role FROM users WHERE id = ?",
            [id],
            (err, user) => {

                done(err, user);

            }
        );

    });

};