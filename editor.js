// editor.js - 编辑器功能
const Editor = {
    currentNoteId: null,
    autoSaveTimer: null,
    isPreviewMode: false,
    
    // 初始化编辑器
    init() {
        this.bindEvents();
        this.loadNote();
    },
    
    // 绑定事件
    bindEvents() {
        // 内容变化事件
        document.getElementById('noteContent').addEventListener('input', () => {
            this.onContentChange();
        });
        
        // 工具栏按钮
        document.querySelectorAll('.tool-btn[data-command]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.executeCommand(e.target.dataset.command);
            });
        });
        
        // 键盘快捷键
        document.getElementById('noteContent').addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
    },
    
    // 加载笔记
    loadNote(noteId = null) {
        this.currentNoteId = noteId;
        
        if (noteId) {
            const note = Storage.getNoteById(noteId);
            if (note) {
                document.getElementById('noteContent').value = note.content;
                this.updateWordCount();
                this.updateSaveStatus('已保存');
            } else {
                // 笔记不存在，清空编辑器
                document.getElementById('noteContent').value = '';
                this.updateWordCount();
                this.updateSaveStatus('');
            }
        } else {
            document.getElementById('noteContent').value = '';
            this.updateWordCount();
            this.updateSaveStatus('');
        }
    },
    
    // 内容变化处理
    onContentChange() {
        this.updateWordCount();
        this.updateSaveStatus('保存中...');
        
        // 防抖自动保存
        clearTimeout(this.autoSaveTimer);
        this.autoSaveTimer = setTimeout(() => {
            this.saveNote();
        }, 1000);
    },
    
    // 保存笔记
    saveNote() {
        if (!this.currentNoteId) return;
        
        const content = document.getElementById('noteContent').value;
        const updated = Storage.updateNote(this.currentNoteId, { content });
        
        if (updated) {
            this.updateSaveStatus('已保存');
            // 触发笔记列表刷新
            if (typeof App !== 'undefined' && App.refreshNotesList) {
                App.refreshNotesList();
            }
        } else {
            this.updateSaveStatus('保存失败');
        }
    },
    
    // 执行格式化命令
    executeCommand(command) {
        const textarea = document.getElementById('noteContent');
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selectedText = textarea.value.substring(start, end);
        
        let replacement = '';
        
        switch (command) {
            case 'bold':
                replacement = `**${selectedText}**`;
                break;
            case 'italic':
                replacement = `*${selectedText}*`;
                break;
            case 'insertUnorderedList':
                replacement = selectedText.split('\n').map(line => `- ${line}`).join('\n');
                break;
            case 'createLink':
                const url = prompt('请输入链接地址:', 'https://');
                if (url) {
                    replacement = `[${selectedText || '链接文本'}](${url})`;
                }
                break;
            default:
                return;
        }
        
        textarea.value = textarea.value.substring(0, start) + replacement + textarea.value.substring(end);
        textarea.focus();
        this.onContentChange();
    },
    
    // 处理键盘快捷键
    handleKeyboardShortcuts(e) {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key.toLowerCase()) {
                case 'b':
                    e.preventDefault();
                    this.executeCommand('bold');
                    break;
                case 'i':
                    e.preventDefault();
                    this.executeCommand('italic');
                    break;
                case 's':
                    e.preventDefault();
                    this.saveNote();
                    break;
            }
        }
    },
    
    // 更新字数统计
    updateWordCount() {
        const content = document.getElementById('noteContent').value;
        const wordCount = content.length;
        document.getElementById('wordCount').textContent = `${wordCount} 字`;
    },
    
    // 更新保存状态
    updateSaveStatus(status) {
        document.getElementById('saveStatus').textContent = status;
    },
    
    // 切换Markdown预览
    togglePreview() {
        // 切换前先保存内容
        this.saveNote();
        
        this.isPreviewMode = !this.isPreviewMode;
        
        const textarea = document.getElementById('noteContent');
        const preview = document.getElementById('markdownPreview');
        const previewBtn = document.getElementById('markdownPreviewBtn');
        
        if (this.isPreviewMode) {
            textarea.style.display = 'none';
            preview.style.display = 'block';
            previewBtn.textContent = '编辑';
            this.renderMarkdown(textarea.value);
        } else {
            textarea.style.display = 'block';
            preview.style.display = 'none';
            previewBtn.textContent = '预览';
        }
    },
    
    // 渲染Markdown（简单实现）
    renderMarkdown(text) {
        const preview = document.getElementById('markdownPreview');
        let html = text
            .replace(/### (.*)/g, '<h3>$1</h3>')
            .replace(/## (.*)/g, '<h2>$1</h2>')
            .replace(/# (.*)/g, '<h1>$1</h1>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank">$1</a>')
            .replace(/\n/g, '<br>');
        
        preview.innerHTML = html;
    },
    
    // 获取当前笔记内容
    getCurrentContent() {
        return document.getElementById('noteContent').value;
    },
    
    // 设置笔记内容
    setContent(content) {
        document.getElementById('noteContent').value = content;
        this.updateWordCount();
    }
};