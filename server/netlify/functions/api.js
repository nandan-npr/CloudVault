const serverless = require("serverless-http");
const { app } = require("../../server.js");
const connectDB = require("../../config/db");

let connectionPromise;

const ensureDatabaseConnection = async () => {
  if (!connectionPromise) {
    connectionPromise = connectDB().catch((error) => {
      connectionPromise = null;
      throw error;
    });
  }

  await connectionPromise;
};

const proxy = serverless(app);

exports.handler = async (event, context) => {
  // Allow the serverless runtime to return the response without waiting for
  // the MongoDB driver's idle sockets to close.
  context.callbackWaitsForEmptyEventLoop = false;

  await ensureDatabaseConnection();
  return proxy(event, context);
};
