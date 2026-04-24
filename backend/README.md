# Influencer Platform Backend

Backend for connecting Brand and Creator with campaign management, realtime chat, and notifications.

## 1. Database Schema (MongoDB + Mongoose)

### User
- `_id`: ObjectId
- `name`: String (required)
- `email`: String (required, unique)
- `password`: String (required, hashed by bcrypt)
- `role`: Enum (`brand`, `creator`)
- `avatarUrl`: String
- `bio`: String
- `createdAt`, `updatedAt`

### Campaign
- `_id`: ObjectId
- `brandId`: ObjectId -> `User._id` (role = `brand`)
- `name`: String (required)
- `description`: String
- `budget`: Number (required)
- `startDate`: Date (required)
- `endDate`: Date (required)
- `status`: Enum (`pending`, `running`, `completed`)
- `createdAt`, `updatedAt`

### CampaignCreatorProgress
- `_id`: ObjectId
- `campaignId`: ObjectId -> `Campaign._id`
- `creatorId`: ObjectId -> `User._id` (role = `creator`)
- `progressStatus`: Enum (`content_in_progress`, `submitted_for_review`, `approved`, `completed`)
- `note`: String
- `updatedBy`: ObjectId -> `User._id`
- `createdAt`, `updatedAt`
- Unique key: (`campaignId`, `creatorId`)

### Message
- `_id`: ObjectId
- `campaignId`: ObjectId -> `Campaign._id`
- `senderId`: ObjectId -> `User._id`
- `receiverId`: ObjectId -> `User._id`
- `content`: String
- `readAt`: Date | null
- `createdAt`, `updatedAt`

### Notification
- `_id`: ObjectId
- `userId`: ObjectId -> `User._id` (receiver)
- `campaignId`: ObjectId -> `Campaign._id`
- `type`: Enum (`message`, `campaign_status`, `progress_update`)
- `content`: String
- `metadata`: Mixed JSON
- `isRead`: Boolean
- `readAt`: Date | null
- `createdAt`, `updatedAt`

## 2. Relationships

- 1 Brand (`User.role = brand`) -> N Campaigns (`Campaign.brandId`)
- 1 Campaign -> N Creator progress records (`CampaignCreatorProgress.campaignId`)
- 1 Creator -> N progress records across campaigns (`CampaignCreatorProgress.creatorId`)
- 1 Campaign -> N Messages (`Message.campaignId`)
- 1 User -> N Notifications (`Notification.userId`)
- All business entities for chat/progress are tied to `campaignId`

## 3. Folder Structure (Controller-Service pattern)

```text
backend/
  src/
    app.js
    server.js
    index.js
    config/
      database.js
    controllers/
      user.controller.js
      campaign.controller.js
      message.controller.js
      notification.controller.js
    middlewares/
      asyncHandler.js
      errorHandler.js
    models/
      user.model.js
      campaign.model.js
      campaignCreatorProgress.model.js
      message.model.js
      notification.model.js
    routes/
      user.routes.js
      campaign.routes.js
      message.routes.js
      notification.routes.js
    services/
      user.service.js
      campaign.service.js
      message.service.js
      notification.service.js
    sockets/
      index.js
    utils/
      httpError.js
```

## 4. Realtime Flow with Socket.io

### Event flow
1. User A emits `message:send`
2. Backend validates participants by `campaignId`
3. Backend saves `Message`
4. Backend creates `Notification` for User B
5. Backend emits:
   - `message:new` to room `user:{receiverId}`
   - `notification:new` to room `user:{receiverId}`
   - `campaign:message` to room `campaign:{campaignId}`

### Basic client events
- Connect socket with `handshake.auth.token = Bearer JWT`
- `campaign:join` with `{ campaignId }` to join campaign room
- `message:send` for sending a message

## 5. RESTful API Endpoints

### Health
- `GET /api/health`: Check API status

### Auth (JWT)
- `POST /api/auth/register`: Register new user
- `POST /api/auth/login`: Login and receive JWT token
- `POST /api/auth/refresh`: Refresh access token via `httpOnly` cookie
- `POST /api/auth/logout`: Clear refresh token cookie
- `GET /api/auth/me`: Get current user from token

### Users
- `POST /api/users`: Create user (Brand or Creator)
- `GET /api/users?role=brand|creator`: Get users, optional filter by role

### Campaigns
- `POST /api/campaigns`: Create campaign
- `GET /api/campaigns?brandId=&status=`: List campaigns with filters
- `PATCH /api/campaigns/:campaignId/status`: Update campaign status (`pending|running|completed`)
- `POST /api/campaigns/auto-transition`: Auto transition status by date rules
- `GET /api/campaigns/:campaignId/progress`: List creator progress in campaign
- `PUT /api/campaigns/:campaignId/creators/:creatorId/progress`: Create/update creator progress

### Messages
- `POST /api/messages`: Send message (also creates notification and emits realtime)
- `GET /api/messages/campaign/:campaignId?limit=50`: Get latest messages by campaign

### Notifications
- `GET /api/notifications/users/:userId`: List notifications by user
- `PATCH /api/notifications/:notificationId/read`: Mark notification as read

## 6. Campaign Status Transition Logic

- Manual: `PATCH /api/campaigns/:campaignId/status`
- Automatic: `POST /api/campaigns/auto-transition`
  - `pending -> running` if `startDate <= now <= endDate`
  - `pending|running -> completed` if `endDate < now`

## 7. Run Project

1. Configure `.env` in `backend/`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/influencer_platform
CORS_ORIGIN=http://localhost:5173
JWT_SECRET=change_this_secret_in_production
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=change_this_refresh_secret_in_production
JWT_REFRESH_EXPIRES_IN=30d
```

Luu y:
- Backend dang gui refresh token bang cookie `httpOnly` (`refresh_token`), frontend can `credentials: include` khi goi API.
- De cookie hoat dong dung, `CORS_ORIGIN` phai trung voi domain frontend.

2. Start development server:

```bash
npm run dev
```

## 8. Seed Du Lieu Mau Len MongoDB

Chay lenh sau de ghi du lieu mau vao MongoDB:

```bash
npm run seed
```

Script seed se thuc hien:
- Xoa du lieu cu trong cac collection: `users`, `campaigns`, `campaigncreatorprogresses`, `messages`, `notifications`
- Tao du lieu mau gom: 1 brand, 3 creator, 2 campaign, tien do creator, tin nhan chat va thong bao
- In ra cac ID da tao de ban test API ngay

Vi tri script seed:
- `src/scripts/seed.js`
