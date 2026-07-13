INSERT INTO users (username, email, password_hash, role)
VALUES
('admin', 'admin@gmail.com', 'admin_hash', 1),
('CD PROJEKT RED', 'cdprojektred@gmail.com', 'cpr_hash', 0),
('Munte', '20059629@studenti.uniupo.it', 'munte_hash', 0);

INSERT INTO posts (user_id, title, short_descr, full_descr, steam_link, itch_link)
VALUES
(3, 'Aria The Blazewitch', 'Short game about fighting bosses with magic powers', 'Aria with her special powers go to the forest in search for adventure. Along the way she meets creatures who tests her courage as a fighter.  Will her powers pull her through the treacherous road of the forest or will she be feared apart by the bosses lurking there?', NULL, 'https://civmaster64.itch.io/aria-the-blazemage'),
(2, 'The Witcher 3', 'Continue the adventures of Geralt Of Rivia in this new experience', 'You are Geralt of Rivia, mercenary monster slayer. Before you stands a war-torn, monster-infested continent you can explore at will. Your current contract? Tracking down Ciri — the Child of Prophecy, a living weapon that can alter the shape of the world.', 'https://store.steampowered.com/app/292030/The_Witcher_3_Wild_Hunt/', NULL),
(2, 'Cyberpunk 2077', 'Live the story of mercenary V in the legendary Night City', 'Cyberpunk 2077 is an open-world, action-adventure RPG set in the dark future of Night City — a dangerous megalopolis obsessed with power, glamor, and ceaseless body modification.', 'https://store.steampowered.com/app/1091500/Cyberpunk_2077/', NULL);

INSERT INTO tags (name)
VALUES
('Top-down View'),
('2D'),
('FPS'),
('Open World');

INSERT INTO post_tags
VALUES
(1, 1),
(1, 2),
(2, 4),
(3, 3),
(3, 4);

INSERT INTO reviews
(post_id, user_id, is_positive, comment)
VALUES
(2,3,1,'Molto divertente!'),
(1,2,0,'Troppo corto.');