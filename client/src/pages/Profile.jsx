import { useState } from "react";
import api from "../utils/axios";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const handleUpload = async () => {
    if (!file) return alert("Select a file first");

    const formData = new FormData();
    formData.append("avatar", file);

    try {
      const res = await api.post("/auth/upload-avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Uploaded successfully!");
      console.log("Updated user:", res.data);
    } catch (error) {
      alert("Upload failed");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Profile</h1>
      <p>Name: {user?.name}</p>
      <p>Email: {user?.email}</p>

      <div className="mt-4">
        {preview ? (
          <img src={preview} alt="preview" className="w-32 h-32 rounded-full" />
        ) : (
          user?.avatar && (
            <img
              src={user.avatar}
              alt="avatar"
              className="w-32 h-32 rounded-full"
            />
          )
        )}
      </div>

      <input type="file" onChange={handleFileChange} className="mt-4" />
      <button
        onClick={handleUpload}
        className="mt-2 bg-blue-500 text-white px-4 py-2 rounded"
      >
        Upload Avatar
      </button>
    </div>
  );
}
