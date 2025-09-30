import React, { useState } from "react";
import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker?url";
import mammoth from "mammoth";

GlobalWorkerOptions.workerSrc = pdfWorker;

export default function ResumeUpload() {
  const [fileName, setFileName] = useState("");
  const [details, setDetails] = useState({ name: null, email: null, phone: null });

  const emailRegex = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
  const phoneRegex = /\+?\d[\d\s-]{8,}\d/;

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);

    if (file.type === "application/pdf") {
      const reader = new FileReader();
      reader.onload = async function () {
        const typedArray = new Uint8Array(this.result);
        const pdf = await getDocument(typedArray).promise;
        let textContent = "";
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const text = await page.getTextContent();
          text.items.forEach((s) => (textContent += s.str + " "));
        }
        extractDetails(textContent);
      };
      reader.readAsArrayBuffer(file);
    } else if (
      file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      const reader = new FileReader();
      reader.onload = async function () {
        const result = await mammoth.extractRawText({ arrayBuffer: this.result });
        extractDetails(result.value);
      };
      reader.readAsArrayBuffer(file);
    } else {
      alert("Only PDF or DOCX allowed");
    }
  };

  const extractDetails = (text) => {
    const email = text.match(emailRegex);
    const phone = text.match(phoneRegex);
    const nameMatch = text.match(/\b([A-Z][a-z]+)\s([A-Z][a-z]+)\b/);

    setDetails({
      name: nameMatch ? nameMatch[0] : "",
      email: email ? email[0] : "",
      phone: phone ? phone[0] : "",
    });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6">
      <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-lg">
        <h1 className="text-2xl font-bold mb-4 text-center">Resume Upload</h1>
        <input
          type="file"
          accept=".pdf,.docx"
          onChange={handleFileUpload}
          className="w-full border p-2 rounded mb-4"
        />
        {fileName && <p className="text-sm text-gray-600 mb-4">Uploaded: {fileName}</p>}

        {/* Only show extracted fields if a file was uploaded */}
        {fileName && (
          <div className="space-y-2">
            <p>
              <strong>Name:</strong> {details.name || "Missing"}
            </p>
            {details.name === "" && (
              <p className="text-red-500 text-sm">Name is required</p>
            )}

            <p>
              <strong>Email:</strong> {details.email || "Missing"}
            </p>
            {details.email === "" && (
              <p className="text-red-500 text-sm">Email is required</p>
            )}

            <p>
              <strong>Phone:</strong> {details.phone || "Missing"}
            </p>
            {details.phone === "" && (
              <p className="text-red-500 text-sm">Phone number is required</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}