# Hosting on Render with MongoDB Atlas

One free Render web service runs the API and the website. `render.yaml` holds its settings.

## 1. Database (MongoDB Atlas)

1. Create a free cluster, in Singapore (`ap-southeast-1`) if it is offered, to match Render.
2. Under **Database Access**, add a user for this app only, with a generated password and the role
   *Read and write to any database*.
3. Use **Connect > Drivers** to copy the connection string. Put the password in, and add the database
   name `laundry_mate` before the `?`:

   ```
   mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/laundry_mate?retryWrites=true&w=majority
   ```

   Keep this private. It belongs only in Render's settings, never in this repository.

## 2. App (Render)

1. In the Render dashboard choose **New > Blueprint** and connect this GitHub repository.
2. Paste the connection string when asked for `MONGODB_URI`, then apply. Everything else is filled in.
3. The first deploy fails with "Could not connect to MongoDB" until Atlas allows Render in:
   - Open the service in Render, then **Connect > Outbound**, and copy the address ranges.
   - In Atlas open **Network Access** and add each range.
   - If Render shows no ranges for your plan, add `0.0.0.0/0` instead. That lets any address try to
     connect, so the database password is then the only protection: use a long generated one.
4. Back in Render, choose **Manual Deploy > Deploy latest commit**.

## 3. Straight after it is live

1. Open `https://YOUR-APP.onrender.com/owner/setup` and create the owner account **immediately**.
   It works once, and the first person to open it becomes the owner.
2. Sign up as a customer, place an order and check that the owner can see it.

Do not use the accounts in `TEST_LOGINS.md` online. Their passwords are public, and the demo script
refuses to run on a database that is not on your own computer.

## Good to know

- A free service sleeps after 15 minutes without visitors. The next visit takes about a minute.
- Every push to `main` deploys automatically.
- Payments and wallet top-ups are demo only.
- Changing `JWT_SECRET` in Render logs everyone out.
