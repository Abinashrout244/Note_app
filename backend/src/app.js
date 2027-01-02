const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const DBConnection = require("./config/database");

const app = express();

const allowedOrigins = new Set(
  [process.env.CLIENT_URL, "http://localhost:5173", "http://localhost:8080"]
    .filter(Boolean)
    .map((origin) => origin.replace(/\/$/, "")),
);

const corsOptions = {
  origin(origin, callback) {
    // Requests without an Origin header (for example, health checks) are allowed.
    if (!origin || allowedOrigins.has(origin.replace(/\/$/, ""))) {
      return callback(null, true);
    }
    return callback(new Error("Origin is not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204,
};

// Handle browser preflight requests before parsers or route middleware run.
app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));

app.use(express.json());
app.use(cookieParser());

// Routes
const authRouter = require("./Routes/auth.route");
const noteRouter = require("./Routes/note.route");
const chatRouter = require("./Routes/chat.route");
const taskRouter = require("./Routes/task.route");
const { postRouter } = require("./Routes/post.route");
const folderRouter = require("./Routes/folder.route");
const urlRouter = require("./Routes/url.route");
const redirectRouter = require("./Routes/redirect.routes");

app.use("/api/auth", authRouter);
app.use("/api/note", noteRouter);
app.use("/api/task", taskRouter);
app.use("/api/msg", chatRouter);
app.use("/api/community", postRouter);
app.use("/api/folder", folderRouter);
app.use("/api/url", urlRouter);
app.use("/s", redirectRouter);

// Health check
app.get("/", (req, res) => {
  res.json({
    message: "NoteFlow Backend is running 🚀",
  });
});

const PORT = process.env.PORT || 3000;

DBConnection()
  .then(() => {
    console.log("DB connection establish Perfectly");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server Connection Establish Perfectly on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err);
    process.exit(1);
  });
