# 使用 Node.js 20 輕量版作為基底 [cite: 56, 57]
FROM node:20-alpine

# 設定容器內的工作目錄
WORKDIR /usr/src/app

# 先複製 package.json 和 lock 檔，利用 Docker 快取加速 npm install 
COPY package*.json ./

# 安裝專案依賴（包含 mysql2, express, multer 等）
RUN npm install

# 複製其餘所有程式碼（排除 .dockerignore 中列出的檔案） 
COPY . .

# 建立 uploads 資料夾，確保 server.js 執行時有地方存圖
RUN mkdir -p uploads

# 告知 Docker 應用程式跑在 3000 port [cite: 200]
EXPOSE 3000

# 啟動應用程式
CMD ["node", "server.js"]