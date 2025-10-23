'use client';

import { useState } from 'react';
import AppHeader from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { mockGames as initialMockGames, mockPlayers } from '@/lib/game-logic';
import { Game } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useRouter } from 'next/navigation';
import { PlusCircle, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function CreateGameDialog({ onCreateGame }: { onCreateGame: (name: string) => void }) {
  const [gameName, setGameName] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const handleCreate = () => {
    if (gameName.trim()) {
      onCreateGame(gameName.trim());
      setGameName('');
      setIsOpen(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Create Game
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Game</DialogTitle>
          <DialogDescription>
            Give your game a name and invite others to play.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Game Name
            </Label>
            <Input
              id="name"
              value={gameName}
              onChange={(e) => setGameName(e.target.value)}
              className="col-span-3"
              placeholder="e.g., Weekend Warriors"
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleCreate}>Create Game</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


export default function LobbyPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [games, setGames] = useState<Game[]>(initialMockGames);

  const handleJoinGame = (gameId: string) => {
    router.push(`/game/${gameId}?joining=true`);
  };

  const handleCreateGame = (name: string) => {
    const newGame: Game = {
      id: `g${games.length + 1}`,
      name: name,
      players: [mockPlayers[0]],
      playerCount: 1,
      maxPlayers: 4,
      status: 'waiting',
    };
    setGames(prevGames => [newGame, ...prevGames]);
    toast({
      title: 'Game Created!',
      description: `Your game "${name}" is now available in the lobby.`,
    });
    router.push(`/game/${newGame.id}`);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <main className="flex-1">
        <div className="container mx-auto py-8">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-headline font-bold">Game Lobby</h1>
            <CreateGameDialog onCreateGame={handleCreateGame} />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {games.map((game: Game) => (
              <Card key={game.id} className="flex flex-col">
                <CardHeader>
                  <CardTitle>{game.name}</CardTitle>
                  <CardDescription>A game of Big Deuce Domination</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <div className="flex items-center">
                      <Users className="mr-2 h-4 w-4" />
                      <span>{game.playerCount} / {game.maxPlayers} Players</span>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${game.status === 'waiting' ? 'bg-green-500/20 text-green-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
                      {game.status}
                    </span>
                  </div>
                  <div className="flex -space-x-2 overflow-hidden">
                    {game.players.map((player, index) => (
                      <Avatar key={index} className="inline-block h-8 w-8 rounded-full ring-2 ring-background">
                        <AvatarImage src={player.avatarUrl} />
                        <AvatarFallback>{player.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                    ))}
                  </div>
                </CardContent>
                <CardFooter>
                  <Button className="w-full" variant="secondary" onClick={() => handleJoinGame(game.id)} disabled={game.status !== 'waiting'}>
                    Join Game
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
