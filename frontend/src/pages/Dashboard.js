"use client"

import { useState, useEffect } from "react"
import api from "../utils/axios"
import PaperList from "../components/PaperList"
import { getUser } from "../utils/auth"
import { Search, Filter, BookOpen } from "lucide-react"

const Dashboard = () => {
  const [papers, setPapers] = useState([])
  const [filteredPapers, setFilteredPapers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [filters, setFilters] = useState({
    department: "",
    year: "",
    search: "",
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

  useEffect(() => {
    filterPapers()
  }, [papers, filters])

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

  const filterPapers = () => {
    let filtered = [...papers]

    // Filter by department
    if (filters.department) {
      filtered = filtered.filter((paper) => paper.department.toLowerCase() === filters.department.toLowerCase())
    }

    // Filter by year
    if (filters.year) {
      filtered = filtered.filter((paper) => paper.year.toString() === filters.year)
    }

    // Filter by search term (subject)
    if (filters.search) {
      filtered = filtered.filter((paper) => paper.subject.toLowerCase().includes(filters.search.toLowerCase()))
    }

    setFilteredPapers(filtered)
  }

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    })
  }

  const clearFilters = () => {
    setFilters({
      department: "",
      year: "",
      search: "",
    })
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
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome, {user?.name}!</h1>
        <p className="text-gray-600">Browse and download question papers from your department</p>
      </div>

      {/* Filters */}
      <div className="card p-6">
        <div className="flex items-center mb-4">
          <Filter className="h-5 w-5 text-gray-600 mr-2" />
          <h2 className="text-lg font-semibold text-gray-800">Filters</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search by subject..."
              className="input-field pl-10"
            />
          </div>

          {/* Department Filter */}
          <select name="department" value={filters.department} onChange={handleFilterChange} className="input-field">
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          {/* Year Filter */}
          <select name="year" value={filters.year} onChange={handleFilterChange} className="input-field">
            <option value="">All Years</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>

          {/* Clear Filters */}
          <button onClick={clearFilters} className="btn-secondary">
            Clear Filters
          </button>
        </div>
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <div className="flex items-center text-gray-600">
          <BookOpen className="h-5 w-5 mr-2" />
          <span>
            Showing {filteredPapers.length} of {papers.length} papers
          </span>
        </div>
      </div>

      {/* Error Message */}
      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>}

      {/* Papers List */}
      <PaperList papers={filteredPapers} />
    </div>
  )
}

export default Dashboard
