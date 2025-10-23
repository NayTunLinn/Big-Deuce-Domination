'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { generateBigTwoStrategy } from '@/ai/flows/generate-big-two-strategy';
import { PlayerHand } from '@/components/game/player-hand';
import { CardDisplay } from '@/components/game/card-display';
import AppHeader from '@/components/layout/header';
import { Card, Player, Message } from '@/lib/types';
import { sortCards, dealCards, mockPlayers, isValidPlay, findPossibleMoves } from '@/lib/game-logic';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, Crown, Loader2, MessageSquare, Send, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AnimatePresence, motion } from 'framer-motion';

function OpponentDisplay({ player, position, isActive, isThinking }: { player: Player, position: string, isActive: boolean, isThinking: boolean }) {
  return (
    <div className={`absolute ${position} flex flex-col items-center space-y-2`}>
      <div className="relative">
        <Avatar className={`h-16 w-16 border-2 ${isActive ? 'border-accent' : 'border-transparent'}`}>
          <AvatarImage src={player.avatarUrl} />
          <AvatarFallback>{player.name.charAt(0)}</AvatarFallback>
        </Avatar>
        {isThinking && (
          <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-white" />
          </div>
        )}
      </div>
      <div className="text-center">
        <p className="font-semibold">{player.name}</p>
        <p className="text-sm text-muted-foreground">{player.cardCount} cards</p>
      </div>
      <div className="flex space-x-1">
        {Array.from({ length: player.cardCount }).map((_, i) => (
          <div key={i} className="w-2 h-8 bg-secondary rounded-sm opacity-50" />
        )).slice(0, 5)}
        {player.cardCount > 5 && <p className="text-xs self-end">...</p>}
      </div>
    </div>
  );
}

function PlayArea({ lastPlayedHand }: { lastPlayedHand: Card[] }) {
  const sortedHand = useMemo(() => sortCards(lastPlayedHand), [lastPlayedHand]);
  const cardWidthRem = 5;
  const overlapRem = 3;
  const handWidth = sortedHand.length > 0 ? (sortedHand.length - 1) * overlapRem + cardWidthRem : 0;
  
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="relative flex justify-center items-center h-48 w-full rounded-lg">
        <AnimatePresence>
          {sortedHand.length > 0 ? (
            <motion.div
              className="flex justify-center"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              style={{ width: `${handWidth}rem` }}
            >
              {sortedHand.map((card, index) => (
                <div key={card.id} className="absolute" style={{ left: `${index * overlapRem}rem` }}>
                  <CardDisplay card={card} />
                </div>
              ))}
            </motion.div>
          ) : (
            <div className="flex items-center justify-center h-32 w-64 rounded-lg bg-black/10 border border-dashed border-white/10">
              <p className="text-muted-foreground text-sm">Play Area</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}


function ChatPanel({ messages, onSendMessage }: { messages: Message[], onSendMessage: (text: string) => void }) {
  const [message, setMessage] = useState('');

  const handleSend = () => {
    if (message.trim()) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="fixed bottom-4 right-4 z-50">
          <MessageSquare />
        </Button>
      </SheetTrigger>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle>In-Game Chat</SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-1 my-4 pr-4">
          <div className="space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className="flex flex-col">
                <div className="flex items-center gap-2">
                   {msg.isAIMessage && <Bot className="w-4 h-4 text-accent" />}
                  <span className="font-semibold text-sm">{msg.name}</span>
                </div>
                <p className="text-muted-foreground">{msg.text}</p>
              </div>
            ))}
          </div>
        </ScrollArea>
        <div className="flex w-full items-center space-x-2">
          <Input placeholder="Type a message..." value={message} onChange={(e) => setMessage(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSend()} />
          <Button onClick={handleSend} size="icon">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function GamePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [hands, setHands] = useState<Card[][]>([]);
  const [selectedCards, setSelectedCards] = useState<Card[]>([]);
  const [players, setPlayers] = useState<Player[]>(mockPlayers);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [lastPlayedHand, setLastPlayedHand] = useState<Card[]>([]);
  const [lastPlayerIndex, setLastPlayerIndex] = useState(-1);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [passes, setPasses] = useState(0);

  const isTutorial = searchParams.get('tutorial') === 'true';
  const isJoining = searchParams.get('joining') === 'true';
  
  const addMessage = useCallback((name: string, text: string, isAIMessage = false) => {
    setMessages(prev => [...prev, { id: `${Date.now()}`, name, text, isAIMessage }]);
  }, []);
  
  useEffect(() => {
    const dealtHands = dealCards(4);
    setHands(dealtHands);
    
    let currentPlayers = mockPlayers;
    if (isJoining) {
        const playerExists = mockPlayers.find(p => p.isCurrentUser);
        if (!playerExists) {
           // Simplified logic
        }
    }

    setPlayers(currentPlayers.map((p, i) => ({ ...p, cardCount: dealtHands[i].length })));
    
    // Find who has 3 of diamonds to start
    const startingPlayerIndex = dealtHands.findIndex(h => h.some(c => c.id === '3D'));
    setCurrentPlayerIndex(startingPlayerIndex);
    setLastPlayerIndex(startingPlayerIndex);

    addMessage('System', `Game ${params.id} started. ${currentPlayers[startingPlayerIndex].name} starts with the 3 of Diamonds.`);
    
    if (isTutorial) {
      toast({
        title: "Tutorial Mode",
        description: "Welcome to the interactive tutorial! Follow the prompts to learn how to play.",
        duration: 5000,
      });
    } else if (isJoining) {
        toast({
            title: "Joined Game",
            description: `Successfully joined game ${params.id}.`,
            duration: 5000,
        });
    }
  }, [params.id, isTutorial, isJoining, toast, addMessage]);

  const currentUserHand = useMemo(() => hands[0] || [], [hands]);
  const currentPlayer = useMemo(() => players[currentPlayerIndex], [players, currentPlayerIndex]);

  const handleCardSelect = (card: Card) => {
    setSelectedCards((prev) =>
      prev.some((c) => c.id === card.id)
        ? prev.filter((c) => c.id !== card.id)
        : sortCards([...prev, card])
    );
  };

  const nextTurn = useCallback(() => {
    setCurrentPlayerIndex((prev) => (prev + 1) % players.length);
  }, [players.length]);
  
  useEffect(() => {
    if (passes >= players.length -1 && lastPlayerIndex !== -1) {
        addMessage('System', `${players[lastPlayerIndex].name} won the round and starts a new one.`);
        setCurrentPlayerIndex(lastPlayerIndex);
        setLastPlayedHand([]);
        setPasses(0);
    }
  }, [passes, players, lastPlayerIndex, addMessage]);

  useEffect(() => {
    if (currentPlayer?.isAi) {
      const performAiMove = async () => {
        setIsAiThinking(true);
        addMessage(currentPlayer.name, 'Thinking...', true);

        try {
          const aiHand = hands[currentPlayerIndex];
          const possibleMoves = findPossibleMoves(aiHand, lastPlayedHand);
          
          const { move, reasoning } = await generateBigTwoStrategy({
            gameState: `Last play by ${players[lastPlayerIndex]?.name || 'N/A'}: ${lastPlayedHand.map(c => c.id).join(', ')}. Turn for ${currentPlayer.name}.`,
            playerHand: aiHand.map(c => c.id),
            possibleMoves: possibleMoves.map(m => m.map(c => c.id))
          });

          addMessage(currentPlayer.name, reasoning, true);

          setTimeout(() => {
            const moveCards = aiHand.filter(c => move.includes(c.id));

            if (moveCards.length > 0 && isValidPlay(moveCards, lastPlayedHand)) {
              setLastPlayedHand(moveCards);
              const newHands = [...hands];
              newHands[currentPlayerIndex] = newHands[currentPlayerIndex].filter(c => !move.includes(c.id));
              setHands(newHands);

              const newPlayers = [...players];
              newPlayers[currentPlayerIndex].cardCount = newHands[currentPlayerIndex].length;
              setPlayers(newPlayers);
              
              addMessage(currentPlayer.name, `Played ${moveCards.map(c => `${c.rank}${c.suit.charAt(0)}`).join(' ')}.`);
              setPasses(0);
              setLastPlayerIndex(currentPlayerIndex);
            } else {
              addMessage(currentPlayer.name, `Passed.`);
              setPasses(prev => prev + 1);
            }

            setIsAiThinking(false);
            nextTurn();
          }, 1500);

        } catch (error) {
          console.error("AI Error:", error);
          toast({ variant: 'destructive', title: 'AI Error', description: 'The AI opponent encountered an error.' });
          addMessage(currentPlayer.name, `Passed due to an error.`);
          setPasses(prev => prev + 1);
          setIsAiThinking(false);
          nextTurn();
        }
      };
      
      const timeoutId = setTimeout(performAiMove, 2000);
      return () => clearTimeout(timeoutId);
    }
  }, [currentPlayer, hands, currentPlayerIndex, players, lastPlayedHand, toast, nextTurn, lastPlayerIndex, addMessage]);


  const handlePlay = () => {
    if (!isValidPlay(selectedCards, lastPlayedHand)) {
      toast({ variant: 'destructive', title: 'Invalid Move', description: 'This move is not valid.' });
      return;
    }

    setLastPlayedHand(selectedCards);
    const newHand = currentUserHand.filter(card => !selectedCards.some(sc => sc.id === card.id));
    const newHands = [...hands];
    newHands[0] = newHand;
    setHands(newHands);
    
    const newPlayers = [...players];
    newPlayers[0].cardCount = newHand.length;
    setPlayers(newPlayers);

    addMessage('PlayerOne', `Played ${selectedCards.map(c => `${c.rank}${c.suit.charAt(0)}`).join(' ')}.`);
    setSelectedCards([]);
    setPasses(0);
    setLastPlayerIndex(currentPlayerIndex);

    nextTurn();
  };

  const handlePass = () => {
    if (lastPlayedHand.length === 0) {
        toast({ variant: 'destructive', title: 'Invalid Move', description: 'You must start the round.' });
        return;
    }
    addMessage('PlayerOne', 'Passed.');
    setSelectedCards([]);
    setPasses(prev => prev + 1);
    nextTurn();
  };

  return (
    <div className="flex min-h-screen flex-col bg-green-900/50" style={{ background: 'radial-gradient(circle, #2a5a49, #1a3a29)' }}>
      <AppHeader />
      <main className="flex-1 relative overflow-hidden">
        {players.length === 4 && (
          <>
            <OpponentDisplay player={players[1]} position="left-4 lg:left-10 top-1/2 -translate-y-1/2" isActive={currentPlayerIndex === 1} isThinking={currentPlayerIndex === 1 && isAiThinking} />
            <OpponentDisplay player={players[2]} position="top-4 lg:top-10 left-1/2 -translate-x-1/2" isActive={currentPlayerIndex === 2} isThinking={currentPlayerIndex === 2 && isAiThinking} />
            <OpponentDisplay player={players[3]} position="right-4 lg:right-10 top-1/2 -translate-y-1/2" isActive={currentPlayerIndex === 3} isThinking={currentPlayerIndex === 3 && isAiThinking} />
          </>
        )}
        <PlayArea lastPlayedHand={lastPlayedHand} />

        <div className="absolute bottom-0 left-0 right-0 p-4 flex items-end justify-center">
            <div className="flex-1 flex justify-center">
                <Button onClick={handlePass} size="lg" variant="destructive" className="font-bold text-lg w-32 h-12" disabled={currentPlayerIndex !== 0}>
                    <XCircle className="mr-2 h-5 w-5" /> Pass
                </Button>
            </div>
            
            <div className="px-4">
                <PlayerHand hand={currentUserHand} selectedCards={selectedCards} onCardSelect={handleCardSelect} />
            </div>

            <div className="flex-1 flex justify-center">
                <Button onClick={handlePlay} size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-lg w-32 h-12" disabled={currentPlayerIndex !== 0}>
                    <Crown className="mr-2 h-5 w-5" /> Play
                </Button>
            </div>
        </div>
      </main>
      <ChatPanel messages={messages} onSendMessage={(text) => addMessage('PlayerOne', text)} />
    </div>
  );
}
