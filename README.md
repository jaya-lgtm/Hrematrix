# HireMatrix

HireMatrix is a comprehensive, full-stack application built using the MERN stack (MongoDB, Express.js, React.js, Node.js) designed to streamline the recruitment process. It offers dedicated portals and functionalities for various roles in the hiring process, including Applicants, Recruiters, and Hiring Managers.

## Features

- **Role-Based Workflows**: Tailored dashboards and features for Applicants, Recruiters, and Hiring Managers.
- **Applicant Tracking System (ATS)**: Track job applications, view candidate profiles, and manage the interview process.
- **Job Listings**: Create, view, and manage job openings.
- **Secure Authentication**: Role-based access control and secure authentication workflows.
- **Modern UI**: Clean and responsive user interface built with Tailwind CSS.

## Technology Stack

- **Frontend**: React.js, Vite, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **Authentication**: JWT (JSON Web Tokens)

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/jaya-lgtm/Hrematrix.git
   cd Hrematrix
   ```

2. **Setup Environment Variables**
   - In the `backend` directory, create a `.env` file and configure the necessary variables (e.g., `MONGO_URI`, `JWT_SECRET`, `PORT`).
   - In the `client` directory, you can also configure any required environment variables.

3. **Install Backend Dependencies & Run**
   ```bash
   cd backend
   npm install
   npm run dev
   ```

4. **Install Frontend Dependencies & Run**
   ```bash
   cd client
   npm install
   npm run dev
   ```

## Folder Structure

- `backend/` - Node.js and Express backend server, containing routes, models, and controllers.
- `client/` - React frontend built with Vite, containing pages, components, and context.

## License

This project is licensed under the MIT License.
