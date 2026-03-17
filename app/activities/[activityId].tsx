import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState } from "react";

interface ActivityContent {
  question?: string;
  options?: string[];
  correctAnswer?: number;
}

export default function ActivityScreen() {
  const router = useRouter();
  const { activityId } = useLocalSearchParams();
  const { isAuthenticated } = useAuth();
  const colors = useColors();

  const activityIdNum = typeof activityId === "string" ? parseInt(activityId, 10) : 0;

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [textResponse, setTextResponse] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; message: string } | null>(null);

  const { data: activity, isLoading } = trpc.activities.getById.useQuery({
    id: activityIdNum,
  });

  const submitResponseMutation = trpc.activityResponses.submit.useMutation();

  const handleSubmitResponse = async () => {
    if (!isAuthenticated) {
      Alert.alert("Erro", "Você precisa estar logado para responder atividades");
      return;
    }

    let response = "";
    if (activity?.activityType === "multiple_choice") {
      if (selectedOption === null) {
        Alert.alert("Erro", "Selecione uma opção");
        return;
      }
      response = selectedOption.toString();
    } else {
      if (!textResponse.trim()) {
        Alert.alert("Erro", "Digite sua resposta");
        return;
      }
      response = textResponse;
    }

    setIsSubmitting(true);
    try {
      const result = await submitResponseMutation.mutateAsync({
        activityId: activityIdNum,
        response,
      });

      setSubmitted(true);
      setFeedback({
        isCorrect: result.isCorrect || false,
        message: result.feedback || "Resposta enviada com sucesso!",
      });
    } catch (error) {
      Alert.alert("Erro", "Falha ao enviar resposta");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="flex items-center justify-center p-6">
        <View className="gap-4 items-center">
          <Text className="text-2xl font-bold text-foreground text-center">
            Faça login para responder atividades
          </Text>
          <TouchableOpacity
            className="bg-primary px-8 py-3 rounded-full"
            onPress={() => router.push("/auth/login")}
          >
            <Text className="text-white font-semibold">Entrar</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  if (isLoading) {
    return (
      <ScreenContainer className="flex items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  if (!activity) {
    return (
      <ScreenContainer className="flex items-center justify-center p-6">
        <View className="gap-4 items-center">
          <Text className="text-2xl font-bold text-foreground text-center">
            Atividade não encontrada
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

  let activityContent: ActivityContent = {};
  try {
    activityContent = JSON.parse(activity.content);
  } catch {
    activityContent = { question: activity.content };
  }

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="flex-row items-center gap-3">
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-primary font-semibold text-lg">←</Text>
            </TouchableOpacity>
            <View className="flex-1">
              <Text className="text-2xl font-bold text-foreground">{activity.title}</Text>
              <Text className="text-sm text-muted">Página {activity.pageNumber}</Text>
            </View>
          </View>

          {/* Activity Description */}
          {activity.description && (
            <View className="bg-surface rounded-lg p-4 border border-border">
              <Text className="text-sm text-foreground">{activity.description}</Text>
            </View>
          )}

          {/* Activity Content */}
          <View className="bg-surface rounded-lg p-4 border border-border gap-4">
            {activityContent.question && (
              <Text className="text-base font-semibold text-foreground">
                {activityContent.question}
              </Text>
            )}

            {activity.activityType === "multiple_choice" && activityContent.options ? (
              <View className="gap-3">
                {activityContent.options.map((option, index) => (
                  <TouchableOpacity
                    key={index}
                    className={`p-4 rounded-lg border-2 ${
                      selectedOption === index
                        ? "bg-primary border-primary"
                        : "bg-background border-border"
                    }`}
                    onPress={() => !submitted && setSelectedOption(index)}
                    disabled={submitted}
                  >
                    <Text
                      className={`font-semibold ${
                        selectedOption === index ? "text-white" : "text-foreground"
                      }`}
                    >
                      {String.fromCharCode(65 + index)}) {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <TextInput
                placeholder="Digite sua resposta aqui..."
                placeholderTextColor={colors.muted}
                value={textResponse}
                onChangeText={setTextResponse}
                multiline
                numberOfLines={activity.activityType === "essay" ? 6 : 3}
                className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
                textAlignVertical="top"
                editable={!submitted}
              />
            )}
          </View>

          {/* Feedback */}
          {submitted && feedback && (
            <View
              className={`rounded-lg p-4 border ${
                feedback.isCorrect
                  ? "bg-success/10 border-success"
                  : "bg-error/10 border-error"
              }`}
            >
              <View className="flex-row gap-2 items-start">
                <Text className="text-2xl">
                  {feedback.isCorrect ? "✅" : "❌"}
                </Text>
                <View className="flex-1">
                  <Text
                    className={`font-semibold ${
                      feedback.isCorrect ? "text-success" : "text-error"
                    }`}
                  >
                    {feedback.isCorrect ? "Correto!" : "Incorreto"}
                  </Text>
                  <Text className="text-sm text-foreground mt-1">
                    {feedback.message}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Submit Button */}
          {!submitted ? (
            <TouchableOpacity
              className={`py-4 rounded-lg items-center ${
                isSubmitting ? "bg-muted" : "bg-primary"
              }`}
              onPress={handleSubmitResponse}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-semibold text-base">Enviar Resposta</Text>
              )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              className="py-4 rounded-lg items-center border border-border"
              onPress={() => router.back()}
            >
              <Text className="text-foreground font-semibold text-base">Voltar</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
