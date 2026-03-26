🐛 BugTracker
A full-stack Bug Tracking System built with ASP.NET Core Web API and React.js, designed to streamline bug reporting, assignment, and resolution across projects and teams.

🚀 Tech Stack
--Backend--
ASP.NET Core 8 Web API
Entity Framework Core (Code First)
SQL Server
JWT Authentication
Role-based Authorization

--Frontend--
React.js (Vite)
Redux Toolkit
React Router DOM
Axios
React Toastify


👥 Roles & Permissions
Action	Admin	Reporter	Developer
Create Project	✅	❌	❌
Edit / Delete Project	✅	❌	❌
Add / Remove Members	✅	❌	❌
Report a Bug	✅	✅	❌
Assign Bug	✅	❌	❌
Update Bug Status	✅	❌	✅
View Bugs	✅	✅	✅
Delete Bug	✅	❌	❌
Comment on Bug	✅	✅	✅


🔔 Notification System
Notifications are automatically triggered for the following events:

Event	Who Gets Notified
Reporter submits a new bug	All Admins
Admin assigns bug to dev	The assigned Developer
Developer updates bug status	Reporter + Admins
Anyone comments on a bug	Reporter + Developer + Admins

📁 Project Structure
Backend
BugTrackerApi/
├── Controllers/
│ ├── AuthController.cs
│ ├── BugsController.cs
│ ├── ProjectsController.cs
│ ├── CommentsController.cs
│ └── NotificationsController.cs
├── Services/
│ ├── Interfaces/
│ └── Implementations/
├── Models/
├── DTOs/
├── Data/
├── Helpers/
└── Migrations/

Frontend
src/
├── api/
│ ├── axiosInstance.js
│ ├── bugsApi.js
│ ├── projectsApi.js
│ └── notificationsApi.js
├── components/
├── pages/
├── store/
│ └── slices/
├── styles/
└── App.jsx



🔑 API Endpoints
Auth
Method	Endpoint	Description
POST	/api/auth/register	Register a user
POST	/api/auth/login	Login and get JWT
Projects
Method	Endpoint	Description
GET	/api/projects	Get all projects
GET	/api/projects/{id}	Get project by ID
POST	/api/projects	Create project (Admin)
PUT	/api/projects/{id}	Update project (Admin)
DELETE	/api/projects/{id}	Delete project (Admin)
GET	/api/projects/{id}/members	Get project members
POST	/api/projects/{id}/members	Add member (Admin)
DELETE	/api/projects/{id}/members/{userId}	Remove member (Admin)
Bugs
Method	Endpoint	Description
GET	/api/bugs	Get all bugs (role-filtered)
GET	/api/bugs/{id}	Get bug by ID
POST	/api/bugs	Report a bug (Admin, Reporter)
PUT	/api/bugs/{id}	Update bug (Admin, Reporter)
DELETE	/api/bugs/{id}	Delete bug (Admin)
PATCH	/api/bugs/{id}/status	Update status (Admin, Developer)
PATCH	/api/bugs/{id}/assign	Assign bug (Admin)
GET	/api/bugs/{id}/history	Get status history
Notifications
Method	Endpoint	Description
GET	/api/notifications	Get my notifications
GET	/api/notifications/unread-count	Get unread count
PATCH	/api/notifications/{id}/read	Mark one as read
PATCH	/api/notifications/read-all	Mark all as read



📌 Features
JWT-based authentication and role-based authorization
Project management with member roles
Bug reporting with priority levels (Low, Medium, High, Critical)
Bug status transitions with history tracking
Bug assignment to developers
Comment system on bugs
Notification system for all role interactions
Filtering, searching, sorting and pagination on bugs
Fully responsive React frontend