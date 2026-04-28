# 公网部署指南

这份指南面向当前项目的阿里云公网部署，目标是确保以下链路稳定可用：

- 浏览器通过 `https://你的域名` 访问前端页面
- 麦克风录音在安全上下文中正常授权
- 前端通过同域 `/api/*` 调用 Flask 后端
- 后端通过讯飞在线评测接口完成语音评测

## 当前项目的部署结论

项目已经基本具备公网部署条件：

- 前端接口默认走相对路径 `/api`，适合同域名 HTTPS 部署
- 后端已经可以托管 `dist/` 目录下的前端静态文件
- 录音功能本身符合浏览器安全策略，只要页面通过 HTTPS 打开即可正常申请麦克风权限

这次整理额外补上了几项部署关键能力：

- 新增 `/api/health` 健康检查接口
- 后端支持反向代理头转发，便于 Nginx/阿里云代理后的 HTTPS 场景识别
- 上传文件改为唯一文件名，避免公网多用户互相覆盖
- 明确了 `ffmpeg` 依赖，避免服务器上讯飞评测前的音频转换失败
- 默认关闭 Flask 调试模式，更适合生产环境

## 推荐部署结构

推荐使用下面的结构：

1. 阿里云服务器安装 `nginx`、`python3.13+`、`nodejs`、`ffmpeg`
2. 项目源码放在例如 `/var/www/xiyu-lingua-leap`
3. 前端执行 `npm run build`
4. 后端使用 `gunicorn` 监听 `127.0.0.1:5000`
5. Nginx 负责：
   - 80 端口跳转到 443
   - 配置 SSL 证书
   - 将所有请求反向代理到 Flask

## 服务器安装依赖

以 Alibaba Cloud Linux 3 / CentOS 系为例：

```bash
sudo dnf install -y nginx ffmpeg
```

Node.js 和 Python 请按你的服务器环境安装。随后：

```bash
cd /var/www/xiyu-lingua-leap
npm install
npm run build

cd backend
uv sync
cp .env.example .env
```

然后修改 `backend/.env`，至少填入：

- `SECRET_KEY`
- `IFLYTEK_APPID`
- `IFLYTEK_API_KEY`
- `IFLYTEK_API_SECRET`

## 启动后端

推荐命令：

```bash
cd /var/www/xiyu-lingua-leap/backend
uv run gunicorn -w 2 -b 127.0.0.1:5000 app:app
```

如果你后续想做成开机自启，建议再配一个 systemd service。

## Nginx 配置示例

证书路径替换成你在阿里云 SSL 控制台下载后的实际路径。

```nginx
server {
    listen 80;
    server_name dayinxisheng.top www.dayinxisheng.top;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name dayinxisheng.top www.dayinxisheng.top;

    ssl_certificate     /etc/nginx/ssl/dayinxisheng.top/fullchain.pem;
    ssl_certificate_key /etc/nginx/ssl/dayinxisheng.top/privkey.pem;

    client_max_body_size 20m;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Port 443;
    }
}
```

改完后检查并重载：

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## 部署后检查清单

先访问：

- `https://dayinxisheng.top`
- `https://dayinxisheng.top/api/health`

健康检查接口应重点确认：

- `database: true`
- `uploads: true`
- `frontendBuild: true`
- `scheme: "https"`

然后再做下面几项手工验证：

1. 打开发音练习页，点击开始录音，确认浏览器能正常弹出麦克风授权。
2. 结束录音后，确认请求能正常发送到 `/api/pronunciation/verify`。
3. 后端若返回“音频转换失败”或提示缺少 `ffmpeg`，说明服务器没装好 `ffmpeg`。
4. 如果页面能打开但录音按钮不可用，优先检查是否真的是 HTTPS，而不是中间某层仍在走 HTTP。

## 需要你在阿里云上特别注意的点

- 讯飞评测速度慢是在线接口本身和网络链路共同决定的，目前不改业务逻辑也能正常部署。
- 如果域名已经备案并签发证书，录音权限的核心前提就基本满足了。
- 这个项目当前更适合单机演示部署；如果后续要承受更高并发，再考虑把 SQLite 换成 MySQL，并把上传文件放对象存储。
