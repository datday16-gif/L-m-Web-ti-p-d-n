import React, { useState } from 'react';
import { X, Copy, Download, Printer, Check, FileText } from 'lucide-react';
import { ProcedureForm } from '../types';

interface FormPreviewModalProps {
  form: ProcedureForm | null;
  onClose: () => void;
}

export const FormPreviewModal: React.FC<FormPreviewModalProps> = ({
  form,
  onClose
}) => {
  const [copied, setCopied] = useState(false);

  if (!form) return null;

  const content = form.samplePreviewText || 'Nội dung biểu mẫu đang được cập nhật.';

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (form.attachmentFileId) {
      const a = document.createElement('a');
      a.href = `/api/files/${encodeURIComponent(form.attachmentFileId)}?download=1`;
      a.download = form.downloadName || `${form.code}_${form.name.replace(/\s+/g, '_')}.${form.type.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${form.code}_${form.name.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${form.name}</title>
            <style>
              body { font-family: 'Times New Roman', serif; padding: 40px; font-size: 14pt; line-height: 1.6; }
              pre { white-space: pre-wrap; font-family: inherit; }
            </style>
          </head>
          <body>
            <pre>${content}</pre>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div 
        className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 bg-[#0b1e3d] text-white flex items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold text-amber-400">
              Mã biểu mẫu: {form.code} · Định dạng {form.type}
            </span>
            <h2 className="text-lg font-bold leading-snug">
              {form.name}
            </h2>
            <div className="text-xs text-slate-300">
              {form.description}
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Preview Body */}
        <div className="p-6 overflow-y-auto flex-1 bg-slate-50 font-serif text-sm leading-relaxed text-slate-900 whitespace-pre-wrap select-text border-y border-slate-200">
          {content}
        </div>

        {/* Modal Action Footer */}
        <div className="p-4 bg-white flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            {form.attachmentFileId
              ? `Tệp đính kèm gốc: ${form.downloadName || form.type}`
              : 'Biểu mẫu ban hành theo quy định của Bộ Công an'}
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-3.5 py-2 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-600" />}
              <span>{copied ? 'Đã sao chép!' : 'Sao chép nội dung'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3.5 py-2 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-slate-600" />
              <span>In biểu mẫu</span>
            </button>

            <button
              onClick={handleDownload}
              className="px-4 py-2 bg-[#0f2b5c] hover:bg-[#163b7d] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{form.attachmentFileId ? 'Tải tệp đính kèm' : 'Tải file văn bản'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
