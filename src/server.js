import express from "express";
import convertLocalRoutes from "./routes/convertLocal.routes.js";

const app = express();

app.use(express.json());
app.use("/api", convertLocalRoutes);

app.listen(4000, () => console.log("Server running on port 4000"));
