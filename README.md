# Bulletin App

A simple bulletin board application built with Node.js, Express, Passport, and MySQL. This project uses Google OAuth for authentication and also provides a development mode with a mock authentication middleware.

## Prerequisites

- [Node.js](https://nodejs.org/en/) (v23+ recommended)
- [MySQL](https://www.mysql.com/) installed and running
- [ts-node](https://typestrong.org/ts-node/) installed globally or as a dev dependency

## Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd bulletin
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Make sure MySQL is installed and running on your system. Create a database for the application (for example, `bulletin`). Import or create the required tables as needed. The application expects at least the following tables to exist:

   - `notices` (to store bulletins)
   - `WEEK` (to store the current week number)
   - `LOG` and `ACTION` (for logging purposes)

   **Note:** Check the `./databases/database` file for the connection details used by the project. Adjust the configuration if necessary.

## Environment Variables

The application uses several environment variables. You can set them in your environment or create a `.env` file at the root of the project and use a package like [dotenv](https://www.npmjs.com/package/dotenv) to load them. The following variables are expected:

- `SECRET`: Session secret key used by Express session. (Example: `yourSecretKey`)
- `GOOGLE_CLIENT_ID`: Your Google OAuth Client ID. (Example: `yourGoogleClientId`)
- `GOOGLE_CLIENT_SECRET`: Your Google OAuth Client Secret. (Example: `yourGoogleClientSecret`)
- `PORT`: (Optional) Port number on which the application will run. Defaults to `3000` if not set.

Example `.env` file:

```ini
SECRET=mySuperSecret
GOOGLE_CLIENT_ID=yourGoogleClientId
GOOGLE_CLIENT_SECRET=yourGoogleClientSecret
PORT=3000
```

## Running the Application

Since this project is written in TypeScript, you can use `ts-node` to run the application. Execute the following command from the project root:

```bash
ts-node index.ts
```

If everything is configured correctly, the application should start and listen on the specified port (default `3000`). Open your browser and navigate to `http://localhost:3000` to access the app.

## Development Mode

The application contains a development mock authentication mode. You can enable or disable this by setting the `DEV_MOCK_AUTH_ENABLED` constant in `index.ts`. This mode simulates an authenticated user with pre-defined roles (`Teacher`, `Student`, or `Personal`).

## Additional Notes

- Ensure your MySQL user and database have the correct permissions and that the connection details in `./databases/database` are accurate.
- For production deployments, make sure to disable the development mock authentication and configure proper security settings.
