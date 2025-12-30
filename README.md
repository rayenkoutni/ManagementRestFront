# ManagementRest Frontend – People Management UI

A modern React frontend for managing people records.  
This application consumes the **ManagementRest Java REST API** and provides a clean user interface to create, edit, search, sort, and delete persons.

---

## Features

- React + Vite frontend
- REST API integration using Axios
- Create, read, update, delete persons
- Real-time search (name, email, phone, id)
- Sorting by ID, name, and age
- Client-side form validation
- Drawer-style modal for add/edit
- Delete confirmation dialog
- Toast notifications
- Responsive UI
- Tailwind CSS + custom CSS styling

---

## Project Structure

frontend
│
├── public
│
├── src
│ ├── assets
│ │ └── react.svg
│ │
│ ├── components
│ │ ├── PersonForm.jsx
│ │ └── PersonList.jsx
│ │
│ ├── App.jsx
│ ├── App.css
│ ├── index.css
│ └── main.jsx
│
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── eslint.config.js
└── README.md


---

## Technologies Used

- React
- Vite
- Axios
- Tailwind CSS
- JavaScript (ES6+)

---

## Backend API Configuration

The frontend communicates with the backend REST API at:

http://localhost:8086/ManagementRest/api/persons

Defined in `App.jsx`:

```js```
const API_BASE_URL = "http://localhost:8086/ManagementRest/api/persons";

The backend must be running before using the frontend.

Person Data Model

{
  "id": number,
  "name": string,
  "email": string,
  "age": number,
  "phone": string
}


## Components Overview

PersonList.jsx

Displays persons in a table

Live search across all fields

Sorting by ID, name, age

Edit and delete actions

Loading, empty, and error states

PersonForm.jsx

Used for both create and update

Drawer-style modal UI

Client-side validation:

Name required

Email required and valid

Age required (0–130)

Phone required

Displays backend error messages

App.jsx

Central state management

API calls:

GET /persons

POST /persons

PUT /persons/{id}

DELETE /persons/{id}

Toast notifications

Delete confirmation dialog

Refresh and add controls

Validation Rules
| Field | Rule                        |
| ----- | --------------------------- |
| Name  | Required                    |
| Email | Required, valid format      |
| Age   | Required, between 0 and 130 |
| Phone | Required                    |


Forms cannot be submitted if validation fails.

How to Run the Project
Install dependencies
npm install

Start development server
npm run dev

Open in browser
http://localhost:5173

Build for Production
npm run build


The production files will be generated in:

dist/

Common Issues

CORS error → Backend CORS filter must be enabled

Network error → Backend must run on port 8086

Empty list → Database may be empty

License

This project is intended for educational purposes.
Free to modify and extend.

Authors:

Rayen Koutni,Manra Messaoudi
Students.

