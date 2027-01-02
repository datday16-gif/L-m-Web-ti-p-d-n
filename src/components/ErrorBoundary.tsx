import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
  errorDetail: string | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      errorDetail: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    let message = 'Đã xảy ra sự cố không mong muốn khi kết nối dữ liệu.';
    let detail: string | null = error.message;

    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        if (parsed.error.includes('Missing or insufficient permissions')) {
          message = 'Tài khoản hiện tại không đủ quyền truy cập dữ liệu yêu cầu.';
        } else if (parsed.error.includes('Quota exceeded')) {
          message = 'Hệ thống cơ sở dữ liệu tạm thời vượt hạn mức truy vấn miễn phí trong ngày.';
        } else {
          message = parsed.error;
        }
        detail = parsed.path ? `Đường dẫn: ${parsed.path} (${parsed.operationType})` : parsed.error;
      }
    } catch {
      if (error.message.includes('Missing or insufficient permissions')) {
        message = 'Tài khoản hiện tại không đủ quyền truy cập dữ liệu yêu cầu.';
      }
    }

    return {
      hasError: true,
      errorMessage: message,
      errorDetail: detail,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  handleReload = (): void => {
    this.setState({ hasError: false, errorMessage: '', errorDetail: null });
    window.location.reload();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-white rounded-2xl border border-[#E5E7EB] shadow-lg p-7 text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#B91C1C]/10 text-[#B91C1C] flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h1 className="text-lg font-bold text-[#0F2C59] mb-2">
              Không thể tải hoặc đồng bộ dữ liệu
            </h1>
            <p className="text-sm text-[#4B5563] mb-4 leading-relaxed">{this.state.errorMessage}</p>
            {this.state.errorDetail && (
              <div className="mb-5 p-3 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] text-xs font-mono text-[#6B7280] break-all text-left">
                {this.state.errorDetail}
              </div>
            )}
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F2C59] text-white text-sm font-semibold hover:bg-[#1E3A8A] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Tải lại cổng thông tin
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
