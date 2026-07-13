import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

// Sticker categories
const STICKERS = {
  'Happy': ['😊', '😄', '😁', '😆', '😅', '😂', '🤣', '😍', '🥰', '😘'],
  'Sad': ['😢', '😭', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖'],
  'Angry': ['😡', '😠', '🤬', '😤', '😾', '👿', '💢', '👺', '👹', '🤡'],
  'Love': ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '💔', '❤️‍🔥', '💕'],
  'Celebrate': ['🎉', '🎊', '🎈', '🎁', '🥳', '🎂', '🍾', '✨', '⭐', '🌟'],
  'Animals': ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯'],
  'Food': ['🍕', '🍔', '🍟', '🌭', '🍿', '🧁', '🍩', '🍪', '☕', '🍺'],
  'Sports': ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🏉', '🎱', '🏆', '🥇'],
};

const STICKER_CATEGORIES = Object.keys(STICKERS);

function StickerPicker({ onStickerSelect, buttonClassName }) {
  const [showPicker, setShowPicker] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(STICKER_CATEGORIES[0]);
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

  const handleStickerClick = (sticker) => {
    onStickerSelect(sticker);
    setShowPicker(false);
  };

  const togglePicker = () => {
    if (!showPicker) {
      const rect = buttonRef.current?.getBoundingClientRect();
      if (rect) {
        setPickerPosition({
          top: rect.top - 430,
          left: rect.left - 280,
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
        className={buttonClassName || 'sticker-button'}
        onClick={togglePicker}
        aria-label="Open sticker picker"
      >
        😃
      </button>

      {showPicker && createPortal(
        <div 
          ref={pickerRef}
          style={{
            position: 'fixed',
            top: `${pickerPosition.top}px`,
            left: `${pickerPosition.left}px`,
            zIndex: 99999,
            background: isDarkMode ? '#1a1a1a' : '#ffffff',
            borderRadius: '12px',
            padding: '12px',
            boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
            width: '320px',
            maxHeight: '420px',
            overflow: 'hidden',
            border: `1px solid ${isDarkMode ? '#3a3a3a' : '#e8ecf1'}`
          }}
        >
          {/* Category tabs */}
          <div style={{
            display: 'flex',
            gap: '4px',
            overflowX: 'auto',
            paddingBottom: '10px',
            marginBottom: '10px',
            borderBottom: `1px solid ${isDarkMode ? '#3a3a3a' : '#e8ecf1'}`,
            flexWrap: 'nowrap',
            scrollbarWidth: 'thin'
          }}>
            {STICKER_CATEGORIES.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                style={{
                  padding: '4px 12px',
                  borderRadius: '20px',
                  border: selectedCategory === category ? '2px solid #25D366' : `1px solid ${isDarkMode ? '#3a3a3a' : '#e8ecf1'}`,
                  background: selectedCategory === category ? 'rgba(37, 211, 102, 0.1)' : 'transparent',
                  color: isDarkMode ? '#e4e6eb' : '#1a1a2e',
                  fontSize: '12px',
                  fontWeight: selectedCategory === category ? '600' : '400',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  width: 'auto',
                  padding: '6px 14px'
                }}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Stickers grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 1fr)',
            gap: '8px',
            overflowY: 'auto',
            maxHeight: '300px',
            padding: '4px'
          }}>
            {STICKERS[selectedCategory]?.map((sticker, index) => (
              <button
                key={index}
                onClick={() => handleStickerClick(sticker)}
                style={{
                  fontSize: '32px',
                  padding: '8px',
                  background: 'transparent',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = isDarkMode ? '#2d2d2d' : '#f5f6f8';
                  e.currentTarget.style.transform = 'scale(1.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                {sticker}
              </button>
            ))}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

export default StickerPicker;