// Punto de entrada del frontend. Solo arranca las pantallas de cada funcionalidad;
// la lógica de cada una vive en su propia carpeta (src/tournaments, src/participants…).
import { startTournamentView } from '../../tournaments/tournament.view.ts';

startTournamentView();
