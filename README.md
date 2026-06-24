# Prac Assignment - Bank Web Application

## Previews
- Login Features and Role-based authentication
![Login Page](./docs/login.png)

![Dashboard Page Regular](./docs/dashboard-user.png)

![Dashboard Page Admin](./docs/dashboard-admin.png)


## Features

1. Role-based Access Control, memory based session management with passport.js local strategy
2. Admin functionalities:
   1. View all users, accounts and transactions
   2. Permit the deactivation/activation of users/accounts
3. User functionalities:
   1. Users can open and close accounts that they own
   2. Users can do transactions between accounts, such as:
      1. Their own accounts except from the same account
      2. To other user accounts
      3. Provided that the user sending funds has sufficient balance
4. UI features: Cross-device friendly, styled using Bootstrap
5. Data store can be configured to either local or cloud by editing environment variables and manually adjusting app.js

## How to run

1. `npm install` - installs required dependencies
   - `npm run dev` - run the start script with nodemon
   - `npm run start` - run the start script

## Technology Used

- Mongoose - Library to model ORM for mongoDB
- Express - And Some related libraries
  - Express Session for Session Management
  - Passport - using local strategy for authentication
  - bcrypt - hashing passwords
- Pug - View Engine
- DB connected via cloud atlas, leveraging replica set for transactions

## File Structure

```
.
|-- README.md
|-- app.js
|-- config
|-- controllers
|-- models
|-- package-lock.json
|-- package.json
|-- public
|-- routes
|-- utils
`-- views
```

- app.js - main entry point for the application
- config - contains configuration for app.js such as passport local strategy config, database connection config
- controllers - contain middleware logic between the model and views
- models - contains the ORM models
- public - **REDUNDANT** - contains the static files to be served, in this project it is not being used
- routes - contain the route endpoints for express
- utils - contains utility files and functions
- views - contains the views for the application

## Views

Views are separated into different folder groups based on roles

```
views/
|-- admin-layout.pug
|-- adminviews
|   |-- accounts-view-admin.pug
|   |-- dashboard-admin.pug
|   |-- transactions-view-admin.pug
|   `-- users-view-admin.pug
|-- authviews
|   |-- account-transactions.pug
|   |-- accounts-close.pug
|   |-- accounts-open.pug
|   |-- accounts-transact.pug
|   |-- accounts-view.pug
|   |-- dashboard.pug
|   |-- login.pug
|   |-- profile-details.pug
|   |-- register.pug
|   `-- transactions.pug
|-- bank-layout.pug
|-- errorviews
|   |-- 401.pug
|   `-- 404.pug
|-- homeviews
|   `-- home.pug
|-- layout.pug
`-- partials
    |-- _footer.pug
    `-- _navbar.pug
```

- base files in views:
    - Contains the following folders:
        - adminviews - views related to admin role
        - authviews - views related to user role (not admin)
        - errorviews - views for errors
        - partials - contains partials for pug (navbar and footer)
    - Contains the following files:
        - layout.pug - base layout for the views
        - bank-layout.pug - extends layout.pug, used when a user logs in and is in authviews 
        - admin-layout.pug - extends layout.pug, used when an admin logs in and is in adminviews

## Models

- Models are located, using mongoose to determine the schema
    - Can use pre/post save hooks or instance methods/static methods too but I have not done so

There are three models:

1. Users
    - customerId: String, required, unique
    - password: String, required
    - isAdmin: Boolean, default (false), required
    - fullName: String, required
    - phoneNumber: String, required
    - email: String, required
    - status: String, enum ('Active', 'Inactive'), default ('Active'), required
2. Transactions
    - to: mongoose.Types.ObjectId, ref (Accounts), nullable
    - from: mongoose.Types.ObjectId, ref (Accounts), nullable
    - amount: Number, required: true, default (0)
    - description: String, nullable
    - createdAt: Date, default (Date.now)
3. Accounts
    - accountType: String, enum ('Savings', 'Checking', 'Business'), required
    - status: String, enum ('Active', 'Inactive'), default ('Active'), required
    - balance: Number, default (0), required
    - createdBy: mongoose.Types.ObjectId, ref (Users), required
    - createdAt: Date, default (Date.now)
    - transactions: [mongoose.Types.ObjectId], ref (Transactions)

## Controllers

- Controllers contain the business logic between model and views

## Router Endpoints

### GET

- '/' - Entry page of the web application
- '/login' - login page of the web application
- '/register' - register page of the web application
- '/dashboard' - user dashboard page
- '/dashboard/profile' - get the profile page
- '/dashboard/accounts' - displays all user accounts page, including both active and inactive
- '/dashboard/accounts/close' - diplays all user active accounts in which user can deactivate via POST
- '/dashboard/accounts/create' - displays the form page for user to open an account
- '/dashboard/transactions' - displays all the user transactions 
- '/dashboard/transactions?' - displays all the user transaction given query parameters specified from form body as filters to db
- '/dashboard/transactions/create' - displays the form page for user to perform a transaction
- '/dashboard/transactions/:id' - gets all the transactions with a specified acocuntId. (where to or from is the accountId in question)
- '/admin' - The dashboard page for the admin interface
- '/admin/users' - Entry point to display all the users in the system
- '/admin/accounts' - Entry point to display all the accounts in the system
- '/admin/transactions' - Entry point to display all the transactions in the system
- '/admin/transactions?' - Search get request for the controller to get the transactions from the system given satisfying filters
- '/errors/unauthorised' - unauthorised page
- '/erros/badrequest' - bad request page
- 'universal route' - (in app) to link to 404 page

### POST

- '/register' - sends register form to controller to handle + joi input validation
- '/logout' - logs the user out of the session
- '/login' - logs the user in the session
- '/dashboard/profile' - sends register form body to controller to update user details
- '/dashboard/accounts/create' - sends form body to controller to create a new account record for the user
- '/dashboard/accounts/close/:id' - sends a request to controller to close the form associated with account id.
- '/dashboard/transactions/create' - sends a request to controller to create a new transaction from form body
- '/admin/users/activate' - from the selected ids in the page activate the users
- '/admin/users/deactivate' - from the selected ids in the page deactivate the users
- '/admin/accounts/activate' - from the selected ids in the page activate the account
- '/admin/accounts/deactivate' - from the selected ids in the page deactivate the account



