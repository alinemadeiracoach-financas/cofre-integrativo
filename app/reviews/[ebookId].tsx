import { useLocalSearchParams, useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, FlatList } from "react-native";

export default function ReviewsScreen() {
  const router = useRouter();
  const { ebookId } = useLocalSearchParams();
  const { isAuthenticated } = useAuth();
  const colors = useColors();

  const ebookIdNum = typeof ebookId === "string" ? parseInt(ebookId, 10) : 0;
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [hoveredRating, setHoveredRating] = useState(0);

  const { data: reviews, isLoading: reviewsLoading } = trpc.reviews.getByEbook.useQuery({
    ebookId: ebookIdNum,
  });

  const { data: userReview } = trpc.reviews.getUserReview.useQuery(
    { ebookId: ebookIdNum },
    { enabled: isAuthenticated }
  );

  const { data: averageRating } = trpc.reviews.getAverageRating.useQuery({
    ebookId: ebookIdNum,
  });

  const createReviewMutation = trpc.reviews.createOrUpdate.useMutation();

  const handleSubmitReview = async () => {
    if (rating === 0) return;
    try {
      await createReviewMutation.mutateAsync({
        ebookId: ebookIdNum,
        rating,
        comment: comment || undefined,
      });
      setRating(0);
      setComment("");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="flex-row items-center gap-3">
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-2xl">←</Text>
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-foreground flex-1">Avaliações</Text>
          </View>

          {/* Average Rating */}
          {averageRating !== undefined && (
            <View className="bg-surface rounded-lg p-4 border border-border gap-2">
              <Text className="text-sm text-muted">Avaliação Média</Text>
              <View className="flex-row items-center gap-2">
                <Text className="text-4xl font-bold text-primary">{averageRating}</Text>
                <View className="flex-row gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Text
                      key={star}
                      className={star <= Math.round(averageRating) ? "text-2xl" : "text-2xl opacity-30"}
                    >
                      ⭐
                    </Text>
                  ))}
                </View>
              </View>
              <Text className="text-xs text-muted">
                {reviews?.length || 0} avaliação{reviews && reviews.length !== 1 ? "ões" : ""}
              </Text>
            </View>
          )}

          {/* User Review Form */}
          {isAuthenticated && (
            <View className="bg-surface rounded-lg p-4 border border-border gap-3">
              <Text className="text-lg font-semibold text-foreground">
                {userReview ? "Sua Avaliação" : "Deixe uma Avaliação"}
              </Text>

              {/* Rating Stars */}
              <View className="flex-row gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => setRating(star)}
                  >
                    <Text
                      className="text-3xl"
                      style={{
                        opacity: star <= rating ? 1 : 0.3,
                      }}
                    >
                      ⭐
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Comment Input */}
              <TextInput
                className="bg-background border border-border rounded-lg p-3 text-foreground"
                placeholder="Compartilhe sua opinião (opcional)"
                placeholderTextColor={colors.muted}
                value={comment}
                onChangeText={setComment}
                multiline
                numberOfLines={4}
                style={{ color: colors.foreground }}
              />

              {/* Submit Button */}
              <TouchableOpacity
                className="bg-primary rounded-lg p-3 items-center"
                onPress={handleSubmitReview}
                disabled={rating === 0 || createReviewMutation.isPending}
              >
                {createReviewMutation.isPending ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white font-semibold">
                    {userReview ? "Atualizar Avaliação" : "Enviar Avaliação"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Reviews List */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Avaliações dos Usuários</Text>
            {reviewsLoading ? (
              <ActivityIndicator size="large" color={colors.primary} />
            ) : reviews && reviews.length > 0 ? (
              <FlatList
                data={reviews}
                keyExtractor={(item) => item.id.toString()}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View className="bg-surface rounded-lg p-4 border border-border mb-3 gap-2">
                    <View className="flex-row items-center justify-between">
                      <View className="flex-row gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Text
                            key={star}
                            className={star <= item.rating ? "text-lg" : "text-lg opacity-30"}
                          >
                            ⭐
                          </Text>
                        ))}
                      </View>
                      <Text className="text-xs text-muted">
                        {new Date(item.createdAt).toLocaleDateString("pt-BR")}
                      </Text>
                    </View>
                    {item.comment && (
                      <Text className="text-sm text-foreground">{item.comment}</Text>
                    )}
                  </View>
                )}
              />
            ) : (
              <View className="bg-surface rounded-lg p-6 items-center border border-border">
                <Text className="text-muted text-center">Nenhuma avaliação ainda</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
