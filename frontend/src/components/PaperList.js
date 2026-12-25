import { Download, Calendar, BookOpen, Trash2, FileText } from "lucide-react"

const PaperList = ({ papers, onDelete, showDeleteButton = false }) => {
  const handleDownload = (paper) => {
    const link = document.createElement("a")
    link.href = `${process.env.REACT_APP_API_URL?.replace("/api", "") || "http://localhost:5000"}${paper.filePath}`
    link.download = paper.fileName
    link.target = "_blank"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (!papers || papers.length === 0) {
    return (
      <div className="text-center py-16">
        <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 text-lg">Nothing here yet</p>
        <p className="text-gray-400 text-sm">No files have been uploaded for this selection</p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {papers.map((paper) => (
        <div key={paper._id} className="card p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              {/* Type badge */}
              <span
                className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full mb-2 ${
                  paper.type === "note"
                    ? "bg-green-100 text-green-700"
                    : "bg-blue-100 text-blue-700"
                }`}
              >
                {paper.type === "note" ? (
                  <><FileText className="h-3 w-3" /> Notes</>
                ) : (
                  <><BookOpen className="h-3 w-3" /> Question Paper</>
                )}
              </span>
              <h3 className="text-base font-semibold text-gray-800 mb-1">{paper.subject}</h3>
              <div className="flex items-center text-sm text-gray-500 gap-3">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> {paper.year}
                </span>
                <span className="inline-block bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs">
                  {paper.department}
                </span>
              </div>
            </div>
          </div>

          {paper.description && (
            <p className="text-xs text-gray-500 mb-3 line-clamp-2">{paper.description}</p>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
            <button onClick={() => handleDownload(paper)} className="btn-primary text-sm py-1.5">
              <Download className="h-4 w-4 mr-1" />
              Download
            </button>

            {showDeleteButton && onDelete && (
              <button
                onClick={() => onDelete(paper._id)}
                className="text-red-500 hover:text-red-700 p-1.5 rounded transition-colors"
                title="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>

          <p className="text-xs text-gray-400 mt-2">
            Uploaded {new Date(paper.createdAt).toLocaleDateString()}
          </p>
        </div>
      ))}
    </div>
  )
}

export default PaperList
