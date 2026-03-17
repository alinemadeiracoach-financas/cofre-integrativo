import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  FlatList,
} from "react-native";
import { trpc } from "@/lib/trpc";

interface SearchFilters {
  query: string;
  genres: string[];
  author: string;
  minPrice: number;
  maxPrice: number;
}

const GENRES = [
  "Ficção Científica",
  "Romance",
  "Mistério",
  "Fantasia",
  "Educação",
  "Negócios",
  "Desenvolvimento Pessoal",
  "História",
  "Poesia",
  "Técnico",
];

export default function AdvancedSearchScreen() {
  const router = useRouter();
  const colors = useColors();

  const [filters, setFilters] = useState<SearchFilters>({
    query: "",
    genres: [],
    author: "",
    minPrice: 0,
    maxPrice: 500,
  });

  const [results, setResults] = useState<any[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  // Query para buscar e-books com filtros
  const searchQuery = trpc.ebooks.search.useQuery(
    {
      query: filters.query,
      genres: filters.genres,
      author: filters.author,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
    },
    {
      enabled: hasSearched,
    }
  );

  const handleSearch = () => {
    setHasSearched(true);
  };

  const handleGenreToggle = (genre: string) => {
    setFilters((prev) => ({
      ...prev,
      genres: prev.genres.includes(genre)
        ? prev.genres.filter((g) => g !== genre)
        : [...prev.genres, genre],
    }));
  };

  const handleReset = () => {
    setFilters({
      query: "",
      genres: [],
      author: "",
      minPrice: 0,
      maxPrice: 500,
    });
    setHasSearched(false);
    setResults([]);
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-4">
          {/* Header */}
          <View className="flex-row items-center gap-3 mb-2">
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-2xl">←</Text>
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-foreground flex-1">
              Busca Avançada
            </Text>
          </View>

          {/* Search Input */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">
              Buscar por título ou palavra-chave
            </Text>
            <TextInput
              placeholder="Digite aqui..."
              placeholderTextColor={colors.muted}
              value={filters.query}
              onChangeText={(text) =>
                setFilters((prev) => ({ ...prev, query: text }))
              }
              className="bg-surface border border-border rounded-lg p-3 text-foreground"
            />
          </View>

          {/* Author Filter */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">
              Filtrar por Autor
            </Text>
            <TextInput
              placeholder="Nome do autor..."
              placeholderTextColor={colors.muted}
              value={filters.author}
              onChangeText={(text) =>
                setFilters((prev) => ({ ...prev, author: text }))
              }
              className="bg-surface border border-border rounded-lg p-3 text-foreground"
            />
          </View>

          {/* Genre Filter */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">
              Gêneros
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {GENRES.map((genre) => (
                <TouchableOpacity
                  key={genre}
                  onPress={() => handleGenreToggle(genre)}
                  className={`px-3 py-2 rounded-full border ${
                    filters.genres.includes(genre)
                      ? "bg-primary border-primary"
                      : "bg-surface border-border"
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      filters.genres.includes(genre)
                        ? "text-background"
                        : "text-foreground"
                    }`}
                  >
                    {genre}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Price Range Filter */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">
              Faixa de Preço
            </Text>
            <View className="flex-row gap-3 items-center">
              <View className="flex-1">
                <Text className="text-xs text-muted mb-1">Mínimo</Text>
                <TextInput
                  placeholder="R$ 0"
                  placeholderTextColor={colors.muted}
                  value={filters.minPrice.toString()}
                  onChangeText={(text) =>
                    setFilters((prev) => ({
                      ...prev,
                      minPrice: parseInt(text) || 0,
                    }))
                  }
                  keyboardType="decimal-pad"
                  className="bg-surface border border-border rounded-lg p-3 text-foreground"
                />
              </View>
              <View className="flex-1">
                <Text className="text-xs text-muted mb-1">Máximo</Text>
                <TextInput
                  placeholder="R$ 500"
                  placeholderTextColor={colors.muted}
                  value={filters.maxPrice.toString()}
                  onChangeText={(text) =>
                    setFilters((prev) => ({
                      ...prev,
                      maxPrice: parseInt(text) || 500,
                    }))
                  }
                  keyboardType="decimal-pad"
                  className="bg-surface border border-border rounded-lg p-3 text-foreground"
                />
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View className="flex-row gap-3 mt-2">
            <TouchableOpacity
              onPress={handleSearch}
              className="flex-1 bg-primary rounded-lg p-3 items-center"
            >
              <Text className="text-background font-semibold">Buscar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleReset}
              className="flex-1 bg-surface border border-border rounded-lg p-3 items-center"
            >
              <Text className="text-foreground font-semibold">Limpar</Text>
            </TouchableOpacity>
          </View>

          {/* Results */}
          {hasSearched && (
            <View className="mt-4">
              <Text className="text-lg font-bold text-foreground mb-3">
                Resultados ({searchQuery.data?.length || 0})
              </Text>

              {searchQuery.isLoading && (
                <Text className="text-muted text-center">Buscando...</Text>
              )}

              {searchQuery.data && searchQuery.data.length === 0 && (
                <Text className="text-muted text-center">
                  Nenhum e-book encontrado com esses filtros.
                </Text>
              )}

              {searchQuery.data && searchQuery.data.length > 0 && (
                <FlatList
                  data={searchQuery.data}
                  keyExtractor={(item) => item.id.toString()}
                  scrollEnabled={false}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      onPress={() =>
                        router.push(`/ebook-details/${item.id}`)
                      }
                      className="bg-surface border border-border rounded-lg p-3 mb-2 flex-row gap-3"
                    >
                      <View className="flex-1">
                        <Text className="text-base font-semibold text-foreground">
                          {item.title}
                        </Text>
                        <Text className="text-sm text-muted">
                          {item.author}
                        </Text>
                        <View className="flex-row items-center justify-between mt-2">
                          <Text className="text-sm font-semibold text-primary">
                            R$ {(item.price / 100).toFixed(2)}
                          </Text>
                          <Text className="text-xs bg-primary text-background px-2 py-1 rounded">
                            {item.category}
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  )}
                />
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
