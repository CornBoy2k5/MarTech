const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");

const routes = require("./index");
const { errorHandler, notFoundHandler } = require("./middlewares/errorHandler");

const app = express();

app.use(
	cors({
		origin: process.env.CORS_ORIGIN || "http://localhost:5173",
		credentials: true,
	})
);
app.use(cookieParser());
app.use(express.json());
app.use(morgan("dev"));

app.use("/api", routes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;