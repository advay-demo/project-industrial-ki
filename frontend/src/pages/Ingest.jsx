import React, { useState, useEffect } from 'react';
import { UploadCloud, File, Search, RefreshCw, Layers, Database } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, cn } from '../components/shared/Card';
import { Badge } from '../components/shared/Badge';
import { Spinner } from '../components/shared/Spinner';
import { api } from '../lib/api';

export default function Ingest() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);
  const [docType, setDocType] = useState('sop');
  const [equipmentTag, setEquipmentTag] = useState('');

  const fetchDocs = async () => {
    try {
      setLoading(true);
      const data = await api.getDocuments();
      setDocuments(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    try {
      setUploading(true);
      await api.uploadDocument(file, docType, equipmentTag);
      setFile(null);
      e.target.reset();
      await fetchDocs();
    } catch (error) {
      console.error("Upload failed", error);
      alert("Failed to upload document");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-textMain">Knowledge Graph & Ingestion</h1>
          <p className="text-sm text-textMuted mt-1">Upload unstructured documents. They are automatically chunked, embedded, and linked.</p>
        </div>
        <div className="flex items-center text-sm font-medium bg-surfaceLight px-3 py-1.5 rounded-lg border border-border">
          <Layers className="h-4 w-4 mr-2 text-primary" />
          <span className="text-textMain font-semibold">{documents.length}</span> <span className="text-textMuted ml-1">Documents Indexed</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 bg-surface/50">
          <CardHeader>
            <CardTitle className="flex items-center text-textMain"><UploadCloud className="mr-2 h-5 w-5 text-primary" /> Upload Document</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-textMuted mb-1">File</label>
                <input 
                  type="file" 
                  onChange={(e) => setFile(e.target.files[0])}
                  className="block w-full text-sm text-textMuted file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary/10 file:text-primary hover:file:bg-primary/20 border border-border rounded-lg p-1 bg-surface"
                  required 
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-textMuted mb-1">Document Type</label>
                <select 
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-textMain focus:outline-none focus:border-primary"
                >
                  <option value="sop">SOP / Manual</option>
                  <option value="maintenance">Maintenance Log</option>
                  <option value="incident">Incident Report</option>
                  <option value="regulatory">Regulatory / Compliance</option>
                  <option value="inspection">Inspection Report</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-textMuted mb-1">Equipment Tag (Optional)</label>
                <input 
                  type="text" 
                  value={equipmentTag}
                  onChange={(e) => setEquipmentTag(e.target.value)}
                  placeholder="e.g. P-101"
                  className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-textMain focus:outline-none focus:border-primary placeholder:text-textMuted/50"
                />
              </div>

              <button 
                type="submit" 
                disabled={uploading || !file}
                className="w-full bg-primary hover:bg-primaryHover text-white rounded-lg py-2 text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center"
              >
                {uploading ? <><Spinner size="sm" className="text-white mr-2" /> Processing...</> : 'Ingest & Embed'}
              </button>
            </form>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 bg-surface/50">
          <CardHeader className="flex flex-row items-center justify-between py-4">
            <CardTitle className="text-textMain flex items-center"><Database className="mr-2 h-5 w-5 text-primary" /> Document Corpus</CardTitle>
            <button onClick={fetchDocs} className="p-1.5 hover:bg-surfaceLight rounded-md text-textMuted hover:text-textMain transition-colors">
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            </button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-12"><Spinner /></div>
            ) : documents.length === 0 ? (
              <div className="text-center py-12 text-textMuted text-sm">No documents found. Seed the database or upload one.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-textMuted uppercase bg-surfaceLight border-y border-border">
                    <tr>
                      <th className="px-4 py-3 font-medium">Filename</th>
                      <th className="px-4 py-3 font-medium">Type</th>
                      <th className="px-4 py-3 font-medium">Eq. Tag</th>
                      <th className="px-4 py-3 font-medium">Ingested At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documents.map((doc) => (
                      <tr key={doc.id} className="border-b border-border hover:bg-surfaceLight/50 transition-colors">
                        <td className="px-4 py-3 font-medium text-textMain flex items-center">
                          <File className="h-4 w-4 mr-2 text-textMuted" />
                          <span className="truncate max-w-[200px]" title={doc.filename}>{doc.filename}</span>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="default">{doc.doc_type}</Badge>
                        </td>
                        <td className="px-4 py-3 text-textMuted">{doc.equipment_tag || '-'}</td>
                        <td className="px-4 py-3 text-textMuted">{new Date(doc.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
