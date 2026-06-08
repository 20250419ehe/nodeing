// storage.js - 本地存储管理
const Storage = {
    // 存储键名
    STORAGE_KEY: 'notes_app_data',
    
    // 获取所有笔记
    getAllNotes() {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('读取笔记失败:', error);
            return [];
        }
    },
    
    // 保存所有笔记
    saveAllNotes(notes) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(notes));
            return true;
        } catch (error) {
            console.error('保存笔记失败:', error);
            return false;
        }
    },
    
    // 获取单个笔记
    getNoteById(id) {
        const notes = this.getAllNotes();
        return notes.find(note => note.id === id);
    },
    
    // 创建新笔记
    createNote(noteData) {
        const notes = this.getAllNotes();
        const newNote = {
            id: this.generateId(),
            title: noteData.title || '新笔记',
            content: noteData.content || '',
            tags: noteData.tags || [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        notes.unshift(newNote); // 添加到开头
        this.saveAllNotes(notes);
        return newNote;
    },
    
    // 更新笔记
    updateNote(id, updates) {
        const notes = this.getAllNotes();
        const index = notes.findIndex(note => note.id === id);
        if (index !== -1) {
            notes[index] = {
                ...notes[index],
                ...updates,
                updatedAt: new Date().toISOString()
            };
            this.saveAllNotes(notes);
            return notes[index];
        }
        return null;
    },
    
    // 删除笔记
    deleteNote(id) {
        const notes = this.getAllNotes();
        const filteredNotes = notes.filter(note => note.id !== id);
        if (filteredNotes.length !== notes.length) {
            this.saveAllNotes(filteredNotes);
            return true;
        }
        return false;
    },
    
    // 生成唯一ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },
    
    // 搜索笔记
    searchNotes(query) {
        const notes = this.getAllNotes();
        const lowercaseQuery = query.toLowerCase();
        return notes.filter(note => 
            note.title.toLowerCase().includes(lowercaseQuery) ||
            note.content.toLowerCase().includes(lowercaseQuery) ||
            note.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
        );
    },
    
    // 按标签筛选
    filterByTag(tag) {
        const notes = this.getAllNotes();
        if (!tag) return notes;
        return notes.filter(note => note.tags.includes(tag));
    },
    
    // 获取所有标签
    getAllTags() {
        const notes = this.getAllNotes();
        const tagsSet = new Set();
        notes.forEach(note => {
            note.tags.forEach(tag => tagsSet.add(tag));
        });
        return Array.from(tagsSet);
    },
    
    // 导出笔记为指定格式
    exportNote(id, format) {
        const note = this.getNoteById(id);
        if (!note) return null;
        
        switch (format) {
            case 'markdown':
                return this.exportAsMarkdown(note);
            case 'html':
                return this.exportAsHTML(note);
            case 'pdf':
                return this.exportAsPDF(note);
            default:
                return null;
        }
    },
    
    // 导出为Markdown格式
    exportAsMarkdown(note) {
        let content = `# ${note.title}\n\n`;
        content += `创建时间: ${note.createdAt}\n`;
        content += `修改时间: ${note.updatedAt}\n\n`;
        if (note.tags.length > 0) {
            content += `标签: ${note.tags.join(', ')}\n\n`;
        }
        content += note.content;
        return content;
    },
    
    // 导出为HTML格式
    exportAsHTML(note) {
        let content = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <title>${note.title}</title>
    <style>
        body { font-family: sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
        h1 { color: #333; }
        .meta { color: #666; font-size: 14px; margin-bottom: 20px; }
        .tags { margin-bottom: 20px; }
        .tag { background: #e0e0e0; padding: 2px 8px; border-radius: 4px; margin-right: 5px; }
        .content { line-height: 1.6; }
    </style>
</head>
<body>
    <h1>${note.title}</h1>
    <div class="meta">
        <p>创建时间: ${note.createdAt}</p>
        <p>修改时间: ${note.updatedAt}</p>
    </div>
    <div class="tags">`;
        
        note.tags.forEach(tag => {
            content += `<span class="tag">${tag}</span>`;
        });
        
        content += `</div>
    <div class="content">
        <pre>${note.content}</pre>
    </div>
</body>
</html>`;
        return content;
    },
    
    // 导出为PDF（使用浏览器打印）
    exportAsPDF(note) {
        // 返回HTML内容，由浏览器打印为PDF
        return this.exportAsHTML(note);
    }
};