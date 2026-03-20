import { ScrollView, Text, View, TouchableOpacity, FlatList, ActivityIndicator, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { LanguageSelectorButton } from "@/components/language-selector-button";
import { useTranslate } from "@/hooks/use-translation";
import { useState } from "react";

export default function StoreScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: ebooks, isLoading } = trpc.ebooks.list.useQuery();

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="flex items-center justify-center p-6">
        <View className="gap-4 items-center">
          <Text className="text-2xl font-bold text-foreground text-center">
            Faça login para acessar a loja
          </Text>
              <TouchableOpacity
                className="bg-primary px-8 py-3 rounded-full"
                onPress={() => router.push("/(tabs)")}
          >
            <Text className="text-white font-semibold">Entrar</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  const filteredEbooks = ebooks?.filter(book =>
    book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.author.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const { t } = useTranslate();

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-4">
          {/* Header with Language Selector */}
          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-3xl font-bold text-foreground">{t('store.title', 'Loja')}</Text>
                <Text className="text-base text-muted mt-1">{t('store.subtitle', 'Descubra novos e-books')}</Text>
              </View>
              <LanguageSelectorButton compact={true} />
            </View>
          </View>

          {/* Search Bar */}
          <View className="gap-2">
            <View className="bg-surface rounded-lg border border-border px-4 py-3 flex-row items-center">
              <TextInput
                placeholder={t('store.searchPlaceholder', 'Buscar por título ou autor...')}
                placeholderTextColor={colors.muted}
                value={searchQuery}
                onChangeText={setSearchQuery}
                className="flex-1 text-foreground"
              />
            </View>
            <TouchableOpacity
              className="bg-primary rounded-lg p-3 items-center"
              onPress={() => router.push("/search/advanced")}
            >
              <Text className="text-background font-semibold">🔍 {t('store.advancedSearch', 'Busca Avançada')}</Text>
            </TouchableOpacity>
          </View>

          {/* E-books List */}
          {isLoading ? (
            <ActivityIndicator size="large" color={colors.primary} />
          ) : filteredEbooks.length > 0 ? (
            <FlatList
              data={filteredEbooks}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              renderItem={({ item }) => (
                  <TouchableOpacity
                    className="bg-surface rounded-lg p-4 mb-3 border border-border"
                    onPress={() => router.push(`/ebook-details/${item.id}`)}
                >
                  <View className="flex-row gap-4">
                    {/* Cover Image Placeholder */}
                    <View className="w-16 h-24 bg-primary rounded-lg items-center justify-center">
                      <Text className="text-2xl">📖</Text>
                    </View>

                    {/* Book Info */}
                    <View className="flex-1 justify-between">
                      <View>
                        <Text className="text-lg font-semibold text-foreground">{item.title}</Text>
                        <Text className="text-sm text-muted mt-1">{item.author}</Text>
                        <Text className="text-xs text-muted mt-2">{item.category}</Text>
                      </View>

                      {/* Price and Button */}
                      <View className="flex-row items-center justify-between">
                        <Text className="text-lg font-bold text-primary">
                          R$ {(item.price / 100).toFixed(2)}
                        </Text>
                        <TouchableOpacity className="bg-primary px-4 py-2 rounded-lg">
                          <Text className="text-white font-semibold text-sm">Comprar</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              )}
            />
          ) : (
            <View className="bg-surface rounded-lg p-6 items-center gap-3 border border-border">
              <Text className="text-base text-muted text-center">
                {searchQuery ? "Nenhum e-book encontrado" : "Nenhum e-book disponível"}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
