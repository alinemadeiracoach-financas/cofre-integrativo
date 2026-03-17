import { View, Text, TouchableOpacity, ActivityIndicator, ScrollView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState, useEffect } from "react";
import { useKeepAwake } from "expo-keep-awake";

export default function ReaderScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { isAuthenticated } = useAuth();
  const colors = useColors();
  useKeepAwake();

  const ebookId = typeof id === "string" ? parseInt(id, 10) : 0;

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(100);
  const [showMenu, setShowMenu] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showListsModal, setShowListsModal] = useState(false);

  const { data: readingLists } = trpc.readingLists.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const addToListMutation = trpc.readingLists.addItem.useMutation();

  const { data: ebook, isLoading: ebookLoading } = trpc.ebooks.getById.useQuery({
    id: ebookId,
  });

  const { data: readingProgress } = trpc.readingProgress.get.useQuery(
    { ebookId },
    { enabled: isAuthenticated }
  );

  const updateProgressMutation = trpc.readingProgress.update.useMutation();

  useEffect(() => {
    if (readingProgress) {
      setCurrentPage(readingProgress.currentPage || 1);
      setTotalPages(readingProgress.totalPages || 100);
    }
  }, [readingProgress]);

  const handlePageChange = (newPage: number) => {
    const page = Math.max(1, Math.min(newPage, totalPages));
    setCurrentPage(page);

    const percentageRead = Math.round((page / totalPages) * 100);
    updateProgressMutation.mutate({
      ebookId,
      currentPage: page,
      totalPages,
      percentageRead,
    });
  };

  if (ebookLoading) {
    return (
      <ScreenContainer className="flex items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  if (!ebook) {
    return (
      <ScreenContainer className="flex items-center justify-center p-6">
        <View className="gap-4 items-center">
          <Text className="text-2xl font-bold text-foreground text-center">
            E-book não encontrado
          </Text>
          <TouchableOpacity
            className="bg-primary px-8 py-3 rounded-full"
            onPress={() => router.back()}
          >
            <Text className="text-white font-semibold">Voltar</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  const percentageRead = Math.round((currentPage / totalPages) * 100);

  return (
    <ScreenContainer className={isDarkMode ? "bg-black" : "bg-white"}>
      <View className="flex-1 flex-col">
        {/* Header */}
        {showMenu && (
          <View className="bg-surface border-b border-border px-4 py-3 flex-row items-center justify-between">
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-primary font-semibold">← Voltar</Text>
            </TouchableOpacity>
            <Text className="text-sm font-semibold text-foreground flex-1 text-center">
              {ebook.title}
            </Text>
            <TouchableOpacity onPress={() => setShowMenu(false)}>
              <Text className="text-muted text-lg">✕</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Reader Content */}
        <ScrollView className="flex-1 px-4 py-6">
          <Text
            style={{ fontSize }}
            className={isDarkMode ? "text-white" : "text-foreground"}
          >
            {/* Placeholder for actual PDF/EPUB content */}
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
            exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
            {"\n\n"}
            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat
            nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui
            officia deserunt mollit anim id est laborum.
            {"\n\n"}
            Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque
            laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi
            architecto beatae vitae dicta sunt explicabo.
          </Text>
        </ScrollView>

        {/* Bottom Controls */}
        <View className="bg-surface border-t border-border px-4 py-4 gap-3">
          {/* Progress Bar */}
          <View className="gap-2">
            <View className="h-1 bg-border rounded-full overflow-hidden">
              <View
                className="h-full bg-primary"
                style={{ width: `${percentageRead}%` }}
              />
            </View>
            <View className="flex-row justify-between">
              <Text className="text-xs text-muted">
                Página {currentPage} de {totalPages}
              </Text>
              <Text className="text-xs text-muted">{percentageRead}%</Text>
            </View>
          </View>

          {/* Navigation Controls */}
          <View className="flex-row items-center justify-between gap-3">
            <TouchableOpacity
              className="flex-1 bg-primary py-3 rounded-lg items-center"
              onPress={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <Text className="text-white font-semibold">← Anterior</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="px-4 py-3 bg-surface border border-border rounded-lg"
              onPress={() => setShowMenu(!showMenu)}
            >
              <Text className="text-foreground font-semibold">⋮</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-1 bg-primary py-3 rounded-lg items-center"
              onPress={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              <Text className="text-white font-semibold">Próxima →</Text>
            </TouchableOpacity>
          </View>

          {/* Menu Options */}
          {showMenu && (
            <View className="bg-surface border border-border rounded-lg p-3 gap-2">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-muted">Tamanho da Fonte</Text>
                <View className="flex-row gap-2">
                  <TouchableOpacity
                    className="px-3 py-1 bg-primary rounded"
                    onPress={() => setFontSize(Math.max(12, fontSize - 2))}
                  >
                    <Text className="text-white text-xs">A-</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    className="px-3 py-1 bg-primary rounded"
                    onPress={() => setFontSize(Math.min(24, fontSize + 2))}
                  >
                    <Text className="text-white text-xs">A+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-muted">Modo Noturno</Text>
                <TouchableOpacity
                  className={`px-4 py-2 rounded ${isDarkMode ? "bg-primary" : "bg-border"}`}
                  onPress={() => setIsDarkMode(!isDarkMode)}
                >
                  <Text className={isDarkMode ? "text-white text-xs" : "text-foreground text-xs"}>
                    {isDarkMode ? "ON" : "OFF"}
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                className="px-4 py-2 bg-surface border border-border rounded"
                onPress={() => router.push(`/annotations/${ebookId}` as any)}  
              >
                <Text className="text-foreground text-sm">📝 Adicionar Anotação</Text>
              </TouchableOpacity>

              <TouchableOpacity className="px-4 py-2 bg-surface border border-border rounded">
                <Text className="text-foreground text-sm">📋 Ver Atividades</Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="px-4 py-2 bg-primary rounded"
                onPress={() => setShowListsModal(true)}
              >
                <Text className="text-white text-sm">📚 Adicionar à Lista</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Lists Modal */}
          {showListsModal && (
            <View className="bg-surface border border-border rounded-lg p-4 gap-3">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-lg font-semibold text-foreground">Adicionar à Lista</Text>
                <TouchableOpacity onPress={() => setShowListsModal(false)}>
                  <Text className="text-2xl">✕</Text>
                </TouchableOpacity>
              </View>
              {readingLists && readingLists.length > 0 ? (
                <View className="gap-2">
                  {readingLists.map((list: any) => (
                    <TouchableOpacity
                      key={list.id}
                      className="bg-background border border-border rounded-lg p-3 flex-row items-center gap-2"
                      onPress={async () => {
                        try {
                          await addToListMutation.mutateAsync({
                            listId: list.id,
                            ebookId,
                          });
                          setShowListsModal(false);
                        } catch (error) {
                          console.error(error);
                        }
                      }}
                    >
                      <View
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: list.color }}
                      />
                      <Text className="text-foreground font-semibold flex-1">{list.name}</Text>
                      {addToListMutation.isPending && (
                        <ActivityIndicator size="small" color={colors.primary} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <Text className="text-muted text-center py-4">Nenhuma lista criada</Text>
              )}
            </View>
          )}
        </View>
      </View>
    </ScreenContainer>
  );
}
