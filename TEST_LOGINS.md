# Test logins

For local testing only. Every account uses the same password: `Test@123`

Log in at http://localhost:5173/login. The owner opens the admin dashboard, customers open the customer app.

| Role | Mobile number | What it has |
|---|---|---|
| Owner | `9999900000` | Dashboard with every order |
| Customer: Asha | `9999900001` | 14 orders and a wallet balance |
| Customer: Ravi | `9999900002` | 10 orders and a wallet balance |
| Customer: Neha | `9999900003` | No orders, for trying the 20% first-order discount |

To reset the test customers and their orders, run `npm run seed:demo` in `backend`.
Other accounts are not touched. If an owner account already exists, it is kept.

Delete these accounts before the site goes public.
