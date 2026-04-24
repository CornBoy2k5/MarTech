const mongoose = require("mongoose");

const campaignSchema = new mongoose.Schema(
  {
    brandId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      maxlength: 5000,
    },
    budget: {
      type: Number,
      required: true,
      min: 0,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "running", "completed"],
      default: "pending",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

campaignSchema.index({ brandId: 1, status: 1 });

module.exports = mongoose.model("Campaign", campaignSchema);
