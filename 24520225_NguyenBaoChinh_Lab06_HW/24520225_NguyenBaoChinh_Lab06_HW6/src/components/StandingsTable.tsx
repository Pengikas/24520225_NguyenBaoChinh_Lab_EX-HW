import { sortLeagueStandings, type ClubStanding, type RelegationDelta } from '../domain/streakEngine';

interface StandingsTableProps {
  standings: readonly ClubStanding[];
  delta: RelegationDelta;
}

export function StandingsTable({ standings, delta }: StandingsTableProps) {
  const sorted = sortLeagueStandings(standings);

  return (
    <section className="card" aria-labelledby="standings-heading">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.8rem' }}>
        <h2 id="standings-heading" style={{ margin: 0, fontSize: '1.15rem' }}>
          Relegation Battle Standings (Bottom Table)
        </h2>
        <span className="pill pill--danger">
          Gap to {delta.safetyClubName}: -{delta.pointsToSafety} pts (GD delta {delta.goalDiffToSafety})
        </span>
      </div>

      <div className="table-wrap">
        <table>
          <caption className="skip-link">
            Bottom league table showing Man Dan FC 2nd-from-bottom relegation standings delta
          </caption>
          <thead>
            <tr>
              <th scope="col">Pos</th>
              <th scope="col">Club</th>
              <th scope="col">P</th>
              <th scope="col">W</th>
              <th scope="col">D</th>
              <th scope="col">L</th>
              <th scope="col">GD</th>
              <th scope="col">Pts</th>
              <th scope="col">Zone</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((club, index) => {
              const pos = index + 1;
              const gd = club.goalsFor - club.goalsAgainst;
              const isManDan = club.id === 'man-dan-fc';
              const isRel = pos > sorted.length - 2;
              return (
                <tr key={club.id} className={isManDan ? 'highlight-row' : undefined}>
                  <td>{pos}</td>
                  <td>
                    {club.name} {isManDan ? '(Tracked)' : ''}
                  </td>
                  <td>{club.played}</td>
                  <td>{club.won}</td>
                  <td>{club.drawn}</td>
                  <td>{club.lost}</td>
                  <td>{gd >= 0 ? `+${gd}` : gd}</td>
                  <td>{club.points}</td>
                  <td>
                    <span className={`pill ${isRel ? 'pill--danger' : 'pill--ok'}`}>
                      {pos === sorted.length - 1
                        ? '2nd-from-Bottom'
                        : isRel
                          ? 'Bottom'
                          : 'Safe'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
