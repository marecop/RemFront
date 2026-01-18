# Agenda+ 前端部署指南

## 部署方案

前端有兩種部署方式：

### 方案1：前端和後端部署在同一服務器（推薦）

這種方式前端使用相對路徑 `/api`，通過 Nginx 反向代理到後端。

#### 1. 構建前端

```bash
cd frontend
npm install
npm run build
```

構建完成後，`dist/` 目錄包含所有靜態文件。

#### 2. 配置 Nginx

創建 Nginx 配置文件 `/etc/nginx/sites-available/agenda-frontend`：

```nginx
server {
    listen 80;
    server_name 98.159.109.110;  # 服務器公網IP

    # 前端靜態文件
    root /opt/agenda-frontend/dist;
    index index.html;

    # 前端路由（SPA）
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API反向代理
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # 超時設置
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # 限制請求體大小
    client_max_body_size 2M;

    # Gzip壓縮
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
}
```

#### 3. 啟用配置

```bash
# Ubuntu/Debian
sudo ln -s /etc/nginx/sites-available/agenda-frontend /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# CentOS/RHEL
sudo cp /etc/nginx/sites-available/agenda-frontend /etc/nginx/conf.d/agenda-frontend.conf
sudo nginx -t
sudo systemctl restart nginx
```

#### 4. 部署文件

```bash
# 創建前端目錄
sudo mkdir -p /opt/agenda-frontend
sudo chown $USER:$USER /opt/agenda-frontend

# 複製構建文件
cp -r dist/* /opt/agenda-frontend/
```

### 方案2：前端和後端分離部署

如果前端部署在不同的服務器或CDN，需要配置環境變量。

#### 1. 配置環境變量

創建 `.env.production` 文件：

```bash
VITE_API_URL=http://98.159.109.110:3000/api
```

#### 2. 構建前端

```bash
npm run build
```

構建時會自動使用 `.env.production` 中的配置。

#### 3. 部署靜態文件

將 `dist/` 目錄的內容上傳到：
- 靜態文件服務器（Nginx、Apache）
- CDN（Cloudflare、AWS CloudFront等）
- 對象存儲（AWS S3、阿里雲OSS等）

#### 4. 配置CORS（後端）

確保後端允許前端域名的跨域請求。在 `backend/index.js` 中：

```javascript
app.use(cors({
  origin: ['http://your-frontend-domain.com', 'http://98.159.109.110'],
  credentials: true
}));
```

## 開發環境配置

### 本地開發

開發環境使用 Vite 的代理功能，無需修改配置：

```bash
npm run dev
```

Vite 會自動將 `/api` 請求代理到 `http://localhost:3000`。

### 修改代理目標（可選）

如果需要連接到遠程服務器進行開發，修改 `vite.config.js`：

```javascript
server: {
  proxy: {
    '/api': {
      target: 'http://98.159.109.110:3000',
      changeOrigin: true,
    }
  }
}
```

## 環境變量說明

| 變量名 | 說明 | 默認值 |
|--------|------|--------|
| `VITE_API_URL` | API服務器地址 | 生產環境: `http://98.159.109.110:3000/api`<br>開發環境: `/api` |

## 構建命令

```bash
# 開發環境
npm run dev

# 生產構建
npm run build

# 預覽構建結果
npm run preview
```

## 注意事項

1. **環境變量前綴**: Vite 要求環境變量必須以 `VITE_` 開頭才能在客戶端代碼中使用
2. **構建時替換**: 環境變量在構建時會被替換，構建後無法修改
3. **相對路徑**: 如果使用相對路徑 `/api`，確保部署環境配置了反向代理
4. **CORS**: 如果前端和後端不同源，需要配置後端的CORS設置

## 故障排查

### API請求失敗

1. 檢查瀏覽器控制台的網絡請求
2. 確認API地址是否正確
3. 檢查後端服務是否運行
4. 檢查CORS配置

### 404錯誤（路由問題）

確保Nginx配置了SPA路由支持：

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

### 環境變量不生效

1. 確認變量名以 `VITE_` 開頭
2. 重新構建項目
3. 檢查 `.env` 文件是否在項目根目錄
