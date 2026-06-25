import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useChat } from '../../context/ChatContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import EmojiPicker from 'emoji-picker-react';

const EMOJI_THEME = { theme: 'dark' };

const MessageInput = () => {
  const { sendMessage, emitTyping } = useChat();
  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingRef = useRef(false);
  const typingTimer = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  }, [text]);

  const handleTyping = useCallback(() => {
    if (!typingRef.current) {
      typingRef.current = true;
      emitTyping(true);
    }
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      typingRef.current = false;
      emitTyping(false);
    }, 1500);
  }, [emitTyping]);

  const handleChange = (e) => {
    setText(e.target.value);
    handleTyping();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = async () => {
    const content = text.trim();
    if (!content) return;
    setText('');
    emitTyping(false);
    typingRef.current = false;
    clearTimeout(typingTimer.current);
    await sendMessage(content, 'text');
    textareaRef.current?.focus();
  };

  const handleEmojiClick = (emojiData) => {
    setText((prev) => prev + emojiData.emoji);
    textareaRef.current?.focus();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      toast.error('File too large. Max 20MB.');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (ev) => {
          setUploadProgress(Math.round((ev.loaded * 100) / ev.total));
        },
      });

      const fileType = file.type.startsWith('image/') ? 'image'
        : file.type.startsWith('audio/') ? 'audio' : 'file';

      await sendMessage(
        text.trim() || '',
        fileType,
        { fileUrl: data.fileUrl, fileName: data.fileName, fileSize: data.fileSize }
      );
      setText('');
      toast.success('File sent!');
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      {/* Emoji picker */}
      {showEmoji && (
        <div className="emoji-picker-wrapper">
          <EmojiPicker
            onEmojiClick={handleEmojiClick}
            theme="dark"
            width={320}
            height={380}
            searchDisabled={false}
            skinTonesDisabled
            previewConfig={{ showPreview: false }}
          />
        </div>
      )}

      {/* Upload progress */}
      {uploading && (
        <div style={{ padding: '6px 16px 0', background: 'var(--bg-secondary)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
            Uploading… {uploadProgress}%
          </div>
          <div className="upload-progress">
            <div className="upload-progress-bar" style={{ width: `${uploadProgress}%` }} />
          </div>
        </div>
      )}

      <div className="message-input-area" onClick={() => setShowEmoji(false)}>
        {/* Emoji button */}
        <button
          className="btn-icon"
          onClick={(e) => { e.stopPropagation(); setShowEmoji((v) => !v); }}
          title="Emoji"
          style={{ fontSize: 22, flexShrink: 0, color: showEmoji ? 'var(--primary-light)' : undefined }}
        >😊</button>

        {/* File attach */}
        <button
          className="btn-icon"
          onClick={() => fileInputRef.current?.click()}
          title="Attach file"
          disabled={uploading}
          style={{ fontSize: 20, flexShrink: 0 }}
        >📎</button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,audio/*,.pdf,.doc,.docx,.txt"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        {/* Text input */}
        <textarea
          ref={textareaRef}
          className="message-input-box"
          placeholder="Type a message… (Shift+Enter for new line)"
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          rows={1}
        />

        {/* Send button */}
        <button
          className="send-btn"
          onClick={handleSend}
          disabled={!text.trim() && !uploading}
          title="Send message"
        >
          {text.trim()
            ? <span style={{ fontSize: 18 }}>➤</span>
            : <span style={{ fontSize: 20 }}>🎤</span>
          }
        </button>
      </div>
    </div>
  );
};

export default MessageInput;
