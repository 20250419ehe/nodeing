// app.js - 主应用逻辑
const App = {
    currentNoteId: null,
    notesList: [],
    
    // 初始化应用
    init() {
        this.bindEvents();
        Editor.init();
        this.loadNotesList();
        this.loadTags();
    },
    
    // 绑定事件
    bindEvents() {
        // 新建笔记按钮
        document.getElementById('newNoteBtn').addEventListener('click', () => this.createNewNote());
        
        // 搜索功能
        document.getElementById('searchInput').addEventListener('input', 
            Utils.debounce(() => this.searchNotes(), 300)
        );
        
        // 标签筛选
        document.getElementById('tagsFilter').addEventListener('change', () => this.filterByTag());
        
        // 导出按钮
        document.getElementById('exportBtn').addEventListener('click', () => this.showExportModal());
        
        // 导出选项
        document.querySelectorAll('.export-option').forEach(btn => {
            btn.addEventListener('click', (e) => this.exportNote(e.target.dataset.format));
        });
        
        // 取消导出
        document.getElementById('cancelExport').addEventListener('click', () => this.hideExportModal());
        
        // Markdown预览
        document.getElementById('markdownPreviewBtn').addEventListener('click', () => Editor.togglePreview());
        
        // 点击模态框外部关闭
        document.getElementById('exportModal').addEventListener('click', (e) => {
            if (e.target.id === 'exportModal') {
                this.hideExportModal();
            }
        });
    },
    
    // 创建新笔记
    createNewNote() {
        const newNote = Storage.createNote({
            title: '新笔记',
            content: '',
            tags: []
        });
        
        this.currentNoteId = newNote.id;
        this.loadNotesList();
        this.selectNote(newNote.id);
        
        Utils.showNotification('新笔记已创建', 'success');
    },
    
    // 加载笔记列表
    loadNotesList() {
        this.notesList = Storage.getAllNotes();
        this.renderNotesList();
    },
    
    // 刷新笔记列表
    refreshNotesList() {
        this.loadNotesList();
    },
    
    // 渲染笔记列表
    renderNotesList() {
        const container = document.getElementById('notesList');
        container.innerHTML = '';
        
        if (this.notesList.length === 0) {
            container.innerHTML = '<div class="empty-state">暂无笔记</div>';
            return;
        }
        
        this.notesList.forEach(note => {
            const noteElement = this.createNoteElement(note);
            container.appendChild(noteElement);
        });
    },
    
    // 创建笔记元素
    createNoteElement(note) {
        const div = document.createElement('div');
        div.className = `note-item ${note.id === this.currentNoteId ? 'active' : ''}`;
        div.dataset.noteId = note.id;
        
        const summary = Utils.generateSummary(note.content, 80);
        const formattedDate = Utils.formatDate(note.updatedAt);
        
        div.innerHTML = `
            <div class="note-title">${Utils.highlightText(note.title, document.getElementById('searchInput').value)}</div>
            <div class="note-summary">${Utils.highlightText(summary, document.getElementById('searchInput').value)}</div>
            <div class="note-meta">
                <span class="note-date">${formattedDate}</span>
                <span class="note-tags">${note.tags.join(', ')}</span>
            </div>
            <button class="delete-note-btn" data-note-id="${note.id}">×</button>
        `;
        
        // 绑定点击事件
        div.addEventListener('click', (e) => {
            if (!e.target.classList.contains('delete-note-btn')) {
                this.selectNote(note.id);
            }
        });
        
        // 删除按钮事件
        div.querySelector('.delete-note-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            this.deleteNote(note.id);
        });
        
        return div;
    },
    
    // 选择笔记
    selectNote(noteId) {
        this.currentNoteId = noteId;
        
        // 更新列表选中状态
        document.querySelectorAll('.note-item').forEach(item => {
            item.classList.toggle('active', item.dataset.noteId === noteId);
        });
        
        // 加载笔记内容到编辑器
        Editor.loadNote(noteId);
    },
    
    // 删除笔记
    deleteNote(noteId) {
        if (Utils.showConfirm('确定要删除这个笔记吗？')) {
            const success = Storage.deleteNote(noteId);
            if (success) {
                if (this.currentNoteId === noteId) {
                    this.currentNoteId = null;
                    Editor.loadNote(null);
                }
                this.loadNotesList();
                Utils.showNotification('笔记已删除', 'success');
            } else {
                Utils.showNotification('删除失败', 'error');
            }
        }
    },
    
    // 搜索笔记
    searchNotes() {
        const query = document.getElementById('searchInput').value.trim();
        
        if (query) {
            this.notesList = Storage.searchNotes(query);
        } else {
            this.notesList = Storage.getAllNotes();
        }
        
        this.renderNotesList();
    },
    
    // 按标签筛选
    filterByTag() {
        const tag = document.getElementById('tagsFilter').value;
        this.notesList = Storage.filterByTag(tag);
        this.renderNotesList();
    },
    
    // 加载标签
    loadTags() {
        const tags = Storage.getAllTags();
        const select = document.getElementById('tagsFilter');
        
        // 保留第一个选项
        select.innerHTML = '<option value="">所有标签</option>';
        
        tags.forEach(tag => {
            const option = document.createElement('option');
            option.value = tag;
            option.textContent = tag;
            select.appendChild(option);
        });
    },
    
    // 显示导出模态框
    showExportModal() {
        if (!this.currentNoteId) {
            Utils.showNotification('请先选择一个笔记', 'warning');
            return;
        }
        document.getElementById('exportModal').style.display = 'flex';
    },
    
    // 隐藏导出模态框
    hideExportModal() {
        document.getElementById('exportModal').style.display = 'none';
    },
    
    // 导出笔记
    exportNote(format) {
        if (!this.currentNoteId) return;
        
        // 导出前先保存内容
        Editor.saveNote();
        
        ExportManager.exportNote(this.currentNoteId, format);
        this.hideExportModal();
        Utils.showNotification('导出成功', 'success');
    }
};

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});