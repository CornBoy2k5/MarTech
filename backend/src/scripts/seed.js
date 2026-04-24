require("dotenv").config();
const mongoose = require("mongoose");

const User = require("../models/user.model");
const Campaign = require("../models/campaign.model");
const CampaignCreatorProgress = require("../models/campaignCreatorProgress.model");
const Message = require("../models/message.model");
const Notification = require("../models/notification.model");

async function connect() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is required in .env");
  }

  await mongoose.connect(mongoUri);
}

async function seed() {
  // Default behavior resets existing data so relationship IDs are always consistent.
  await Promise.all([
    Notification.deleteMany({}),
    Message.deleteMany({}),
    CampaignCreatorProgress.deleteMany({}),
    Campaign.deleteMany({}),
    User.deleteMany({}),
  ]);

  const [brand, creatorA, creatorB, creatorC] = await User.create([
    {
      name: "Glow Cosmetics",
      email: "brand.glow@example.com",
      password: "12345678",
      role: "brand",
      bio: "Beauty brand focused on skincare campaigns.",
      avatarUrl: "https://example.com/brand-glow.png",
    },
    {
      name: "Linh Review",
      email: "creator.linh@example.com",
      password: "12345678",
      role: "creator",
      bio: "Short-form beauty creator.",
      avatarUrl: "https://example.com/creator-linh.png",
    },
    {
      name: "Nam Story",
      email: "creator.nam@example.com",
      password: "12345678",
      role: "creator",
      bio: "Lifestyle and storytelling content creator.",
      avatarUrl: "https://example.com/creator-nam.png",
    },
    {
      name: "Trang Studio",
      email: "creator.trang@example.com",
      password: "12345678",
      role: "creator",
      bio: "Creative production and behind-the-scenes content.",
      avatarUrl: "https://example.com/creator-trang.png",
    },
  ]);

  const now = new Date();
  const twoDaysAgo = new Date(now);
  twoDaysAgo.setDate(now.getDate() - 2);

  const sevenDaysLater = new Date(now);
  sevenDaysLater.setDate(now.getDate() + 7);

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  const nextMonth = new Date(now);
  nextMonth.setMonth(now.getMonth() + 1);

  const [campaignA, campaignB] = await Campaign.create([
    {
      brandId: brand._id,
      name: "Summer Glow Launch",
      description: "Promote new summer skincare set.",
      budget: 120000000,
      startDate: twoDaysAgo,
      endDate: sevenDaysLater,
      status: "running",
    },
    {
      brandId: brand._id,
      name: "Daily Routine Challenge",
      description: "Creator challenge for 30-day skincare routine.",
      budget: 80000000,
      startDate: yesterday,
      endDate: nextMonth,
      status: "pending",
    },
  ]);

  await CampaignCreatorProgress.create([
    {
      campaignId: campaignA._id,
      creatorId: creatorA._id,
      progressStatus: "submitted_for_review",
      note: "Draft video submitted.",
      updatedBy: brand._id,
    },
    {
      campaignId: campaignA._id,
      creatorId: creatorB._id,
      progressStatus: "content_in_progress",
      note: "Shooting this week.",
      updatedBy: creatorB._id,
    },
    {
      campaignId: campaignB._id,
      creatorId: creatorC._id,
      progressStatus: "content_in_progress",
      note: "Researching concept.",
      updatedBy: creatorC._id,
    },
  ]);

  const [message1, message2] = await Message.create([
    {
      campaignId: campaignA._id,
      senderId: brand._id,
      receiverId: creatorA._id,
      content: "Can you send a revised hook for the first 3 seconds?",
    },
    {
      campaignId: campaignA._id,
      senderId: creatorA._id,
      receiverId: brand._id,
      content: "Sure, I will update and send by tonight.",
    },
  ]);

  await Notification.create([
    {
      userId: creatorA._id,
      campaignId: campaignA._id,
      type: "message",
      content: "You have a new message from Glow Cosmetics",
      metadata: {
        senderId: brand._id,
        messageId: message1._id,
      },
    },
    {
      userId: brand._id,
      campaignId: campaignA._id,
      type: "message",
      content: "You have a new message from Linh Review",
      metadata: {
        senderId: creatorA._id,
        messageId: message2._id,
      },
    },
    {
      userId: creatorB._id,
      campaignId: campaignA._id,
      type: "campaign_status",
      content: "Campaign Summer Glow Launch status changed to running",
      metadata: {
        status: "running",
        updatedBy: brand._id,
      },
    },
  ]);

  console.log("Seed completed successfully");
  console.log({
    brandId: String(brand._id),
    creatorIds: [String(creatorA._id), String(creatorB._id), String(creatorC._id)],
    campaignIds: [String(campaignA._id), String(campaignB._id)],
    testPassword: "12345678",
  });
}

(async () => {
  try {
    await connect();
    await seed();
    await mongoose.connection.close();
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
    if (mongoose.connection.readyState) {
      await mongoose.connection.close();
    }
  }
})();
