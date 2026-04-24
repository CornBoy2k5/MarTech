const mongoose = require("mongoose");

const campaignCreatorProgressSchema = new mongoose.Schema(
  {
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Campaign",
      required: true,
      index: true,
    },
    creatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    progressStatus: {
      type: String,
      enum: [
        "content_in_progress",
        "submitted_for_review",
        "approved",
        "completed",
      ],
      default: "content_in_progress",
      index: true,
    },
    note: {
      type: String,
      default: "",
      maxlength: 3000,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

campaignCreatorProgressSchema.index({ campaignId: 1, creatorId: 1 }, { unique: true });

module.exports = mongoose.model(
  "CampaignCreatorProgress",
  campaignCreatorProgressSchema
);
