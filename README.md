# 🎨 Motorbike & Bonsai - Frontend Web

Giao diện người dùng hiện đại cho Motorbike E-Commerce.

## 🐳 Chạy bằng Docker (Tiện lợi nhất)
Bạn không cần cài đặt Node.js hay thư viện rườm rà. Chỉ cần dùng Docker.

### Khởi chạy
Mở terminal tại thư mục này và gõ:

```bash
# 1. Build web và truyền link API của bạn vào (Ví dụ API đang chạy tại cổng 5000)
docker build --build-arg VITE_API_URL=http://localhost:5000 -t motorbike-web .

# 2. Chạy web tại http://localhost
docker run -p 80:80 motorbike-web
```

---

## 🚀 Chạy thủ công (Nếu có sẵn Node.js)
1. `npm install --legacy-peer-deps`
2. Tạo file `.env` chứa `VITE_API_URL=http://localhost:5000`
3. `npm run dev`
