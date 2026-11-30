import { MAX_CARDS_PER_SESSION, stageOf, type ReviewItem } from '../model/review';
import { flashcardApi } from './flashcardApi';

/**
 * Builds the cards for one review session with two requests, whatever the session size.
 * The due list says which cards are due (and their SM-2 state); the card list has their text.
 */
export async function loadReviewQueue(userId: number, setId: number): Promise<ReviewItem[]> {
  const [due, cards] = await Promise.all([flashcardApi.getDue(userId, setId), flashcardApi.listCards(setId)]);
  const cardById = new Map(cards.map((card) => [card.id, card]));

  return due
    .flatMap((progress) => {
      const card = cardById.get(progress.flashcardId);
      return card ? [{ card, stage: stageOf(progress) }] : [];
    })
    .slice(0, MAX_CARDS_PER_SESSION);
}