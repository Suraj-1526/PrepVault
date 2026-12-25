const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")
require("dotenv").config()

const User = require("../models/User")
const Paper = require("../models/Paper")

const seedDatabase = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/question-paper-portal")
    console.log("Connected to MongoDB")

    // Clear existing data
    await User.deleteMany({})
    await Paper.deleteMany({})
    console.log("Cleared existing data")

    // Create admin user
    const adminUser = new User({
      id: "admin",
      name: "System Administrator",
      department: "Computer Science",
      password: "admin123",
      role: "admin",
    })
    await adminUser.save()

    // Create sample students
    const students = [
      {
        id: "CS001",
        name: "John Doe",
        department: "Computer Science",
        password: "password123",
        role: "student",
      },
      {
        id: "IT001",
        name: "Jane Smith",
        department: "Information Technology",
        password: "password123",
        role: "student",
      },
      {
        id: "EC001",
        name: "Mike Johnson",
        department: "Electronics",
        password: "password123",
        role: "student",
      },
    ]

    for (const studentData of students) {
      const student = new User(studentData)
      await student.save()
    }

    // Create sample papers
    const papers = [
      {
        subject: "Data Structures and Algorithms",
        department: "Computer Science",
        year: 2023,
        fileName: "dsa-2023.pdf",
        filePath: "/uploads/sample-dsa-2023.pdf",
        fileSize: 1024000,
        mimeType: "application/pdf",
        uploadedBy: adminUser._id,
        description: "Comprehensive question paper covering all DSA topics",
      },
      {
        subject: "Database Management Systems",
        department: "Computer Science",
        year: 2023,
        fileName: "dbms-2023.pdf",
        filePath: "/uploads/sample-dbms-2023.pdf",
        fileSize: 856000,
        mimeType: "application/pdf",
        uploadedBy: adminUser._id,
        description: "DBMS question paper with SQL queries and theory",
      },
      {
        subject: "Digital Electronics",
        department: "Electronics",
        year: 2022,
        fileName: "digital-electronics-2022.pdf",
        filePath: "/uploads/sample-digital-2022.pdf",
        fileSize: 945000,
        mimeType: "application/pdf",
        uploadedBy: adminUser._id,
        description: "Digital electronics fundamentals and applications",
      },
      {
        subject: "Web Development",
        department: "Information Technology",
        year: 2023,
        fileName: "web-dev-2023.pdf",
        filePath: "/uploads/sample-webdev-2023.pdf",
        fileSize: 1200000,
        mimeType: "application/pdf",
        uploadedBy: adminUser._id,
        description: "Full-stack web development question paper",
      },
      {
        subject: "Machine Learning",
        department: "Computer Science",
        year: 2023,
        fileName: "ml-2023.pdf",
        filePath: "/uploads/sample-ml-2023.pdf",
        fileSize: 1100000,
        mimeType: "application/pdf",
        uploadedBy: adminUser._id,
        description: "Machine learning algorithms and applications",
      },
    ]

    for (const paperData of papers) {
      const paper = new Paper(paperData)
      await paper.save()
    }

    console.log("✅ Database seeded successfully!")
    console.log("📊 Created:")
    console.log("   - 1 Admin user (admin/admin123)")
    console.log("   - 3 Student users")
    console.log("   - 5 Sample papers")
    console.log("")
    console.log("🔐 Login credentials:")
    console.log("   Admin: admin / admin123")
    console.log("   Student: CS001 / password123")

    process.exit(0)
  } catch (error) {
    console.error("❌ Error seeding database:", error)
    process.exit(1)
  }
}

seedDatabase()
