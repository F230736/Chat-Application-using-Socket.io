import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import EmojiPicker from 'emoji-picker-react';

function EmojiPickerComponent({ onEmojiSelect, buttonClassName }) {
  const [showPicker, setShowPicker] = useState(false);
  const [pickerPosition, setPickerPosition] = useState({ top: 0, left: 0 });
  const buttonRef = useRef(null);
  const pickerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target) &&
          buttonRef.current && !buttonRef.current.contains(event.target)) {
        setShowPicker(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === 'Escape') setShowPicker(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleEmojiClick = (emojiData) => {
    onEmojiSelect(emojiData.emoji);
    setShowPicker(false);
  };

  const togglePicker = () => {
    if (!showPicker) {
      // Calculate position
      const rect = buttonRef.current?.getBoundingClientRect();
      if (rect) {
        setPickerPosition({
          top: rect.top - 410, // Height of picker + margin
          left: rect.left - 300, // Width of picker - button width
        });
      }
    }
    setShowPicker(!showPicker);
  };

  const isDarkMode = document.documentElement.getAttribute('data-theme') === 'dark';

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={buttonClassName || 'emoji-button'}
        onClick={togglePicker}
        aria-label="Open emoji picker"
      >
        😊
      </button>
      
      {showPicker && createPortal(
        <div 
          ref={pickerRef}
          style={{ 
            position: 'fixed',
            top: `${pickerPosition.top}px`,
            left: `${pickerPosition.left}px`,
            zIndex: 99999,
            boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
            borderRadius: '12px',
            overflow: 'hidden',
          }}
        >
          <EmojiPicker 
            onEmojiClick={handleEmojiClick}
            theme={isDarkMode ? 'dark' : 'light'}
            width={350}
            height={400}
            skinTonesDisabled={false}
            searchPlaceholder="Search emojis..."
            previewConfig={{
              showPreview: true,
              defaultEmoji: '😊',
              defaultCaption: 'Pick an emoji'
            }}
          />
        </div>,
        document.body
      )}
    </>
  );
}

export default EmojiPickerComponent;