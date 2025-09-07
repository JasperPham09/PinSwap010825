import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert } from 'react-native';
import originalQuestions from '../docs/questions-quiz.json';
import { useNavigation } from '@react-navigation/native';


interface Question {
  id: number;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

function shuffleArray<T>(array: T[]): T[] {
  return [...array].sort(() => Math.random() - 0.5);
}

export default function QuizScreen() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number | undefined }>({});
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 5 phút
  const navigation = useNavigation();


  useEffect(() => {
    const shuffled = shuffleArray(originalQuestions);
    setQuestions(shuffled);
  }, []);

  // Bắt đầu đếm ngược
  useEffect(() => {
    if (submitted) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(true); // Tự động nộp
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [submitted]);

  const handleSelect = (questionId: number, optionIndex: number) => {
    if (!submitted) {
      setSelectedAnswers({ ...selectedAnswers, [questionId]: optionIndex });
    }
  };

  const handleSubmit = (auto = false) => {
    if (submitted) return;

    const total = questions.length;
    let correct = 0;
    questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.answer) correct++;
    });
    setSubmitted(true);
    Alert.alert(auto ? '⏰ Hết giờ!' : '🎉 Kết quả', `Bạn trả lời đúng ${correct}/${total} câu.`);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const renderItem = ({ item, index }: { item: Question; index: number }) => {
    const selectedOptionIndex = selectedAnswers[item.id];

    return (
      <View style={styles.card}>
        <Text style={styles.question}>{index + 1}. {item.question}</Text>
        {item.options.map((opt, idx) => {
          const isChosen = selectedOptionIndex === idx;
          const isCorrectAnswer = item.answer === idx;

          let bgColor = '#eee';
          if (submitted) {
            if (isCorrectAnswer) bgColor = '#c8f7c5';
            else if (isChosen) bgColor = '#ffc2c2';
          } else if (isChosen) {
            bgColor = '#d0e8ff';
          }

          return (
            <TouchableOpacity
              key={idx}
              style={[styles.option, { backgroundColor: bgColor }]}
              onPress={() => handleSelect(item.id, idx)}>
              <Text style={styles.optionText}>{String.fromCharCode(65 + idx)}. {opt}</Text>
            </TouchableOpacity>
          );
        })}
        {submitted && (
          <View style={styles.explanationBox}>
            <Text style={styles.explanation}><Text style={{ fontWeight: 'bold' }}>Giải thích:</Text> {item.explanation}</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.timerBox}>
        <Text style={styles.timerText}>⏱️ Thời gian còn lại: <Text style={{ fontWeight: 'bold' }}>{formatTime(timeLeft)}</Text></Text>
      </View>
      <FlatList
        data={questions}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 16 }}
      />
            {!submitted && (
        <TouchableOpacity style={styles.submitBtn} onPress={() => handleSubmit()}>
            <Text style={styles.submitText}>📤 Nộp bài</Text>
        </TouchableOpacity>
        )}

        {submitted && (
        <TouchableOpacity style={[styles.submitBtn, { backgroundColor: '#888' }]} onPress={() => navigation.goBack()}>
            <Text style={styles.submitText}>🔙 Quay lại</Text>
        </TouchableOpacity>
        )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f6f4',
  },
  timerBox: {
    padding: 12,
    backgroundColor: '#fffde7',
    borderBottomColor: '#ccc',
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  timerText: {
    fontSize: 16,
    color: '#333',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
  },
  question: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 10,
    color: '#2e3d49',
  },
  option: {
    padding: 12,
    marginVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  optionText: {
    fontSize: 15,
  },
  explanationBox: {
    marginTop: 12,
    backgroundColor: '#f1f8e9',
    padding: 10,
    borderRadius: 8,
  },
  explanation: {
    fontStyle: 'italic',
    color: '#455a64',
  },
  submitBtn: {
    backgroundColor: '#2e7d32',
    padding: 16,
    alignItems: 'center',
    margin: 16,
    borderRadius: 10,
  },
  submitText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
