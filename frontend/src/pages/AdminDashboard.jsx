import { useState, useEffect } from "react";
import api from "../utils/api";

const AdminDashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState("documents");
  const [documents, setDocuments] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);
  const [faqForm, setFaqForm] = useState({
    question: "",
    answer: "",
    category: "general",
  });
  const [editingFaq, setEditingFaq] = useState(null);

  // 🌙 Sync theme when Dashboard loads
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "light";
    document.documentElement.classList.toggle("dark", savedTheme === "dark");
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await api.get("/documents/list");
      setDocuments(response.data);
    } catch (error) {
      console.error("Error fetching documents:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFAQs = async () => {
    try {
      const response = await api.get("/faq");
      setFaqs(response.data);
    } catch (error) {
      console.error("Error fetching FAQs:", error);
    }
  };

  useEffect(() => {
    fetchDocuments();
    fetchFAQs();
  }, []);

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      setUploading(true);
      await api.post("/documents/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setFile(null);
      fetchDocuments();
      alert("Document uploaded successfully!");
    } catch (e) {
      alert(e.response?.data?.error || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = async (id) => {
    if (!confirm("Delete this document?")) return;

    try {
      await api.delete(`/documents/${id}`);
      fetchDocuments();
    } catch (e) {
      alert("Delete failed");
    }
  };

  const handleTriggerIngestion = async (id) => {
    try {
      await api.post(`/documents/${id}/ingest`);
      alert("Processing started!");
    } catch {
      alert("Ingestion failed");
    }
  };

  const handleCreateFAQ = async (e) => {
    e.preventDefault();

    try {
      if (editingFaq) {
        await api.put(`/faq/${editingFaq._id}`, faqForm);
        setEditingFaq(null);
      } else {
        await api.post("/faq", faqForm);
      }
      setFaqForm({ question: "", answer: "", category: "general" });
      fetchFAQs();
    } catch {
      alert("Operation failed");
    }
  };

  const handleEditFAQ = (faq) => {
    setEditingFaq(faq);
    setFaqForm({
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
    });
  };

  const handleDeleteFAQ = async (id) => {
    if (!confirm("Delete FAQ?")) return;
    try {
      await api.delete(`/faq/${id}`);
      fetchFAQs();
    } catch {
      alert("Delete failed");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">

      {/* HEADER */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">

          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Admin Dashboard
          </h1>

          {/* RIGHT SIDE BUTTONS */}
          <div className="flex items-center space-x-6">

            <span className="text-gray-700 dark:text-gray-300">
              Welcome, {user?.username}
            </span>

            {/* LOGOUT BUTTON */}
            <button
              onClick={onLogout}
              className="px-4 h-10 flex items-center bg-red-600 dark:bg-red-500 
                         text-white rounded-lg hover:bg-red-700 dark:hover:bg-red-600"
            >
              Logout
            </button>

          </div>
        </div>
      </header>

      {/* TABS */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex space-x-4 border-b border-gray-200 dark:border-gray-700 mb-6">
          <button
            onClick={() => setActiveTab("documents")}
            className={`px-4 py-2 font-medium ${
              activeTab === "documents"
                ? "text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400"
                : "text-gray-600 dark:text-gray-400"
            }`}
          >
            Documents
          </button>

          <button
            onClick={() => setActiveTab("faqs")}
            className={`px-4 py-2 font-medium ${
              activeTab === "faqs"
                ? "text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400"
                : "text-gray-600 dark:text-gray-400"
            }`}
          >
            FAQs
          </button>
        </div>

        {/* DOCUMENTS TAB */}
        {activeTab === "documents" && (
          <div className="space-y-6">

            {/* UPLOAD */}
            <div className="bg-white dark:bg-gray-800 dark:text-gray-100 border border-gray-200 dark:border-gray-700 rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Upload Document</h2>

              <form onSubmit={handleFileUpload} className="space-y-4">
                <input
                  type="file"
                  accept=".pdf,.docx"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="block w-full text-sm text-gray-600 dark:text-gray-200"
                />

                <button
                  type="submit"
                  disabled={!file || uploading}
                  className="px-6 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg"
                >
                  {uploading ? "Uploading..." : "Upload"}
                </button>
              </form>
            </div>

            {/* DOCUMENT LIST */}
            <div className="bg-white dark:bg-gray-800 dark:text-gray-100 border border-gray-200 dark:border-gray-700 rounded-lg shadow">

              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold">Uploaded Documents</h2>
              </div>

              {loading ? (
                <div className="p-6 text-center text-gray-500">Loading...</div>
              ) : documents.length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                  No documents uploaded yet
                </div>
              ) : (
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {documents.map((doc) => (
                    <div
                      key={doc._id}
                      className="p-6 flex justify-between items-center"
                    >
                      <div>
                        <h3 className="font-medium">{doc.originalName}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {doc.fileType.toUpperCase()} • {(doc.fileSize / 1024).toFixed(2)} KB •{" "}
                          {doc.chunkCount} chunks • Status: {doc.status}
                        </p>
                      </div>

                      <div className="flex space-x-2">
                        {doc.status !== "completed" && (
                          <button
                            onClick={() => handleTriggerIngestion(doc._id)}
                            className="px-4 py-2 bg-green-600 dark:bg-green-500 text-white rounded-lg"
                          >
                            Process
                          </button>
                        )}

                        <button
                          onClick={() => handleDeleteDocument(doc._id)}
                          className="px-4 py-2 bg-red-600 dark:bg-red-500 text-white rounded-lg"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* FAQ TAB */}
        {activeTab === "faqs" && (
          <div className="space-y-6">

            {/* FORM */}
            <div className="bg-white dark:bg-gray-800 dark:text-gray-100 border border-gray-200 dark:border-gray-700 rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">
                {editingFaq ? "Edit FAQ" : "Create FAQ"}
              </h2>

              <form onSubmit={handleCreateFAQ} className="space-y-4">

                <input
                  type="text"
                  placeholder="Question"
                  value={faqForm.question}
                  onChange={(e) =>
                    setFaqForm({ ...faqForm, question: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-700 rounded-lg"
                />

                <textarea
                  placeholder="Answer"
                  value={faqForm.answer}
                  onChange={(e) =>
                    setFaqForm({ ...faqForm, answer: e.target.value })
                  }
                  rows="4"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-700 rounded-lg"
                />

                <input
                  type="text"
                  placeholder="Category"
                  value={faqForm.category}
                  onChange={(e) =>
                    setFaqForm({ ...faqForm, category: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-700 rounded-lg"
                />

                <div className="flex space-x-2">
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg"
                  >
                    {editingFaq ? "Update" : "Create"}
                  </button>

                  {editingFaq && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingFaq(null);
                        setFaqForm({
                          question: "",
                          answer: "",
                          category: "general",
                        });
                      }}
                      className="px-6 py-2 bg-gray-600 dark:bg-gray-500 text-white rounded-lg"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* FAQ LIST */}
            <div className="bg-white dark:bg-gray-800 dark:text-gray-100 border border-gray-200 dark:border-gray-700 rounded-lg shadow">

              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold">FAQs</h2>
              </div>

              {faqs.length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                  No FAQs created yet
                </div>
              ) : (
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {faqs.map((faq) => (
                    <div key={faq._id} className="p-6">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-medium">{faq.question}</h3>
                          <p className="text-gray-600 dark:text-gray-300">
                            {faq.answer}
                          </p>
                          <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">
                            {faq.category}
                          </span>
                        </div>

                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEditFAQ(faq)}
                            className="px-3 py-1 bg-blue-600 dark:bg-blue-500 text-white rounded text-sm"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDeleteFAQ(faq._id)}
                            className="px-3 py-1 bg-red-600 dark:bg-red-500 text-white rounded text-sm"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
