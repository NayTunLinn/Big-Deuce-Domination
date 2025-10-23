import AppHeader from '@/components/layout/header';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { mockHistory } from '@/lib/game-logic';

export default function HistoryPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <main className="flex-1">
        <div className="container mx-auto py-8">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Game History</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableCaption>A record of your last games.</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Winner</TableHead>
                    <TableHead>Players</TableHead>
                    <TableHead className="text-right">Duration</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockHistory.map((game) => (
                    <TableRow key={game.id}>
                      <TableCell className="font-medium">{game.date}</TableCell>
                      <TableCell>{game.winner}</TableCell>
                      <TableCell className="text-muted-foreground">{game.players}</TableCell>
                      <TableCell className="text-right">{game.duration}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
