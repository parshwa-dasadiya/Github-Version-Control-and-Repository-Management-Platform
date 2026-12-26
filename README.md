# GitHub — Version Control & Repository Management Platform

A full-stack **MERN** repository management platform inspired by GitHub, featuring a custom **Git-like version control CLI** backed by **AWS S3**, RESTful APIs for users/repositories/issues, real-time Socket.IO room support, and a responsive dark-theme React interface.

![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![AWS S3](https://img.shields.io/badge/AWS-S3-FF9900?logo=amazonaws&logoColor=white)

---

## Key Features

### Web Platform (Frontend + Backend)
- **Authentication & User Profiles:** Secure signup/login using `bcryptjs` password hashing and `jsonwebtoken` (JWT), profile management (email & password updates), follower stats, and a contribution activity heatmap.
- **Repository Management:** Full CRUD lifecycle — create repositories with Public/Private visibility, live search and visibility filtering, update descriptions, add README/file notes, toggle visibility, and delete repositories.
- **Issue Tracking:** Create, view, reopen/close, and delete issues scoped to each repository.
- **Dashboard:** GitHub-inspired 3-column dark-mode dashboard featuring public **Suggested Repositories**, searchable **Your Repositories**, and **Upcoming Events**.
- **Real-Time Ready:** Integrated `Socket.IO` server configured for user-scoped rooms.

### Custom Version Control CLI (`backend-main/index.js`)
Built from scratch using `yargs`, Node `fs`, `uuid`, and `aws-sdk`:
- `init` — Initializes a local `.apnaGit` repository directory and config.
- `add <file>` — Copies files into the local staging area (`.apnaGit/staging`).
- `commit <message>` — Creates a UUID-versioned snapshot with metadata (`commit.json`).
- `push` — Uploads local commit objects to an **AWS S3** bucket.
- `pull` — Downloads commit history from **AWS S3** into the local `.apnaGit/commits` folder.
- `revert <commitID>` — Restores working-directory files from a previous commit snapshot.

---

## Architecture

```mermaid
flowchart LR
    User["User Browser (React + Vite :5173)"] -->|REST API / JSON| API["Express + Socket.IO (:3002)"]
    API -->|Mongoose / MongoClient| DB[("MongoDB")]
    CLI["Custom VCS CLI (yargs)"] -->|Local Snapshots| Local[".apnaGit/staging & commits"]
    CLI -->|aws-sdk| S3[("AWS S3 Bucket")]
```

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, React Router v6, Vite 5, Axios, `@uiw/react-heat-map`, custom GitHub dark-mode CSS |
| **Backend** | Node.js, Express 4, Socket.IO, Yargs, dotenv, CORS, UUID |
| **Database** | MongoDB, Mongoose 8, MongoDB Node Driver 6 |
| **Auth & Security** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Cloud Storage** | AWS S3 (`aws-sdk`) |

---

## Project Structure

```text
.
├── backend-main/
│   ├── config/
│   │   └── aws-config.js          # Environment-driven AWS S3 configuration
│   ├── controllers/
│   │   ├── add.js                 # CLI: stage files
│   │   ├── commit.js              # CLI: create UUID commit snapshots
│   │   ├── init.js                # CLI: initialize .apnaGit repository
│   │   ├── pull.js                # CLI: pull commits from S3
│   │   ├── push.js                # CLI: push commits to S3
│   │   ├── revert.js              # CLI: revert to commit snapshot
│   │   ├── issueController.js     # Issue CRUD API handlers
│   │   ├── repoController.js      # Repository CRUD & visibility API handlers
│   │   └── userController.js      # Auth & user profile API handlers
│   ├── models/
│   │   ├── issueModel.js          # Issue Mongoose schema
│   │   ├── repoModel.js           # Repository Mongoose schema
│   │   └── userModel.js           # User Mongoose schema
│   ├── routes/
│   │   ├── issue.router.js
│   │   ├── main.router.js
│   │   ├── repo.router.js
│   │   └── user.router.js
│   ├── .env.example               # Template for required environment variables
│   ├── index.js                   # Express server + Socket.IO + Yargs CLI entry
│   └── package.json
└── frontend-main/
    ├── src/
    │   ├── components/
    │   │   ├── auth/              # Login & Signup pages
    │   │   ├── dashboard/         # Main 3-column dashboard
    │   │   ├── repo/              # CreateRepo, RepoList, RepoDetail & Issues UI
    │   │   ├── user/              # Profile & contribution HeatMap
    │   │   └── Navbar.jsx         # Sticky top navigation bar
    │   ├── authContext.jsx        # React authentication context
    │   ├── Routes.jsx             # Client-side routes & auth guards
    │   ├── index.css              # Design tokens & dark-mode base styles
    │   └── main.jsx
    └── package.json
```

---

## Getting Started

### Prerequisites
- **Node.js** `v18+` (tested on `v20`)
- **MongoDB** running locally on `127.0.0.1:27017` (or a MongoDB Atlas connection string)
- *(Optional, for `push`/`pull` CLI)* An **AWS S3 bucket** and IAM credentials with S3 read/write permissions

### 1. Clone the Repository
```bash
git clone https://github.com/parshwa-dasadiya/Github-Version-Control-and-Repository-Management-Platform.git
cd Github-Version-Control-and-Repository-Management-Platform
```

### 2. Configure Backend Environment Variables
Copy the example template and fill in your values:
```bash
cd backend-main
cp .env.example .env
```

```env
PORT=3002
MONGODB_URI=mongodb://127.0.0.1:27017/githubclone
JWT_SECRET_KEY=your_strong_random_jwt_secret
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
S3_BUCKET=your_s3_bucket_name
```

> **Note:** Keep `PORT=3002` to match the frontend API base URL. Never commit your `.env` file.

### 3. Install Dependencies & Start the Backend
```bash
cd backend-main
npm install
npm start
```
The backend runs at `http://localhost:3002` and logs `MongoDB connected!` when ready.

### 4. Install Dependencies & Start the Frontend
In a separate terminal:
```bash
cd frontend-main
npm install
npm run dev
```
Open `http://localhost:5173` in your browser, create an account, and start creating repositories and tracking issues.

---

## REST API Overview

| Group | Method | Endpoint | Description |
| --- | --- | --- | --- |
| **Users** | `POST` | `/signup` | Register a new user and return JWT + `userId` |
| | `POST` | `/login` | Authenticate user and return JWT + `userId` |
| | `GET` | `/allUsers` | List all users |
| | `GET` | `/userProfile/:id` | Fetch user profile by ID |
| | `PUT` | `/updateProfile/:id` | Update email and/or password |
| | `DELETE` | `/deleteProfile/:id` | Delete user profile |
| **Repositories** | `POST` | `/repo/create` | Create a new repository |
| | `GET` | `/repo/all` | List all repositories |
| | `GET` | `/repo/:id` | Get repository by ID (with populated owner & issues) |
| | `GET` | `/repo/name/:name` | Get repository by name |
| | `GET` | `/repo/user/:userID` | List repositories owned by a user |
| | `PUT` | `/repo/update/:id` | Update description and/or append note/content |
| | `PATCH` | `/repo/toggle/:id` | Toggle Public/Private visibility |
| | `DELETE` | `/repo/delete/:id` | Delete repository by ID |
| **Issues** | `POST` | `/issue/create` | Create an issue for a repository |
| | `GET` | `/issue/all?repository=:id` | List issues (optionally filtered by repository) |
| | `GET` | `/issue/:id` | Fetch a single issue by ID |
| | `PUT` | `/issue/update/:id` | Update issue title, description, or status (`open`/`closed`) |
| | `DELETE` | `/issue/delete/:id` | Delete an issue |

---

## Custom Git CLI Usage

Run from `backend-main` (requires valid AWS credentials and `S3_BUCKET` in `.env` for `push`/`pull`):

```bash
node index.js init                # Initialize .apnaGit directory
node index.js add <file>          # Stage a file for commit
node index.js commit "message"    # Create a UUID commit snapshot
node index.js push                # Upload commits to AWS S3
node index.js pull                # Download commits from AWS S3
node index.js revert <commitID>   # Restore files from a commit ID
```

---

## Future Improvements
- Add JWT authentication/authorization middleware on protected write routes.
- Migrate from `aws-sdk` v2 to AWS SDK for JavaScript v3 (`@aws-sdk/client-s3`).
- Move frontend API base URL into a Vite environment variable (`VITE_API_URL`).
- Persist follow/unfollow and repository star actions in MongoDB.

---

## Author

**Parshwa Dasadiya**  
GitHub: [@parshwa-dasadiya](https://github.com/parshwa-dasadiya)

## License

This project is open source and intended for educational and portfolio purposes.
