import express from 'express';
import shield from './middlware/index.js';  
import dotenv from "dotenv";
import path from 'path';
import fs from 'fs';
import { initDB } from "./config/db.js";
import { fileURLToPath } from 'url'; 
import coreController from "./controller/coreController.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
const PORT = process.env.PORT || 3227;

const app = express();
const appCore = coreController.getInstance();
app.use(shield);
app.use(express.json());

app.use(express.urlencoded({ extended: true }));

if(!fs.existsSync(path.join(__dirname, '../public'))){
    fs.mkdirSync(path.join(__dirname, '../public'));
}

app.use('/assets',express.static(path.join(__dirname, '../public')));


app.get("/", (req, res) => {
    return res.status(200).json({
        message: "Hello World",
        method: req.method,
        path: req.originalUrl,
        status: true
    });
})


app.use((err, req, res, next) => {
  // Tangkap error JSON
  if (
    err instanceof SyntaxError &&
    err.status === 400 &&
    err.body
  ) {
    console.error("JSON parse error:", err.message);
    return res.status(400).json({
      error: "Invalid JSON format",
      status: false
    });
  }

  // Error lain
  console.error("Unexpected error:", err);
  res.status(500).json({
    error: "Internal Server Error",
    status: false
  });
});
 
app.post("/save-demo", (req, res) =>  appCore.saveDemo(req, res));
app.get("/get-demo/:id", (req, res) => appCore.getDemoVisit(req, res));
app.post("/get-demo/:id/detail", (req, res) => appCore.getDemoVisitDetail(req, res));

// app.post("/save-demo", (req, res) => {
//     const data = {...req.body, code: generateDemoCode(req.body.pic_sales, req.body.demo_date)};
//     return res.status(200).json({
//         message: "Hello World",
//         method: req.method,
//         path: req.originalUrl,
//         status: true,
//         body: data
//     });
// })

app.use((req, res) => {
    return res.status(404).json({
        error: "Invalid end point",
        method: req.method,
        path: req.originalUrl,
        status: false
    });
});


async function startServer() {
  try {
    await initDB(); // Connect sekali aja di sini

    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server ready di http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Failed to start server:", err);
    process.exit(1);
  }
}

startServer();