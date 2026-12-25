"use client"

import { Download, Calendar, BookOpen, Trash2 } from "lucide-react"

const PaperList = ({ papers, onDelete, showDeleteButton = false }) => {
  const handleDownload = (paper) => {
    // Create download link
    const link = document.createElement("a")
    link.href = `http://localhost:5000${paper.filePath}`
    link.download = paper.fileName
    link.target = "_blank"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (!papers || papers.length === 0) {
    return (
      <div className="text-center py-12">
        <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 text-lg">No question papers found</p>
        <p className="text-gray-400 text-sm">Try adjusting your search criteria</p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {papers.map((paper) => (
        <div key={paper._id} className="card p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">{paper.subject}</h3>
              <div className="flex items-center text-sm text-gray-600 mb-1">
                <Calendar className="h-4 w-4 mr-1" />
                <span>Year: {paper.year}</span>
              </div>
              <div className="text-sm text-gray-600">
                <span className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                  {paper.department}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button onClick={() => handleDownload(paper)} className="btn-primary text-sm">
              <Download className="h-4 w-4 mr-2" />
              <span>Download</span>
            </button>

            {showDeleteButton && onDelete && (
              <button
                onClick={() => onDelete(paper._id)}
                className="flex items-center space-x-1 text-red-600 hover:text-red-700 p-2 rounded-md transition-colors"
                title="Delete Paper"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="mt-3 pt-3 border-t border-gray-200">
            <p className="text-xs text-gray-500">Uploaded: {new Date(paper.uploadDate).toLocaleDateString()}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

export default PaperList
