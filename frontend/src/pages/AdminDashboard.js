"use client"

import { useState, useEffect } from "react"
import api from "../utils/axios"
import PaperList from "../components/PaperList"
import { getUser } from "../utils/auth"
import { Upload, Plus, Shield, AlertCircle } from "lucide-react"

const AdminDashboard = () => {
  const [papers, setPapers] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [uploadForm, setUploadForm] = useState({
    subject: "",
    department: "",
    year: "",
    type: "paper",
    file: null,
  })

  const user = getUser()
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 10 }, (_, i) => currentYear - i)

  const departments = [
    "Computer Science",
    "Information Technology",
    "Electronics",
    "Mechanical",
    "Civil",
    "Electrical",
    "Chemical",
    "Biotechnology",
  ]

  useEffect(() => {
    fetchPapers()
  }, [])

  const fetchPapers = async () => {
    try {
      setLoading(true)
      const response = await api.get("/papers")
      setPapers(response.data.papers || [])
    } catch (error) {
      setError("Failed to fetch papers")
      console.error("Error fetching papers:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    if (e.target.name === "file") {
      setUploadForm({
        ...uploadForm,
        file: e.target.files[0],
      })
    } else {
      setUploadForm({
        ...uploadForm,
        [e.target.name]: e.target.value,
      })
    }
    setError("")
    setSuccess("")
  }

  const handleUpload = async (e) => {
    e.preventDefault()

    if (!uploadForm.file) {
      setError("Please select a file to upload")
      return
    }

    const formData = new FormData()
    formData.append("file", uploadForm.file)
    formData.append("subject", uploadForm.subject)
    formData.append("department", uploadForm.department)
    formData.append("year", uploadForm.year)
    formData.append("type", uploadForm.type)

    try {
      setUploading(true)
      setError("")

      const response = await api.post("/papers/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })

      if (response.data.success) {
        setSuccess("Paper uploaded successfully!")
        setUploadForm({
          subject: "",
          department: "",
          year: "",
          type: "paper",
          file: null,
        })
        // Reset file input
        document.getElementById("file-input").value = ""
        fetchPapers()
      }
    } catch (error) {
      setError(error.response?.data?.message || "Upload failed")
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (paperId) => {
    if (!window.confirm("Are you sure you want to delete this paper?")) {
      return
    }

    try {
      const response = await api.delete(`/papers/${paperId}`)

      if (response.data.success) {
        setSuccess("Paper deleted successfully!")
        fetchPapers()
      }
    } catch (error) {
      setError(error.response?.data?.message || "Delete failed")
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center mb-2">
          <Shield className="h-8 w-8 text-blue-600 mr-2" />
          <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
        </div>
        <p className="text-gray-600">Welcome, {user?.name}! Manage question papers and uploads.</p>
      </div>

      {/* Upload Form */}
      <div className="card p-6">
        <div className="flex items-center mb-4">
          <Upload className="h-5 w-5 text-gray-600 mr-2" />
          <h2 className="text-lg font-semibold text-gray-800">Upload New Paper</h2>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 flex items-center">
            <AlertCircle className="h-4 w-4 mr-2" />
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">{success}</div>
        )}

        <form onSubmit={handleUpload} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
              <select name="type" value={uploadForm.type} onChange={handleInputChange} className="input-field" required>
                <option value="paper">📄 Question Paper</option>
                <option value="note">📝 Notes</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
              <input
                type="text"
                name="subject"
                value={uploadForm.subject}
                onChange={handleInputChange}
                className="input-field"
                placeholder="e.g., Data Structures"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
              <select
                name="department"
                value={uploadForm.department}
                onChange={handleInputChange}
                className="input-field"
                required
              >
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
              <select name="year" value={uploadForm.year} onChange={handleInputChange} className="input-field" required>
                <option value="">Select Year</option>
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">PDF File</label>
            <input
              type="file"
              id="file-input"
              name="file"
              onChange={handleInputChange}
              className="input-field"
              accept=".pdf"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Only PDF files are allowed. Maximum size: 10MB</p>
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="h-4 w-4 mr-2" />
            <span>{uploading ? "Uploading..." : "Upload Paper"}</span>
          </button>
        </form>
      </div>

      {/* Papers Management */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Manage Papers ({papers.length} total)</h2>

        <PaperList papers={papers} onDelete={handleDelete} showDeleteButton={true} />
      </div>
    </div>
  )
}

export default AdminDashboard
