# GameRater
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-7952B3?style=flat-square&logo=bootstrap&logoColor=white)

GameRater is a full-stack web application designed for sharing, discovering and reviewing video games. Users can create game-related posts, upload screenshots, browse content and share their opinions through reviews.

The project was developed as part of the Web Programming course at the University of Eastern Piedmont (UPO).

## Features

- User registration, login and session-based authentication.
- Creation and management of video game posts.
- User reviews and ratings.
- Video game search and filtering.
- Tag-based content categorization.
- Screenshot uploads.
- Server-side input validation.
- Responsive user interface.

## Tech Stack

| Technology | Purpose |
|---|---|
| JavaScript | Frontend and backend development |
| HTML5 & CSS3 | User interface |
| Bootstrap | Responsive design |
| Node.js | Backend runtime |
| Express.js | REST API and HTTP server |
| SQLite | Relational database |
| Passport.js | User authentication |
| bcrypt | Password hashing |
| Multer | File upload management |

## Architecture

The application follows a client-server architecture, separating the frontend, backend and data access layers.

```text
Frontend (HTML, CSS, JavaScript)
              |
          REST API
              |
      Express.js Backend
              |
    Data Access Object Layer
              |
        SQLite Database
```

The backend uses the Data Access Object (DAO) pattern to separate database operations from HTTP request handling, improving code organization and maintainability.

## Database Design

The application uses SQLite to store and manage relational data across six main tables:

- `users` — User accounts.
- `posts` — Video game posts.
- `reviews` — User ratings and reviews.
- `screenshots` — Images associated with posts.
- `tags` — Content categories.
- `post_tags` — Many-to-many relationships between posts and tags.

Foreign keys and uniqueness constraints are used to maintain data integrity.

## Security and Validation

The application implements several security and data validation mechanisms:

- Password hashing using bcrypt.
- Session-based authentication with Passport.js.
- Parameterized SQL queries.
- Server-side input validation.
- File upload size and type restrictions.
- Database integrity constraints.

## Getting Started

### Prerequisites

- Node.js
- npm
- Visual Studio Code with the Live Server extension, or an equivalent local HTTP server.

### Installation

Clone the repository:

```bash
git clone https://github.com/Etnumgaws/Gamerater.git
cd Gamerater
```

Install the backend dependencies:

```bash
cd backend
npm install
```

### Environment Configuration

Create a `.env` file inside the `backend` directory using `.env.example` as a template.

Replace the placeholder session secret with a randomly generated value before starting the server.

### Running the application

Start the backend server:

```bash
node app.js
```

Open the frontend directory using the Live Server extension in Visual Studio Code.

Keep the backend server running while using the application.

## Project Structure

```text
Gamerater/
├── backend/       # REST API, authentication and data access
├── frontend/      # User interface and client-side logic
├── docs/          # Project documentation
├── .gitignore
└── README.md
```

## Project Context

This project was developed to apply and consolidate knowledge acquired during the Web Programming course, with a particular focus on:

- Full-stack web development.
- REST API design.
- Relational database design.
- Authentication and session management.
- Asynchronous JavaScript programming.
- Separation of concerns and software maintainability.
