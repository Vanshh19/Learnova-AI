import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import documentService from '../../services/documentService';
import quizService from '../../services/quizService';
import QuizCard from '../../components/quizzes/QuizCard';
import PageHeader from '../../components/common/PageHeader';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';

const QuizListPage = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const docs = await documentService.getDocuments();
        const results = await Promise.all(docs.map((d) => quizService.getQuizzesForDocument(d._id)));
        setQuizzes(results.flatMap((r) => r.data));
      } catch {
        toast.error('Failed to fetch quizzes.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleDelete = async (quiz) => {
    if (!window.confirm(`Delete "${quiz.title}"?`)) return;
    try {
      await quizService.deleteQuiz(quiz._id);
      setQuizzes((prev) => prev.filter((q) => q._id !== quiz._id));
    } catch {
      toast.error('Failed to delete quiz.');
    }
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader title="All Quizzes" />
      {quizzes.length === 0 ? (
        <EmptyState title="No Quizzes Yet" description="Open a document and generate a quiz." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quizzes.map((quiz) => (
            <QuizCard key={quiz._id} quiz={quiz} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
};

export default QuizListPage;