// export.js - 导出功能模块
const ExportManager = {
    // 导出笔记
    exportNote(noteId, format) {
        const note = Storage.getNoteById(noteId);
        if (!note) {
            alert('没有选中的笔记');
            return;
        }
        
        let content, filename, mimeType;
        
        switch (format) {
            case 'markdown':
                content = Storage.exportAsMarkdown(note);
                filename = `${this.sanitizeFilename(note.title)}.md`;
                mimeType = 'text/markdown';
                break;
            case 'html':
                content = Storage.exportAsHTML(note);
                filename = `${this.sanitizeFilename(note.title)}.html`;
                mimeType = 'text/html';
                break;
            case 'pdf':
                this.exportAsPDF(note);
                return;
            default:
                alert('不支持的导出格式');
                return;
        }
        
        this.downloadFile(content, filename, mimeType);
    },
    
    // 下载文件
    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        
        // 清理
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    },
    
    // 清理文件名
    sanitizeFilename(filename) {
        return filename.replace(/[^\w\u4e00-\u9fa5\-]/g, '_');
    },
    
    // 导出为PDF（使用浏览器打印）
    exportAsPDF(note) {
        const htmlContent = Storage.exportAsHTML(note);
        
        // 创建打印窗口
        const printWindow = window.open('', '_blank');
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        
        // 等待内容加载后打印
        printWindow.onload = function() {
            printWindow.print();
            printWindow.close();
        };
    },
    
    // 批量导出
    async batchExport(noteIds, format) {
        for (const noteId of noteIds) {
            await this.exportNote(noteId, format);
            // 添加延迟避免浏览器阻止多次下载
            await new Promise(resolve => setTimeout(resolve, 500));
        }
    },
    
    // 导出所有笔记
    exportAllNotes(format) {
        const notes = Storage.getAllNotes();
        const noteIds = notes.map(note => note.id);
        this.batchExport(noteIds, format);
    }
};