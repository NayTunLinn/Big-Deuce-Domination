'use client';

import AppHeader from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';

export default function TutorialPage() {
  const router = useRouter();

  const startInteractiveTutorial = () => {
    router.push('/game/tutorial?tutorial=true');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <main className="flex-1">
        <div className="container mx-auto py-8">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-3xl">How to Play Big Two</CardTitle>
              <CardDescription>
                Learn the rules and become a master of Big Deuce Domination.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 prose prose-invert max-w-none">
              <div>
                <h3 className="font-headline text-xl text-accent">Objective</h3>
                <p>The goal of Big Two is to be the first player to get rid of all your cards.</p>
              </div>
              <div>
                <h3 className="font-headline text-xl text-accent">Card Ranking</h3>
                <p>Cards are ranked by number, then by suit. The ranking is as follows (from low to high):</p>
                <ul>
                  <li><strong>Rank:</strong> 3, 4, 5, 6, 7, 8, 9, 10, J, Q, K, A, 2</li>
                  <li><strong>Suit:</strong> Diamonds (♦), Clubs (♣), Hearts (♥), Spades (♠)</li>
                </ul>
                <p>This means the 3 of Diamonds is the lowest card, and the 2 of Spades is the highest card (The Big Deuce).</p>
              </div>
              <div>
                <h3 className="font-headline text-xl text-accent">Gameplay</h3>
                <p>The player with the 3 of Diamonds starts the first round by playing it as a single, pair, or part of a five-card hand. Play proceeds counter-clockwise. Each player must play a higher-ranking card or combination of the same number of cards, or pass. If all players pass, the player who played the last hand starts a new round with any valid combination.</p>
              </div>
              <div>
                <h3 className="font-headline text-xl text-accent">Valid Combinations</h3>
                <ul className="list-disc pl-5 space-y-2">
                    <li><strong>Single:</strong> One card.</li>
                    <li><strong>Pair:</strong> Two cards of the same rank.</li>
                    <li><strong>Triple:</strong> Three cards of the same rank.</li>
                    <li><strong>Five-Card Hands (in increasing order):</strong>
                        <ul className="list-circle pl-5 mt-2">
                            <li><strong>Straight:</strong> 5 cards in a sequence. (e.g., 3-4-5-6-7)</li>
                            <li><strong>Flush:</strong> 5 cards of the same suit.</li>
                            <li><strong>Full House:</strong> A triple and a pair.</li>
                            <li><strong>Four-of-a-Kind:</strong> Four cards of the same rank plus any fifth card.</li>
                            <li><strong>Straight Flush:</strong> 5 cards in a sequence of the same suit.</li>
                        </ul>
                    </li>
                </ul>
              </div>
              <div className="text-center pt-4">
                <Button size="lg" onClick={startInteractiveTutorial}>
                  Start Interactive Tutorial
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
