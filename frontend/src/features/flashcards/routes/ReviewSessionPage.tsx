import { useState } from 'react';
import { Navigate, useParams } from 'react-router';
import { ErrorState } from '@/shared/components/ErrorState';
import { SectionSpinner } from '@/shared/components/Spinner';
import { parseIdParam } from '@/shared/lib/params';
import { useReviewQueue } from '../api/queries';
import { ReviewSession } from '../components/ReviewSession';
import { flashcardPaths } from '../model/paths';

export function ReviewSessionPage() {
  const setId = parseIdParam(useParams().setId);
  if (setId === null) {
    return <Navigate to={flashcardPaths.list} replace />;
  }
  return <ReviewSessionLoader setId={setId} />;
}

function ReviewSessionLoader({ setId }: { setId: number }) {
  const queue = useReviewQueue(setId);
  const [round, setRound] = useState(0);
  const back = { to: flashcardPaths.set(setId), label: 'Back to set' };

  if (queue.isPending) {
    return <SectionSpinner />;
  }
  if (queue.isError) {
    return <ErrorState message={queue.error.message} onRetry={() => void queue.refetch()} back={back} />;
  }
  if (queue.data.length === 0) {
    return (
      <ErrorState
        title="Nothing to review"
        message="You are all caught up. Come back later, or add more cards to this set."
        back={back}
      />
    );
  }

  const continueStudying = async () => {
    const result = await queue.refetch();
    if (result.isSuccess) {
      setRound((current) => current + 1);
    }
  };

  return (
    <ReviewSession
      key={round}
      setId={setId}
      items={queue.data}
      isLoadingMore={queue.isFetching}
      onContinue={() => void continueStudying()}
    />
  );
}