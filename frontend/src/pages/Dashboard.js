import { useState, useEffect } from "react"
import api from "../utils/axios"
import PaperList from "../components/PaperList"
import { getUser } from "../utils/auth"
import { ChevronRight, BookOpen, Calendar, Building2, Home } from "lucide-react"

const Dashboard = () => {
  const [step, setStep] = useState("year") // year | department | subject | resources
  const [selected, setSelected] = useState({ year: null, department: null, subject: null })
  const [options, setOptions] = useState([])
  const [papers, setPapers] = useState([])
  const [notes, setNotes] = useState([])
  const [activeTab, setActiveTab] = useState("papers")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const user = getUser()

  useEffect(() => {
    fetchOptions("year")
  }, [])

  const fetchOptions = async (level, params = {}) => {
    try {
      setLoading(true)
      setError("")
      const query = new URLSearchParams(params).toString()
      const res = await api.get(`/papers/browse${query ? "?" + query : ""}`)
      const data = res.data
      if (level === "year") setOptions(data.years || [])
      else if (level === "department") setOptions(data.departments || [])
      else if (level === "subject") setOptions(data.subjects || [])
    } catch {
      setError("Failed to load options")
    } finally {
      setLoading(false)
    }
  }

  const fetchResources = async (year, department, subject) => {
    try {
      setLoading(true)
      setError("")
      const params = { year, department, subject }
      const [papersRes, notesRes] = await Promise.all([
        api.get("/papers", { params: { ...params, type: "paper" } }),
        api.get("/papers", { params: { ...params, type: "note" } }),
      ])
      setPapers(papersRes.data.papers || [])
      setNotes(notesRes.data.papers || [])
    } catch {
      setError("Failed to load resources")
    } finally {
      setLoading(false)
    }
  }

  const handleYearSelect = async (year) => {
    setSelected({ year, department: null, subject: null })
    setStep("department")
    await fetchOptions("department", { year })
  }

  const handleDepartmentSelect = async (department) => {
    setSelected((s) => ({ ...s, department, subject: null }))
    setStep("subject")
    await fetchOptions("subject", { year: selected.year, department })
  }

  const handleSubjectSelect = async (subject) => {
    setSelected((s) => ({ ...s, subject }))
    setStep("resources")
    await fetchResources(selected.year, selected.department, subject)
  }

  const goTo = async (target) => {
    if (target === "year") {
      setSelected({ year: null, department: null, subject: null })
      setStep("year")
      await fetchOptions("year")
    } else if (target === "department") {
      setSelected((s) => ({ ...s, department: null, subject: null }))
      setStep("department")
      await fetchOptions("department", { year: selected.year })
    } else if (target === "subject") {
      setSelected((s) => ({ ...s, subject: null }))
      setStep("subject")
      await fetchOptions("subject", { year: selected.year, department: selected.department })
    }
  }

  const stepIcons = { year: Calendar, department: Building2, subject: BookOpen }

  const stepTitles = {
    year: "Select Year",
    department: `${selected.year} — Select Department`,
    subject: `${selected.department} — Select Subject`,
    resources: `${selected.subject}`,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-1">Welcome, {user?.name}!</h1>
        <p className="text-gray-500 text-sm">Browse question papers and notes by year, department, and subject</p>
      </div>

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 flex-wrap">
        <button onClick={() => goTo("year")} className="flex items-center gap-1 hover:text-blue-600 transition-colors">
          <Home className="h-4 w-4" /> Home
        </button>
        {selected.year && (
          <>
            <ChevronRight className="h-4 w-4" />
            <button onClick={() => goTo("department")} className="hover:text-blue-600 transition-colors">
              {selected.year}
            </button>
          </>
        )}
        {selected.department && (
          <>
            <ChevronRight className="h-4 w-4" />
            <button onClick={() => goTo("subject")} className="hover:text-blue-600 transition-colors">
              {selected.department}
            </button>
          </>
        )}
        {selected.subject && (
          <>
            <ChevronRight className="h-4 w-4" />
            <span className="text-gray-800 font-medium">{selected.subject}</span>
          </>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex justify-center items-center h-48">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
        </div>
      )}

      {/* Year / Department / Subject Grid */}
      {!loading && step !== "resources" && (
        <div>
          <h2 className="text-lg font-semibold text-gray-700 mb-4">{stepTitles[step]}</h2>
          {options.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <BookOpen className="h-10 w-10 mx-auto mb-3" />
              <p>No data available yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {options.map((option) => {
                const Icon = stepIcons[step] || BookOpen
                return (
                  <button
                    key={option}
                    onClick={() => {
                      if (step === "year") handleYearSelect(option)
                      else if (step === "department") handleDepartmentSelect(option)
                      else handleSubjectSelect(option)
                    }}
                    className="card p-5 text-center hover:shadow-md hover:border-blue-400 border-2 border-transparent transition-all group"
                  >
                    <Icon className="h-8 w-8 mx-auto mb-2 text-blue-500 group-hover:text-blue-600" />
                    <span className="text-sm font-medium text-gray-700 group-hover:text-blue-700 leading-tight block">
                      {option}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Resources View */}
      {!loading && step === "resources" && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-800">{selected.subject}</h2>

          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab("papers")}
              className={`px-6 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "papers"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              📄 Question Papers ({papers.length})
            </button>
            <button
              onClick={() => setActiveTab("notes")}
              className={`px-6 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "notes"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              📝 Notes ({notes.length})
            </button>
          </div>

          <PaperList papers={activeTab === "papers" ? papers : notes} />
        </div>
      )}
    </div>
  )
}

export default Dashboard
