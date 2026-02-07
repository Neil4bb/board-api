require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const multerS3 = require('multer-s3');
const { S3Client } = require('@aws-sdk/client-s3');
const path = require("path");
const fs = require("fs");

const pool = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());

// 這行會讓 Node.js 自動去 public 資料夾找 index.html 給使用者看
app.use(express.static('public'));

// 讓 server 可以讀 JSON
app.use(express.json());

// 用記憶體暫存貼文（Day1 不接 DB）
const posts = [];
let nextId = 1;

// ---  初始化 S3 客戶端 ---
const s3 = new S3Client({
  region: process.env.AWS_REGION, // 你的區域，如 'ap-southeast-2'
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});



// --- 3. 重新設定 upload 變數 (替換掉原本存到 /uploads 的那段) ---
const upload = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.AWS_S3_BUCKET_NAME, // 你的 Bucket 名字
    acl: 'public-read',                    // 讓圖片可以被公開讀取
    contentType: multerS3.AUTO_CONTENT_TYPE, // 自動偵測檔案類型 (JPG/PNG)
    key: function (req, file, cb) {
      // 設定存放在 S3 上的路徑與檔名
      cb(null, `uploads/${Date.now()}-${file.originalname}`);
    },
  }),
});

// 健康檢查
app.get("/health", (req, res) => {
  res.json({ ok: true });
});



// 測試用 API：接收文字，回傳同樣的文字
app.post("/echo", (req, res) => {
  const content = req.body.content;

  res.json({
    received: content,
    length: content ? content.length : 0,
  });
});

// 取得貼文列表
//app.get("/posts", (req, res) => {
//  res.json({ data: posts });
//});

//
app.get("/posts", async (req,res) => {
  try {
    const sql = `
      SELECT id, content, image_url, created_at
      FROM posts
      ORDER BY created_at DESC
    `;

    const [rows] = await pool.query(sql);

    res.json({
      data: rows,
    });

  } catch (err) {
    console.error("failed to fetch posts", err);
    res.status(500).json({error: "failed to fetch posts"});
  } 
});

// 新增貼文（content + image）
app.post("/posts", upload.single("image"), async (req, res) => {
  try {
    //const content = (req.body.content || "").trim();
    //const file = req.file;
    const { content } = req.body;
    
    // 這行 req.file.location 就是 S3 回傳的完整圖片網址
    const imageUrl = req.file ? req.file.location : null;    


    if (!content && !req.file) {
      return res.status(400).json({
        error: "either content or image is required",
      });
    }

    //const imageUrl = req.file ? "temp" : null;
    
    const insertSql = `
      INSERT INTO posts (content, image_url)
      VALUES (?, ?)
    `;
    const [result] = await pool.query(insertSql, [content || "", imageUrl]);

    const [rows] = await pool.query(
      `SELECT id, content, image_url, created_at FROM posts WHERE id = ?`,
      [result.insertId]
    );

    return res.status(201).json({ data: rows[0] });
  } catch (err) {
    console.error("failed to create post:", err);
    return res.status(500).json({error: "failed to create post"});
  }
});

// ====
async function testDbConnection() {
  try {
    const [rows] = await pool.query("SHOW TABLES");
    console.log(rows);
  } catch (err) {
    console.error("❌ DB connection failed:", err.message);
  }
}

testDbConnection();
// ====

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
