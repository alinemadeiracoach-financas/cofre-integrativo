import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useColors } from '@/hooks/use-colors';
import { useTranslation } from '@/hooks/use-translation';

interface PdfReaderProps {
  title: string;
  author?: string;
  totalPages: number;
  onPageChange?: (page: number) => void;
  onBookmark?: (page: number) => void;
  onNote?: (page: number, note: string) => void;
  nightMode?: boolean;
  onNightModeToggle?: (enabled: boolean) => void;
}

export function PdfReader({
  title,
  author,
  totalPages,
  onPageChange,
  onBookmark,
  onNote,
  nightMode = false,
  onNightModeToggle,
}: PdfReaderProps) {
  const colors = useColors();
  const { t } = useTranslation();
  const [currentPage, setCurrentPage] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [fontSize, setFontSize] = useState(16);

  const handleNextPage = useCallback(() => {
    if (currentPage < totalPages) {
      const newPage = currentPage + 1;
      setCurrentPage(newPage);
      onPageChange?.(newPage);
    }
  }, [currentPage, totalPages, onPageChange]);

  const handlePreviousPage = useCallback(() => {
    if (currentPage > 1) {
      const newPage = currentPage - 1;
      setCurrentPage(newPage);
      onPageChange?.(newPage);
    }
  }, [currentPage, onPageChange]);

  const handleBookmark = useCallback(() => {
    if (!bookmarks.includes(currentPage)) {
      setBookmarks([...bookmarks, currentPage]);
      onBookmark?.(currentPage);
    }
  }, [currentPage, bookmarks, onBookmark]);

  const handleIncreaseFontSize = useCallback(() => {
    if (fontSize < 24) {
      setFontSize(fontSize + 2);
    }
  }, [fontSize]);

  const handleDecreaseFontSize = useCallback(() => {
    if (fontSize > 12) {
      setFontSize(fontSize - 2);
    }
  }, [fontSize]);

  const isBookmarked = bookmarks.includes(currentPage);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: nightMode ? colors.foreground : colors.background,
      }}
    >
      {/* Header */}
      <View
        style={{
          backgroundColor: colors.primary,
          paddingVertical: 12,
          paddingHorizontal: 16,
        }}
      >
        <Text
          style={{
            color: colors.background,
            fontSize: 16,
            fontWeight: '600',
          }}
          numberOfLines={1}
        >
          {title}
        </Text>
        {author && (
          <Text
            style={{
              color: colors.background,
              fontSize: 12,
              opacity: 0.8,
              marginTop: 4,
            }}
          >
            {author}
          </Text>
        )}
      </View>

      {/* Content Area */}
      <ScrollView
        style={{
          flex: 1,
          backgroundColor: nightMode ? '#1a1a1a' : colors.background,
        }}
        contentContainerStyle={{ padding: 16 }}
      >
        <Text
          style={{
            fontSize,
            lineHeight: fontSize * 1.5,
            color: nightMode ? '#e0e0e0' : colors.foreground,
          }}
        >
          {/* Placeholder for actual PDF content */}
          Página {currentPage} de {totalPages}
          {'\n\n'}
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
          incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
          exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
        </Text>
      </ScrollView>

      {/* Controls */}
      {showControls && (
        <View
          style={{
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            borderTopWidth: 1,
            padding: 12,
          }}
        >
          {/* Progress Bar */}
          <View
            style={{
              height: 4,
              backgroundColor: colors.border,
              borderRadius: 2,
              marginBottom: 12,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                height: '100%',
                width: `${(currentPage / totalPages) * 100}%`,
                backgroundColor: colors.primary,
              }}
            />
          </View>

          {/* Controls Row */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}
          >
            {/* Font Size */}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity
                onPress={handleDecreaseFontSize}
                style={{
                  padding: 8,
                  borderRadius: 6,
                  backgroundColor: colors.primary,
                }}
              >
                <Text style={{ color: colors.background, fontSize: 14 }}>A−</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleIncreaseFontSize}
                style={{
                  padding: 8,
                  borderRadius: 6,
                  backgroundColor: colors.primary,
                }}
              >
                <Text style={{ color: colors.background, fontSize: 14 }}>A+</Text>
              </TouchableOpacity>
            </View>

            {/* Page Info */}
            <Text style={{ color: colors.foreground, fontSize: 12 }}>
              {currentPage} / {totalPages}
            </Text>

            {/* Night Mode & Bookmark */}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity
                onPress={() => onNightModeToggle?.(!nightMode)}
                style={{
                  padding: 8,
                  borderRadius: 6,
                  backgroundColor: nightMode ? colors.primary : colors.border,
                }}
              >
                <Text style={{ fontSize: 16 }}>🌙</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleBookmark}
                style={{
                  padding: 8,
                  borderRadius: 6,
                  backgroundColor: isBookmarked ? colors.primary : colors.border,
                }}
              >
                <Text style={{ fontSize: 16 }}>{isBookmarked ? '🔖' : '📖'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Navigation Buttons */}
          <View
            style={{
              flexDirection: 'row',
              gap: 8,
            }}
          >
            <TouchableOpacity
              onPress={handlePreviousPage}
              disabled={currentPage === 1}
              style={{
                flex: 1,
                padding: 12,
                borderRadius: 8,
                backgroundColor: currentPage === 1 ? colors.border : colors.primary,
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: currentPage === 1 ? colors.muted : colors.background,
                  fontWeight: '600',
                }}
              >
                ← Anterior
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleNextPage}
              disabled={currentPage === totalPages}
              style={{
                flex: 1,
                padding: 12,
                borderRadius: 8,
                backgroundColor: currentPage === totalPages ? colors.border : colors.primary,
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: currentPage === totalPages ? colors.muted : colors.background,
                  fontWeight: '600',
                }}
              >
                Próximo →
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}
