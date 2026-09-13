import React, { useEffect, useRef, useState } from 'react';
import Modal from '../../components/Modal';
import {
  getCaseDoumentDetails,
  getDocumentsTypeApi,
  uploadCaseDocumentApi, // multipart upload -> returns { isSuccess, data: "path" }
  uploadimageOnServerApi, // final save    -> takes payload
} from '../../../Api/kaizen';
import Select from 'react-select';
import { Upload } from 'lucide-react';
import { toast } from 'react-toastify';
import { useKAuth } from '../../../hook/KAuthContext';

function CaseDetailsDocument({ caseData }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const { refreshKey, refreshApp } = useKAuth();

  // --- UPLOAD STATES ---
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadedFilePath, setUploadedFilePath] = useState(''); // path returned from Document/upload
  const [documentName, setDocumentName] = useState('');
  const [isFileUploading, setIsFileUploading] = useState(false); // file -> server
  const [isUploading, setIsUploading] = useState(false); // submit -> save
  const [documentsType, setDocumentsType] = useState([]);
  const [selectedDocumentType, setSelectedDocumentType] = useState(null);

  const fileInputRef = useRef(null);

  const caseId = caseData?.id ?? caseData?.caseId;
  const relatedTo = 'case';

  useEffect(() => {
    if (!caseId) {
      setDocuments([]);
      return;
    }
    getCaseDocuments();
    getDcumentsType();
  }, [caseId, refreshKey]);

  const getDcumentsType = async () => {
    const relatedTo = 'case';
    try {
      const response = await getDocumentsTypeApi(relatedTo);
      setDocumentsType(Array.isArray(response?.data) ? response.data : []);
    } catch (error) {
      console.log('error documets:', error);
    }
  };

  const documentTypeOptions = documentsType.map((documentType) => ({
    value: documentType.id,
    label: documentType.documentName,
  }));

  const getCaseDocuments = async () => {
    try {
      setLoading(true);
      const response = await getCaseDoumentDetails(relatedTo, caseId);
      const list = Array.isArray(response?.data?.data)
        ? response.data.data
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response)
            ? response
            : [];
      setDocuments(list);
    } catch (error) {
      console.error('Case document error:', error);
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  };

  // --- UPLOAD HANDLERS ---
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadFile(file);
    setUploadedFilePath('');

    // 🔥 Immediately push the file to the server (multipart)
    try {
      setIsFileUploading(true);
      const formData = new FormData();
      formData.append('file', file);
      const response = await uploadCaseDocumentApi(formData);
      console.log('upload 1', response);
      const returnedPath =
        response?.data?.filePath ??
        (typeof response?.data === 'string' ? response.data : null) ??
        response?.filePath ??
        (typeof response === 'string' ? response : '');

      if (response?.isSuccess !== false && returnedPath) {
        setUploadedFilePath(returnedPath); // "/uploads/document/xxx.jpg"
      } else {
        setUploadedFilePath('');
        setUploadFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('File upload error:', error);
      setUploadedFilePath('');
      setUploadFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } finally {
      setIsFileUploading(false);
    }
  };

  const handleUploadSubmit = async () => {
    if (!selectedDocumentType || !uploadedFilePath) return;
    try {
      setIsUploading(true);
      const payload = {
        filePath: uploadedFilePath,
        relatedToId: selectedDocumentType.value,
        relatedToRecordId: caseId,
      };
      console.log('payload on server', payload);
      const response = await uploadimageOnServerApi(payload);
      console.log('upload 2', response);
      refreshApp();
      toast.success('Document uploaded successfully');
    } catch (error) {
      console.error('Save document error:', error);
      toast.error('Document uploaded failed');
    } finally {
      setIsUploading(false);
      setIsUploadModalOpen(false);
    }
  };

  const clearAttachments = () => {
    setUploadFile(null);
    setUploadedFilePath('');
    setDocumentName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const closeUploadModal = () => {
    clearAttachments();
    setSelectedDocumentType(null);
    setIsUploadModalOpen(false);
  };

  const handleDocumentTypeChange = (selected) => {
    setSelectedDocumentType(selected);
    setDocumentName(selected ? selected.label : '');
    if (!selected) clearAttachments();
  };

  // ... (Rest of your getFileUrl, getFilePath, isImage, handleDownload functions remain the same) ...

  const getFileUrl = (filePath) => {
    if (!filePath) return '';
    if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
      return filePath;
    }
    if (filePath.includes('/wwwroot/')) {
      filePath = filePath.split('/wwwroot/')[1];
    }
    filePath = filePath.replace(/^\/+/, '').replace(/\\/g, '/');
    return `http://localhost:5112/${encodeURI(filePath)}`;
  };

  const getFilePath = (doc) => {
    return doc?.filePath ?? doc?.fileUrl ?? doc?.documentPath ?? doc?.url ?? '';
  };

  const isImage = (filePath) => {
    return /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(filePath || '');
  };

  const handleDownload = async (doc) => {
    try {
      const filePath = getFilePath(doc);
      const fileUrl = getFileUrl(filePath);
      if (!fileUrl) return;

      const response = await fetch(fileUrl);
      if (!response.ok) throw new Error('Download failed');

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = window.document.createElement('a');
      link.href = blobUrl;
      link.download = doc?.fileName || doc?.documentName || filePath.split('/').pop() || 'document';

      window.document.body.appendChild(link);
      link.click();
      window.document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  const docList = Array.isArray(documents) ? documents : [];

  const canSubmit =
    !!uploadedFilePath && !!selectedDocumentType && !isUploading && !isFileUploading;

  return (
    <>
      <div className="rounded-lg border border-gray-200 bg-white p-5">
        {/* HEADER WITH UPLOAD BUTTON */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Documents</h2>
            <p className="mt-1 text-sm text-gray-500">Documents for case {caseId ?? '-'}</p>
          </div>
          <button
            type="button"
            onClick={() => setIsUploadModalOpen(true)}
            className="rounded-md addButton px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            + Upload Document
          </button>
        </div>

        {loading && (
          <div className="py-8 text-center text-sm text-gray-500">Loading documents...</div>
        )}

        {!loading && docList.length === 0 && (
          <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-6 text-center">
            <div className="mb-2 text-3xl">📄</div>
            <p className="text-sm font-medium text-gray-600">No documents found</p>
          </div>
        )}

        {!loading && docList.length > 0 && (
          <div className="space-y-3">
            {docList.map((doc, index) => {
              const filePath = getFilePath(doc);
              const fileUrl = getFileUrl(filePath);
              const image = isImage(filePath);

              return (
                <div
                  key={doc?.id ?? `${caseId}-${index}`}
                  className="flex items-center justify-between rounded-lg border border-gray-200 p-4 hover:bg-gray-50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {image ? (
                      <button
                        type="button"
                        onClick={() => setSelectedDocument(doc)}
                        className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-md border bg-gray-100"
                      >
                        {/* <img
                                                    src={fileUrl}
                                                    alt="Document"
                                                    className="h-full w-full object-cover"
                                                /> */}
                      </button>
                    ) : (
                      <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-md bg-blue-100 text-2xl">
                        📄
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="truncate font-medium text-gray-800">
                        {doc?.documentName || doc?.fileName || 'Unnamed Document'}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {doc?.createdBy || 'Unknown'}
                        {' • '}
                        {doc?.createdAt
                          ? new Date(doc.createdAt).toLocaleDateString()
                          : 'Date unavailable'}
                      </p>
                    </div>
                  </div>

                  <div className="ml-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedDocument(doc)}
                      className="rounded-md addButton px-4 py-2 text-sm font-medium text-white "
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(doc)}
                      className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
                    >
                      Download
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* --- EXISTING VIEW MODAL --- */}
      {selectedDocument && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-4"
          onClick={() => setSelectedDocument(null)}
        >
          <div
            className="relative w-full max-w-5xl overflow-hidden rounded-xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h3 className="truncate text-lg font-semibold text-gray-800">
                {selectedDocument?.documentName || selectedDocument?.fileName || 'Document Preview'}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedDocument(null)}
                className="ml-4 text-2xl text-gray-500 hover:text-gray-800"
              >
                ×
              </button>
            </div>

            <div className="flex max-h-[75vh] min-h-[300px] items-center justify-center overflow-auto bg-gray-100 p-5">
              {isImage(getFilePath(selectedDocument)) ? (
                <img
                  src={getFileUrl(getFilePath(selectedDocument))}
                  alt={selectedDocument?.documentName || 'Document'}
                  className="max-h-[70vh] max-w-full rounded-lg object-contain"
                />
              ) : (
                <div className="text-center">
                  <div className="mb-3 text-6xl">📄</div>
                  <p className="text-gray-500">Preview not available for this file.</p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 border-t px-5 py-4">
              <button
                type="button"
                onClick={() => setSelectedDocument(null)}
                className="rounded-md border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleDownload(selectedDocument)}
                className="rounded-md bg-green-600 px-5 py-2 text-sm font-medium text-white hover:bg-green-700"
              >
                Download
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- UPLOAD MODAL --- */}
      <Modal isOpen={isUploadModalOpen} onClose={closeUploadModal} title="Upload Documents">
        <div className="space-y-6 px-6 pb-6">
          {/* Document Name Input */}
          <div className="p-4 border-b border-gray-200">
            <label className="text-sm font-medium text-gray-700">
              Document Type <span className="text-red-500">*</span>
            </label>
            <Select
              options={documentTypeOptions}
              value={selectedDocumentType}
              onChange={handleDocumentTypeChange}
              placeholder="Select document type first"
              isClearable
              isDisabled={documentTypeOptions.length === 0}
              className="react-select mt-1"
              classNamePrefix="react-select"
            />
          </div>
          <div className="p-4">
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center relative transition-colors ${selectedDocumentType ? 'border-gray-300 hover:border-[#042E41]' : 'border-gray-200 bg-gray-50'}`}
            >
              <Upload size={32} className="text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">
                {!selectedDocumentType
                  ? 'Select a document type to choose a file'
                  : isFileUploading
                    ? 'Uploading file...'
                    : uploadFile
                      ? uploadFile.name
                      : 'Drop files here or click to browse'}
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                disabled={!selectedDocumentType || isFileUploading}
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
              />
            </div>

            {uploadedFilePath && !isFileUploading && (
              <p className="mt-2 text-xs text-green-600">✓ File uploaded successfully</p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-center gap-4 pb-8">
          <button
            type="button"
            onClick={closeUploadModal}
            disabled={isUploading}
            className="rounded-md cancleButton px-8 py-2.5 font-medium text-white "
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canSubmit}
            onClick={handleUploadSubmit}
            className="addButton px-4"
          >
            {isUploading ? 'Submitting...' : isFileUploading ? 'Uploading...' : 'Submit'}
          </button>
        </div>
      </Modal>
    </>
  );
}

export default CaseDetailsDocument;
