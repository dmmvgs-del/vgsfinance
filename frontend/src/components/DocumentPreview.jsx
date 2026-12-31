import { useState } from 'react';

export default function DocumentPreview({ doc }) {
  const [failed, setFailed] = useState(false);
  const src = doc.fileData || '';

  if (/^data:application\/pdf[;,]/i.test(src)) {
    return <iframe src={src} title={doc.fileName} className="w-full h-[60vh] rounded-xl border border-slate-200 bg-white" />;
  }

  if (!failed && /^data:image\//i.test(src)) {
    return (
      <img src={src} alt={doc.fileName} onError={() => setFailed(true)}
        className="w-full max-h-[60vh] object-contain rounded-xl border border-slate-200" />
    );
  }

  return (
    <p role="alert" className="p-4 text-sm text-slate-700">
      {failed ? 'The image could not be loaded. Please request a new upload.' : 'Preview unavailable. Please check the uploaded file format.'}
    </p>
  );
}
