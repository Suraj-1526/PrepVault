const mongoose = require("mongoose")

const paperSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      required: [true, "Subject is required"],
      trim: true,
      maxlength: [200, "Subject cannot exceed 200 characters"],
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      enum: [
        "Computer Science",
        "Information Technology",
        "Electronics",
        "Mechanical",
        "Civil",
        "Electrical",
        "Chemical",
        "Biotechnology",
      ],
    },
    year: {
      type: Number,
      required: [true, "Year is required"],
      min: [2000, "Year must be after 2000"],
      max: [new Date().getFullYear() + 1, "Year cannot be in the future"],
    },
    fileName: {
      type: String,
      required: [true, "File name is required"],
    },
    filePath: {
      type: String,
      required: [true, "File path is required"],
    },
    fileSize: {
      type: Number,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
      validate: {
        validator: (v) => v === "application/pdf",
        message: "Only PDF files are allowed",
      },
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    downloadCount: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    description: {
      type: String,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    type: {
      type: String,
      enum: ["paper", "note"],
      default: "paper",
      required: true,
    },
  },
  {
    timestamps: true,
  },
)

// Index for better search performance
paperSchema.index({ subject: "text", department: 1, year: 1 })
paperSchema.index({ department: 1, year: -1 })
paperSchema.index({ uploadedBy: 1 })

// Virtual for upload date formatting
paperSchema.virtual("uploadDate").get(function () {
  return this.createdAt
})

// Increment download count
paperSchema.methods.incrementDownload = function () {
  this.downloadCount += 1
  return this.save()
}

module.exports = mongoose.model("Paper", paperSchema)
