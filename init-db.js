const pool = require("./db");

async function init() {
    try {
        const sql = `
            CREATE TABLE IF NOT EXISTS posts (
                id INT AUTO_INCREMENT PRIMARY KEY,
                content TEXT NOT NULL,
                image_url VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `;

        await pool.query(sql);
        console.log("posts table created (or already exists)");
        process.exit(0);
    } catch (err) {
        console.error("failed to create table", err);
        process.exit(1);
    }
}

init();