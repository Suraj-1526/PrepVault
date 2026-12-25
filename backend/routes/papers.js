const express = require("express")
const { body, validationResult } = require("express-validator")
const Paper = require("../models/Paper")
const User = require("../models/User")
const { auth, adminAuth } = require("../middleware/auth")
const upload = require("../middleware/upload")
const fs = require("fs")
const path = require("path")

const router = express.Router()

// @route   GET /api/papers/browse
// @desc    Get year/department/subject tree for drill-down navigation
// @access  Private
router.get("/browse", auth, async (req, res) => {
  try {
    const { year, department } = req.query

    if (!year) {
      const years = await Paper.distinct("year", { isActive: true })
      return res.json({ success: true, years: years.sort((a, b) => b - a) })
    }

    if (year && !department) {
      const departments = await Paper.distinct("department", {
        isActive: true,
        year: Number.parseInt(year),
      })
      return res.json({ success: true, departments: departments.sort() })
    }

    const subjects = await Paper.distinct("subject", {
      isActive: true,
      year: Number.parseInt(year),
      department,
    })
    return res.json({ success: true, subjects: subjects.sort() })
  } catch (error) {
    console.error("Browse error:", error)
    res.status(500).json({ success: false, message: "Server error" })
  }
})

// @route   GET /api/papers
// @desc    Get all papers with filtering
// @access  Private
router.get("/", auth, async (req, res) => {
  try {
    const { department, year, subject, type, search, page = 1, limit = 50 } = req.query

    // Build query
    const query = { isActive: true }

    if (department) query.department = department
    if (year) query.year = Number.parseInt(year)
    if (subject) query.subject = subject
    if (type) {
      // Papers without the type field stored are treated as "paper" (backward compat)
      if (type === "paper") {
        query.$or = [{ type: "paper" }, { type: { $exists: false } }]
      } else {
        query.type = type
      }
    }
    if (search) query.subject = { $regex: search, $options: "i" }

    const papers = await Paper.find(query)
      .populate("uploadedBy", "name")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await Paper.countDocuments(query)

    res.json({
      success: true,
      papers,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
      },
    })
  } catch (error) {
    console.error("Get papers error:", error)
    res.status(500).json({
      success: false,
      message: "Server error",
    })
  }
})

// @route   GET /api/papers/stats/overview
// @desc    Get papers statistics
// @access  Admin only
router.get("/stats/overview", adminAuth, async (req, res) => {
  try {
    const totalPapers = await Paper.countDocuments({ isActive: true })
    const totalDownloads = await Paper.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, total: { $sum: "$downloadCount" } } },
    ])

    const papersByDepartment = await Paper.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: "$department", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ])

    const recentUploads = await Paper.find({ isActive: true })
      .populate("uploadedBy", "name")
      .sort({ createdAt: -1 })
      .limit(5)

    res.json({
      success: true,
      stats: {
        totalPapers,
        totalDownloads: totalDownloads[0]?.total || 0,
        papersByDepartment,
        recentUploads,
      },
    })
  } catch (error) {
    console.error("Get stats error:", error)
    res.status(500).json({
      success: false,
      message: "Server error",
    })
  }
})

// @route   GET /api/papers/:id
// @desc    Get single paper
// @access  Private
router.get("/:id", auth, async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id).populate("uploadedBy", "name")

    if (!paper || !paper.isActive) {
      return res.status(404).json({
        success: false,
        message: "Paper not found",
      })
    }

    res.json({
      success: true,
      paper,
    })
  } catch (error) {
    console.error("Get paper error:", error)
    res.status(500).json({
      success: false,
      message: "Server error",
    })
  }
})

// @route   POST /api/papers/upload
// @desc    Upload a new paper
// @access  Admin only
router.post(
  "/upload",
  adminAuth,
  upload.single("file"),
  [
    body("subject").notEmpty().withMessage("Subject is required"),
    body("department").notEmpty().withMessage("Department is required"),
    body("year").isInt({ min: 2000 }).withMessage("Valid year is required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        // Delete uploaded file if validation fails
        if (req.file) {
          fs.unlinkSync(req.file.path)
        }
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array(),
        })
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No file uploaded",
        })
      }

      const { subject, department, year, description, tags, type } = req.body

      // Create new paper
      const paper = new Paper({
        subject,
        department,
        year: Number.parseInt(year),
        fileName: req.file.originalname,
        filePath: `/uploads/${req.file.filename}`,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        uploadedBy: req.user._id,
        description,
        tags: tags ? tags.split(",").map((tag) => tag.trim()) : [],
        type: type || "paper",
      })

      await paper.save()

      // Populate uploadedBy field
      await paper.populate("uploadedBy", "name")

      res.status(201).json({
        success: true,
        message: "Paper uploaded successfully",
        paper,
      })
    } catch (error) {
      // Delete uploaded file if database save fails
      if (req.file) {
        fs.unlinkSync(req.file.path)
      }
      console.error("Upload paper error:", error)
      res.status(500).json({
        success: false,
        message: "Server error during upload",
      })
    }
  },
)

// @route   DELETE /api/papers/:id
// @desc    Delete a paper
// @access  Admin only
router.delete("/:id", adminAuth, async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id)

    if (!paper) {
      return res.status(404).json({
        success: false,
        message: "Paper not found",
      })
    }

    // Delete file from filesystem
    const filePath = path.join(__dirname, "..", paper.filePath)
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
    }

    // Delete from database
    await Paper.findByIdAndDelete(req.params.id)

    res.json({
      success: true,
      message: "Paper deleted successfully",
    })
  } catch (error) {
    console.error("Delete paper error:", error)
    res.status(500).json({
      success: false,
      message: "Server error",
    })
  }
})

// @route   POST /api/papers/:id/download
// @desc    Track paper download
// @access  Private
router.post("/:id/download", auth, async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id)

    if (!paper || !paper.isActive) {
      return res.status(404).json({
        success: false,
        message: "Paper not found",
      })
    }

    // Increment download count
    await paper.incrementDownload()

    // Add to user's download history
    const user = await User.findById(req.user._id)
    user.downloadHistory.push({
      paperId: paper._id,
      downloadedAt: new Date(),
    })
    await user.save()

    res.json({
      success: true,
      message: "Download tracked successfully",
      downloadUrl: `${req.protocol}://${req.get("host")}${paper.filePath}`,
    })
  } catch (error) {
    console.error("Download tracking error:", error)
    res.status(500).json({
      success: false,
      message: "Server error",
    })
  }
})

module.exports = router
