import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import {
  FaArrowLeft,
  FaBook,
  FaFileAlt,
  FaPlus,
  FaLock,
  FaUnlock,
} from "react-icons/fa";
import { authStorage } from "../../services/authStorage";
import { getApiErrorMessage as getErrorMessage } from "../../utils/errorMessages";
import DashboardPageShell, {
  DashboardCard,
} from "../layout/DashboardPageShell";

const FHOST =
  process.env.REACT_APP_API_URL ||
  "https://studybuddy-backend-6vya.onrender.com";

/* ---------- Helpers ---------- */
const formatKES = (value) => {
  if (value == null || value === "") return "KES 0";
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return value;
  return `KES ${numeric.toLocaleString("en-KE")}`;
};

/* ---------- Component ---------- */
const CourseDetails = ({ course, onBack, userInfo }) => {
  const [activeTab, setActiveTab] = useState("overview");
  const [topics, setTopics] = useState([]);
  const [subtopics, setSubtopics] = useState([]);
  const [revisionMaterials, setRevisionMaterials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [modalType, setModalType] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    order: 1,
    is_locked: false,
    topic: "",
    file: "",
  });

  /* ---------- Fetchers ---------- */
  const fetchTopics = useCallback(async () => {
    setLoading(true);
    try {
      const token = authStorage.getAccessToken();
      const res = await axios.get(`${FHOST}/api/topics/`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        params: { course: course.id },
      });
      setTopics(res.data?.results || []);
    } catch (err) {
      console.error("Error fetching topics:", err);
      setErrorMessage(getErrorMessage(err, "Failed to load topics."));
    } finally {
      setLoading(false);
    }
  }, [course.id]);

  const fetchSubtopics = useCallback(async () => {
    setLoading(true);
    try {
      const token = authStorage.getAccessToken();
      const res = await axios.get(`${FHOST}/api/subtopics/`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      const courseSubtopics = (res.data?.results || []).filter((sub) =>
        topics.some((t) => t.id === sub.topic),
      );
      setSubtopics(courseSubtopics);
    } catch (err) {
      console.error("Error fetching subtopics:", err);
      setErrorMessage(getErrorMessage(err, "Failed to load subtopics."));
    } finally {
      setLoading(false);
    }
  }, [topics]);

  const fetchRevisionMaterials = useCallback(async () => {
    setLoading(true);
    try {
      const token = authStorage.getAccessToken();
      const res = await axios.get(`${FHOST}/api/revision-materials/`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        params: { course: course.id },
      });
      setRevisionMaterials(res.data?.results || []);
    } catch (err) {
      console.error("Error fetching revision materials:", err);
      setErrorMessage(getErrorMessage(err, "Failed to load materials."));
    } finally {
      setLoading(false);
    }
  }, [course.id]);

  useEffect(() => {
    if (activeTab === "topics") fetchTopics();
    else if (activeTab === "subtopics") fetchSubtopics();
    else if (activeTab === "materials") fetchRevisionMaterials();
  }, [activeTab, fetchTopics, fetchSubtopics, fetchRevisionMaterials]);

  /* ---------- Create ---------- */
  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");
    try {
      const token = authStorage.getAccessToken();
      let payload = {};
      let url = "";

      if (modalType === "topic") {
        payload = {
          course: course.id,
          title: formData.title,
          description: formData.description,
          order: formData.order,
          is_locked: formData.is_locked,
        };
        url = `${FHOST}/api/topics/`;
      } else if (modalType === "subtopic") {
        payload = {
          topic: formData.topic,
          title: formData.title,
          content: formData.description,
          order: formData.order,
          is_locked: formData.is_locked,
        };
        url = `${FHOST}/api/subtopics/`;
      } else if (modalType === "material") {
        payload = {
          course: course.id,
          title: formData.title,
          description: formData.description,
          file: formData.file || undefined,
        };
        url = `${FHOST}/api/revision-materials/`;
      }

      await axios.post(url, payload, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      setShowCreateModal(false);
      setFormData({
        title: "",
        description: "",
        order: 1,
        is_locked: false,
        topic: "",
        file: "",
      });
      setSuccessMessage(
        `${modalType.charAt(0).toUpperCase() + modalType.slice(1)} created successfully!`,
      );
      setTimeout(() => setSuccessMessage(""), 3000);

      if (modalType === "topic") fetchTopics();
      else if (modalType === "subtopic") fetchSubtopics();
      else if (modalType === "material") fetchRevisionMaterials();
    } catch (err) {
      console.error(`Error creating ${modalType}:`, err);
      setErrorMessage(getErrorMessage(err, `Failed to create ${modalType}.`));
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = (type, topicId = null) => {
    setModalType(type);
    if (type === "subtopic" && topicId) {
      setFormData((prev) => ({ ...prev, topic: topicId }));
    }
    setShowCreateModal(true);
  };

  const tabs = [
    { id: "overview", name: "Overview" },
    { id: "topics", name: "Topics" },
    { id: "subtopics", name: "Subtopics" },
    { id: "materials", name: "Revision Materials" },
  ];

  /* ---------- Render ---------- */
  return (
    <DashboardPageShell
      title={course.title || "Course Details"}
      subtitle={`${
        course.subject_name ||
        (typeof course.subject === "object"
          ? course.subject?.name
          : course.subject) ||
        ""
      } • ${
        typeof course.grade === "object"
          ? course.grade?.level
          : course.grade || ""
      } • ${formatKES(course.price)}`}
      actions={
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-josefin transition"
        >
          <FaArrowLeft /> Back to Courses
        </button>
      }
    >
      {/* Alerts */}
      {successMessage && (
        <div className="mb-4 p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 font-josefin text-sm">
          {successMessage}
        </div>
      )}
      {errorMessage && (
        <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 font-josefin text-sm">
          {errorMessage}
          <button
            onClick={() => setErrorMessage("")}
            className="ml-3 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Status badge */}
      <div className="mb-4">
        <span
          className={`px-3 py-1 text-sm font-medium rounded-full ${
            course.is_active !== false
              ? "bg-green-100 text-green-700"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          {course.is_active !== false ? "Active" : "Inactive"}
        </span>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-josefin text-sm ${
                activeTab === tab.id
                  ? "border-[#015575] text-[#015575]"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* ===== OVERVIEW ===== */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <DashboardCard>
            <h3 className="mb-4 text-lg font-semibold text-[#015575]">
              Course Information
            </h3>
            <div className="space-y-3 font-josefin text-sm">
              <div>
                <p className="text-gray-500">Title</p>
                <p className="font-medium text-gray-800">{course.title}</p>
              </div>
              <div>
                <p className="text-gray-500">Subject</p>
                <p className="font-medium text-gray-800">
                  {course.subject_name ||
                    (typeof course.subject === "object"
                      ? course.subject?.name
                      : course.subject) ||
                    "—"}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Grade</p>
                <p className="font-medium text-gray-800">
                  {typeof course.grade === "object"
                    ? course.grade?.level
                    : course.grade || "—"}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Price</p>
                <p className="font-lilita text-lg text-[#015575]">
                  {formatKES(course.price)}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Status</p>
                <p className="font-medium text-gray-800">
                  {course.is_active !== false ? "Active" : "Inactive"}
                </p>
              </div>
            </div>
          </DashboardCard>

          <DashboardCard>
            <h3 className="mb-4 text-lg font-semibold text-[#015575]">
              Description
            </h3>
            <p className="font-josefin text-gray-700 whitespace-pre-line">
              {course.description || "No description provided."}
            </p>
          </DashboardCard>
        </div>
      )}

      {/* ===== TOPICS ===== */}
      {activeTab === "topics" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-[#015575]">Topics</h2>
            <button
              onClick={() => openCreateModal("topic")}
              className="flex items-center gap-2 bg-[#015575] hover:bg-[#01445c] text-white px-4 py-2 rounded-xl font-josefin transition"
            >
              <FaPlus /> Add Topic
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#015575]" />
            </div>
          ) : topics.length === 0 ? (
            <DashboardCard>
              <div className="text-center py-12">
                <FaBook className="text-4xl text-gray-300 mx-auto mb-4" />
                <p className="font-josefin text-gray-600">
                  No topics created yet.
                </p>
                <button
                  onClick={() => openCreateModal("topic")}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#015575] text-white rounded-xl font-josefin hover:bg-[#01445c]"
                >
                  <FaPlus /> Create First Topic
                </button>
              </div>
            </DashboardCard>
          ) : (
            <div className="grid gap-4">
              {topics.map((topic) => (
                <DashboardCard key={topic.id}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold text-[#015575]">
                        {topic.title}
                      </h3>
                      <p className="font-josefin text-gray-600 mt-1">
                        {topic.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {topic.is_locked ? (
                        <FaLock className="text-red-500" />
                      ) : (
                        <FaUnlock className="text-green-500" />
                      )}
                      <button
                        onClick={() => openCreateModal("subtopic", topic.id)}
                        className="text-[#015575] hover:underline text-sm font-josefin"
                      >
                        Add Subtopic
                      </button>
                    </div>
                  </div>
                </DashboardCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===== SUBTOPICS ===== */}
      {activeTab === "subtopics" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-[#015575]">Subtopics</h2>
            <button
              onClick={() => openCreateModal("subtopic")}
              className="flex items-center gap-2 bg-[#015575] hover:bg-[#01445c] text-white px-4 py-2 rounded-xl font-josefin transition"
            >
              <FaPlus /> Add Subtopic
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#015575]" />
            </div>
          ) : subtopics.length === 0 ? (
            <DashboardCard>
              <div className="text-center py-12">
                <FaFileAlt className="text-4xl text-gray-300 mx-auto mb-4" />
                <p className="font-josefin text-gray-600">
                  No subtopics created yet.
                </p>
              </div>
            </DashboardCard>
          ) : (
            <div className="grid gap-4">
              {subtopics.map((sub) => (
                <DashboardCard key={sub.id}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold text-[#015575]">
                        {sub.title}
                      </h3>
                      <p className="font-josefin text-gray-600 mt-1">
                        {sub.content}
                      </p>
                    </div>
                    {sub.is_locked ? (
                      <FaLock className="text-red-500" />
                    ) : (
                      <FaUnlock className="text-green-500" />
                    )}
                  </div>
                </DashboardCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===== MATERIALS ===== */}
      {activeTab === "materials" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-[#015575]">
              Revision Materials
            </h2>
            <button
              onClick={() => openCreateModal("material")}
              className="flex items-center gap-2 bg-[#015575] hover:bg-[#01445c] text-white px-4 py-2 rounded-xl font-josefin transition"
            >
              <FaPlus /> Add Material
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#015575]" />
            </div>
          ) : revisionMaterials.length === 0 ? (
            <DashboardCard>
              <div className="text-center py-12">
                <FaFileAlt className="text-4xl text-gray-300 mx-auto mb-4" />
                <p className="font-josefin text-gray-600">
                  No revision materials uploaded yet.
                </p>
                <button
                  onClick={() => openCreateModal("material")}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#015575] text-white rounded-xl font-josefin hover:bg-[#01445c]"
                >
                  <FaPlus /> Upload First Material
                </button>
              </div>
            </DashboardCard>
          ) : (
            <div className="grid gap-4">
              {revisionMaterials.map((mat) => (
                <DashboardCard key={mat.id}>
                  <h3 className="text-lg font-semibold text-[#015575]">
                    {mat.title}
                  </h3>
                  <p className="font-josefin text-gray-600 mt-1">
                    {mat.description}
                  </p>
                  {mat.file_url && (
                    <a
                      href={mat.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#015575] hover:underline text-sm font-josefin mt-2 inline-block"
                    >
                      Download File
                    </a>
                  )}
                </DashboardCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===== CREATE MODAL ===== */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="text-xl font-semibold text-[#015575]">
                Add{" "}
                {modalType === "topic"
                  ? "Topic"
                  : modalType === "subtopic"
                    ? "Subtopic"
                    : "Revision Material"}
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-josefin font-medium mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                  placeholder="Enter title"
                />
              </div>

              {modalType === "subtopic" && (
                <div>
                  <label className="block text-sm font-josefin font-medium mb-1">
                    Topic *
                  </label>
                  <select
                    required
                    value={formData.topic}
                    onChange={(e) =>
                      setFormData({ ...formData, topic: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                  >
                    <option value="">Select a topic</option>
                    {topics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-josefin font-medium mb-1">
                  {modalType === "subtopic" ? "Content *" : "Description"}
                </label>
                <textarea
                  rows={4}
                  required={modalType === "subtopic"}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                  placeholder={
                    modalType === "subtopic"
                      ? "Enter content"
                      : "Enter description"
                  }
                />
              </div>

              {(modalType === "topic" || modalType === "subtopic") && (
                <>
                  <div>
                    <label className="block text-sm font-josefin font-medium mb-1">
                      Order
                    </label>
                    <input
                      type="number"
                      value={formData.order}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          order: parseInt(e.target.value, 10) || 1,
                        })
                      }
                      className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="is_locked"
                      checked={formData.is_locked}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          is_locked: e.target.checked,
                        })
                      }
                      className="h-4 w-4 text-[#015575]"
                    />
                    <label
                      htmlFor="is_locked"
                      className="text-sm font-josefin text-gray-700"
                    >
                      Lock this {modalType}
                    </label>
                  </div>
                </>
              )}

              {modalType === "material" && (
                <div>
                  <label className="block text-sm font-josefin font-medium mb-1">
                    File URL
                  </label>
                  <input
                    type="text"
                    value={formData.file}
                    onChange={(e) =>
                      setFormData({ ...formData, file: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                    placeholder="https://..."
                  />
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border rounded-xl font-josefin"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-[#015575] text-white rounded-xl font-josefin hover:bg-[#01445c] disabled:opacity-60"
                >
                  {loading
                    ? "Creating…"
                    : `Create ${
                        modalType === "topic"
                          ? "Topic"
                          : modalType === "subtopic"
                            ? "Subtopic"
                            : "Material"
                      }`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardPageShell>
  );
};

export default CourseDetails;
