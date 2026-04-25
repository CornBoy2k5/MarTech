# Influencer Platform - Huong Dan Su Dung

Tai lieu nay huong dan chay du an Influencer Platform (backend + frontend) tren local va luong su dung chinh cho Brand/Creator.

## 1. Tong Quan

- Frontend: React + Vite
- Backend: Node.js + Express + MongoDB
- Auth: JWT access token + refresh token (httpOnly cookie)
- Realtime: Socket.IO cho chat

## 2. Yeu Cau He Thong

- Node.js 18+
- npm 9+
- MongoDB (local hoac MongoDB Atlas)

## 3. Cau Truc Thu Muc

```text
influencer-platform/
  backend/
  frontend/
```

## 4. Cai Dat Backend

Tu thu muc goc du an:

```bash
cd backend
npm install
```

Tao file `backend/.env` voi noi dung toi thieu:

```env
MONGODB_URI=mongodb+srv://jan123444:jan123444@cluster0.wjzifq9.mongodb.net/influencer_platform?retryWrites=true&w=majority&appName=Cluster0
PORT=5000
CORS_ORIGIN=http://localhost:5173
JWT_SECRET=change_this_secret_in_production
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=change_this_refresh_secret_in_production
JWT_REFRESH_EXPIRES_IN=30d

Chay backend:

```bash
npm run dev
```

Seed du lieu mau (tuy chon):

```bash
npm run seed
```

Tai khoan mau sau khi seed:

- Brand: `brand.glow@example.com` / `12345678`
- Creator: `creator.linh@example.com` / `12345678`

## 5. Cai Dat Frontend

Mo terminal moi tu thu muc goc du an:

```bash
cd frontend
npm install
```

Tao file `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Chay frontend:

```bash
npm run dev
```

Truy cap: `http://localhost:5173`

## 6. Cac Script Quan Trong

Trong `backend/`:

- `npm run dev`: chay server development
- `npm run seed`: seed du lieu mau

Trong `frontend/`:

- `npm run dev`: chay UI development
- `npm run build`: build production
- `npm run preview`: preview ban build

## 7. Huong Dan Su Dung Nhanh

1. Login bang tai khoan Brand.
2. Vao Dashboard va tao campaign moi.
3. Chon campaign de cap nhat status.
4. Cap nhat progress cho creator trong campaign.
5. Dang xuat va login bang tai khoan Creator.
6. Creator xem campaign, progress, chat, notifications.

## 8. Auth Va Session

- Frontend luu access token de gui Bearer token.
- Neu access token het han, frontend tu goi `/auth/refresh` va retry request.
- Refresh token luu trong cookie `httpOnly` (browser tu gui kem request khi `credentials: include`).
- Logout se goi `/auth/logout` de xoa refresh cookie.

## 9. Cac Loi Thuong Gap

1. Frontend bao loi CORS
	Kiem tra `CORS_ORIGIN` trong `backend/.env` phai dung voi domain frontend.

2. Login duoc nhung refresh that bai
	Dam bao backend da bat `cookie-parser`, CORS credentials, va frontend dang gui `credentials: include`.

3. Khong tao duoc campaign
	Tai khoan phai co role `brand` va backend phai dang chay.

4. Port 5000 da duoc su dung
	Tat process dang chiem port hoac doi `PORT` trong `backend/.env` va cap nhat `VITE_API_BASE_URL`.

## 10. Build Va Deploy

Build frontend:

```bash
cd frontend
npm run build
```

Luu y khi deploy:

- Dat bien moi truong backend/frontend dung domain production.
- Backend phai cho phep CORS tu domain frontend production.
- Cookie refresh trong production nen dung `secure: true` va `sameSite` phu hop.

## 11. Kiem Tra Nhanh Sau Khi Setup

1. Backend chay khong loi.
2. Frontend chay va vao duoc trang login.
3. Login Brand thanh cong.
4. Tao campaign thanh cong va campaign hien trong danh sach.
5. Logout, login Creator, xem duoc campaign.
