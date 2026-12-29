// js/cup.js - KFA 코리아컵 & EFL 카라바오컵 & FA컵 & 쿠프 드 프랑스 UI 및 토너먼트 모듈

// 0. 활성 리그 연동 헬퍼 함수
function getActiveCupTournamentName() {
    if (typeof currentLeagueId !== 'undefined' && currentLeagueId === 'ligue1') {
        return "쿠프 드 프랑스";
    }
    return "FA컵";
}

function getActiveCupUserTeamId() {
    if (typeof currentLeagueId !== 'undefined') {
        if (currentLeagueId === 'epl') return "liverpool";
        if (currentLeagueId === 'jleague') return "tokyo";
        if (currentLeagueId === 'ligue1') return "psg";
    }
    return "jeonbuk";
}

function getActiveCupUserTeamName() {
    if (typeof getActiveUserTeamName === 'function') {
        return getActiveUserTeamName();
    }
    if (typeof currentLeagueId !== 'undefined') {
        if (currentLeagueId === 'epl') return "리버풀 FC";
        if (currentLeagueId === 'jleague') return "FC 도쿄";
        if (currentLeagueId === 'ligue1') return "파리 생제르맹";
    }
    return "전북 현대";
}

function getActiveCupTeamsPreset() {
    if (typeof currentLeagueId !== 'undefined') {
        if (currentLeagueId === 'epl') {
            if (typeof CUP_TEAMS_PRESET_EPL !== 'undefined' && CUP_TEAMS_PRESET_EPL.length > 0) {
                return CUP_TEAMS_PRESET_EPL;
            }
        } else if (currentLeagueId === 'jleague') {
            if (typeof CUP_TEAMS_PRESET_JLEAGUE !== 'undefined' && CUP_TEAMS_PRESET_JLEAGUE.length > 0) {
                return CUP_TEAMS_PRESET_JLEAGUE;
            }
        } else if (currentLeagueId === 'ligue1') {
            if (typeof CUP_TEAMS_PRESET_LIGUE1 !== 'undefined' && CUP_TEAMS_PRESET_LIGUE1.length > 0) {
                return CUP_TEAMS_PRESET_LIGUE1;
            }
        }
    }
    return CUP_TEAMS_PRESET;
}

function getActiveCupPlayersPreset() {
    if (typeof currentLeagueId !== 'undefined') {
        if (currentLeagueId === 'epl') {
            if (typeof OTHER_TEAMS_PLAYERS_PRESET_EPL !== 'undefined' && OTHER_TEAMS_PLAYERS_PRESET_EPL.length > 0) {
                return OTHER_TEAMS_PLAYERS_PRESET_EPL;
            }
        } else if (currentLeagueId === 'jleague') {
            if (typeof OTHER_TEAMS_PLAYERS_PRESET_JLEAGUE !== 'undefined' && OTHER_TEAMS_PLAYERS_PRESET_JLEAGUE.length > 0) {
                return OTHER_TEAMS_PLAYERS_PRESET_JLEAGUE;
            }
        } else if (currentLeagueId === 'ligue1') {
            if (typeof OTHER_TEAMS_PLAYERS_PRESET_LIGUE1 !== 'undefined' && OTHER_TEAMS_PLAYERS_PRESET_LIGUE1.length > 0) {
                return OTHER_TEAMS_PLAYERS_PRESET_LIGUE1;
            }
        }
    }
    return (typeof OTHER_TEAMS_PLAYERS_PRESET !== 'undefined') ? OTHER_TEAMS_PLAYERS_PRESET : [];
}

function getCupStorageKey() {
    const leagueId = (typeof currentLeagueId !== 'undefined' && currentLeagueId) ? currentLeagueId : 'kleague1';
    return `fc_star_cup_state_${leagueId}`;
}

// 1. 리그컵 상태 및 변수 선언
let cupState = {
    year: 2026,
    round: 16, // 16: 16강, 8: 8강, 4: 4강, 2: 결승, 1: 종료 (우승자 탄생)
    teams: [], // 16개 참여팀 리스트 { id, name, rating }
    bracket: {
        16: [], // 8개 경기 객체 { id, team1, team2, score1, score2, winner, status }
        8: [],  // 4개 경기 객체
        4: [],  // 2개 경기 객체
        2: [],  // 1개 경기 객체 (결승)
        winner: null // 최종 우승팀 객체
    },
    isFinished: false,
    stats: {
        scorers: [], // { name, teamName, goals, teamId }
        assisters: [] // { name, teamName, assists, teamId }
    }
};

const CUP_TEAMS_PRESET = [
    { id: "jeonbuk", name: "전북 현대", rating: 70 },
    { id: "ulsan", name: "울산 HD", rating: 80 },
    { id: "seoul", name: "FC 서울", rating: 78 },
    { id: "pohang", name: "포항 스틸러스", rating: 77 },
    { id: "gangwon", name: "강원 FC", rating: 76 },
    { id: "gwangju", name: "광주 FC", rating: 75 },
    { id: "gimcheon", name: "김천 상무", rating: 75 },
    { id: "bucheon_fc", name: "부천 FC", rating: 74 },
    { id: "jeju", name: "제주 유나이티드", rating: 73 },
    { id: "daejeon", name: "대전 하나", rating: 73 },
    { id: "anyang", name: "FC 안양", rating: 71 },
    { id: "incheon", name: "인천 유나이티드", rating: 70 },
    
    // K리그2 추가 팀 (수원삼성, 대구FC, 부산, 서울E)
    { id: "suwon_samsung", name: "수원삼성", rating: 68 },
    { id: "daegu_fc", name: "대구FC", rating: 68 },
    { id: "busan_ipark", name: "부산", rating: 67 },
    { id: "seoul_e_land", name: "서울E", rating: 66 }
];

// 2. 리그컵 초기화 함수
function initCup() {
    const expectedUserTeamId = getActiveCupUserTeamId();
    try {
        const key = getCupStorageKey();
        let savedState = localStorage.getItem(key);
        // K리그 레거시 세이브 호환 fallback
        if (!savedState && (!currentLeagueId || currentLeagueId === 'kleague1')) {
            savedState = localStorage.getItem('fc_star_cup_state');
        }
        
        if (savedState) {
            cupState = JSON.parse(savedState);
            // 현재 활성 리그의 유저 팀(psg / liverpool / tokyo / jeonbuk)이 대진표/팀목록에 포함되어 있는지 검증
            const hasUserTeam = cupState.teams && cupState.teams.some(t => t.id === expectedUserTeamId);
            if (!hasUserTeam) {
                console.log(`[Cup Check] 활성 리그(${currentLeagueId})의 플레이어 팀(${expectedUserTeamId})과 불일치하여 신규 토너먼트를 재구성합니다.`);
                resetCupStateData();
                return;
            }
            if (cupState.hasResetThisSeason === undefined) {
                cupState.hasResetThisSeason = false;
            }
            // stats 객체가 없는 기존 스토리지 대응 마이그레이션 안전장치
            if (!cupState.stats) {
                cupState.stats = {
                    scorers: [],
                    assisters: []
                };
            } else {
                if (!cupState.stats.scorers) cupState.stats.scorers = [];
                if (!cupState.stats.assisters) cupState.stats.assisters = [];
            }
            // 시즌 연도 동기화 (league.js 연동 대비)
            if (typeof leagueYear !== 'undefined') {
                cupState.year = leagueYear;
            }
            // 플레이어 탈락 시 상태 복구
            checkAndRecoverEliminatedCup();
            return;
        }
    } catch (e) {
        console.warn("localStorage에 접근할 수 없습니다. 메모리 상태를 사용합니다.");
    }
    
    // 신규 시즌 설정
    resetCupStateData();
}

function resetCupStateData() {
    const curYear = (typeof leagueYear !== 'undefined') ? leagueYear : 2026;
    const config = (typeof getActiveLeagueConfig === 'function') ? getActiveLeagueConfig() : null;
    const isEpl = (typeof currentLeagueId !== 'undefined' && currentLeagueId === 'epl');
    const isJLeague = (typeof currentLeagueId !== 'undefined' && currentLeagueId === 'jleague');
    const maxCap = (config && config.maxOvrCap)
        ? config.maxOvrCap
        : ((typeof getLeagueMaxOvrCap === 'function')
            ? getLeagueMaxOvrCap(typeof currentLeagueId !== 'undefined' ? currentLeagueId : 'kleague1')
            : (isEpl ? 99 : (isJLeague ? 97 : 95)));
    const top20Ovr = (typeof getPlayerTop20Ovr === 'function') ? getPlayerTop20Ovr(maxCap) : 70;
    const preset = getActiveCupTeamsPreset();
    
    // K2 팀의 OVR을 플레이어 상위 20개 평균 OVR - (2~10) 범위로 동적 설정, K1/EPL 팀은 리그 상대팀 OVR 적용
    const initializedTeams = preset.map(team => {
        let rating = team.rating;
        if (!isEpl && ["suwon_samsung", "daegu_fc", "busan_ipark", "seoul_e_land", "shimizu", "iwata", "chiba", "yamagata"].includes(team.id)) {
            const offset = Math.floor(Math.random() * 9) - 10; // -10 ~ -2 범위 랜덤
            rating = Math.min(maxCap, Math.max(50, top20Ovr + offset));
        } else {
            // 리그 팀인 경우 리그의 상대팀 OVR 가져오기
            if (typeof leagueTeams !== 'undefined' && Array.isArray(leagueTeams)) {
                const leagueTeam = leagueTeams.find(t => t.id === team.id);
                if (leagueTeam && leagueTeam.rating !== undefined) {
                    rating = leagueTeam.rating;
                }
            }
        }
        return { ...team, rating: rating };
    });

    // 16개 팀 무작위 셔플
    const shuffledTeams = shuffleCupArray(initializedTeams);
    
    // 16강전 대진 배치 (8개 경기 생성)
    const matches16 = [];
    for (let i = 0; i < 8; i++) {
        matches16.push({
            id: `16_${i}`,
            team1: shuffledTeams[i * 2],
            team2: shuffledTeams[i * 2 + 1],
            score1: null,
            score2: null,
            winner: null, // 'team1' or 'team2'
            status: "scheduled" // "scheduled", "playing", "completed"
        });
    }

    // 8강, 4강, 결승전 껍데기 생성
    const matches8 = Array.from({ length: 4 }, (_, i) => ({ id: `8_${i}`, team1: null, team2: null, score1: null, score2: null, winner: null, status: "scheduled" }));
    const matches4 = Array.from({ length: 2 }, (_, i) => ({ id: `4_${i}`, team1: null, team2: null, score1: null, score2: null, winner: null, status: "scheduled" }));
    const matches2 = [{ id: `2_0`, team1: null, team2: null, score1: null, score2: null, winner: null, status: "scheduled" }];

    cupState = {
        year: curYear,
        round: 16,
        teams: initializedTeams,
        bracket: {
            16: matches16,
            8: matches8,
            4: matches4,
            2: matches2,
            winner: null
        },
        isFinished: false,
        stats: {
            scorers: generateMockScorers(),
            assisters: generateMockAssisters()
        },
        hasResetThisSeason: false
    };

    saveCupState();
}

function saveCupState() {
    try {
        const key = getCupStorageKey();
        localStorage.setItem(key, JSON.stringify(cupState));
        if (!currentLeagueId || currentLeagueId === 'kleague1') {
            localStorage.setItem('fc_star_cup_state', JSON.stringify(cupState));
        }
    } catch(e) {}
    if (typeof saveUserProgress === 'function' && typeof currentUser !== 'undefined' && currentUser) {
        saveUserProgress();
    }
}

// 플레이어가 탈락했을 때 자동 복구 및 남은 토너먼트 시뮬레이션 처리
function checkAndRecoverEliminatedCup() {
    if (cupState.isFinished) return;
    
    const playerTeamId = getActiveCupUserTeamId();
    let isPlayerEliminated = false;
    [16, 8, 4, 2].forEach(roundKey => {
        const matches = cupState.bracket[roundKey] || [];
        matches.forEach(match => {
            if (match.status === 'completed') {
                const hasPlayer = (match.team1 && match.team1.id === playerTeamId) || (match.team2 && match.team2.id === playerTeamId);
                if (hasPlayer) {
                    const isPlayerWinner = (match.winner === 'team1' && match.team1.id === playerTeamId) ||
                                          (match.winner === 'team2' && match.team2.id === playerTeamId);
                    if (!isPlayerWinner) {
                        isPlayerEliminated = true;
                    }
                }
            }
        });
    });
    
    if (isPlayerEliminated) {
        console.log(`플레이어가 ${getActiveCupTournamentName()}에서 탈락한 상태를 감지했습니다. 남은 대회를 자동 시뮬레이션 처리합니다.`);
        simulateRemainingCupRounds();
    }
}

function simulateRemainingCupRounds() {
    // 플레이어가 탈락했을 때 남은 토너먼트 전체 라운드를 AI 시뮬레이션으로 한 번에 완료 처리
    while (!cupState.isFinished) {
        const curRound = cupState.round;
        
        // 1. 현재 라운드의 모든 AI 경기 시뮬레이션 (플레이어는 이미 경기 완료(패배) 상태이므로 건너뜀)
        simulateCupAiMatches(curRound);
        
        // 2. 다음 라운드로 대진표 갱신
        if (curRound === 16) {
            const matches16 = cupState.bracket[16];
            const matches8 = cupState.bracket[8];
            for (let i = 0; i < 4; i++) {
                const m1 = matches16[i * 2];
                const m2 = matches16[i * 2 + 1];
                matches8[i].team1 = m1.winner === 'team1' ? m1.team1 : m1.team2;
                matches8[i].team2 = m2.winner === 'team1' ? m2.team1 : m2.team2;
                matches8[i].status = "scheduled";
            }
            cupState.round = 8;
        } else if (curRound === 8) {
            const matches8 = cupState.bracket[8];
            const matches4 = cupState.bracket[4];
            for (let i = 0; i < 2; i++) {
                const m1 = matches8[i * 2];
                const m2 = matches8[i * 2 + 1];
                matches4[i].team1 = m1.winner === 'team1' ? m1.team1 : m1.team2;
                matches4[i].team2 = m2.winner === 'team1' ? m2.team1 : m2.team2;
                matches4[i].status = "scheduled";
            }
            cupState.round = 4;
        } else if (curRound === 4) {
            const matches4 = cupState.bracket[4];
            const matches2 = cupState.bracket[2];
            const m1 = matches4[0];
            const m2 = matches4[1];
            matches2[0].team1 = m1.winner === 'team1' ? m1.team1 : m1.team2;
            matches2[0].team2 = m2.winner === 'team1' ? m2.team1 : m2.team2;
            matches2[0].status = "scheduled";
            cupState.round = 2;
        } else if (curRound === 2) {
            const finalMatch = cupState.bracket[2][0];
            
            // 결승전 AI 시뮬레이션 강제 수행
            if (finalMatch.status !== 'completed') {
                const rateDiff = (finalMatch.team1 ? finalMatch.team1.rating : 70) - (finalMatch.team2 ? finalMatch.team2.rating : 70);
                let score1 = Math.floor(Math.random() * 3);
                let score2 = Math.floor(Math.random() * 3);
                if (rateDiff > 5) score1 += 1;
                else if (rateDiff < -5) score2 += 1;
                if (score1 === score2) {
                    if (Math.random() > 0.5) score1 += 1;
                    else score2 += 1;
                }
                finalMatch.score1 = score1;
                finalMatch.score2 = score2;
                finalMatch.winner = score1 > score2 ? 'team1' : 'team2';
                finalMatch.status = 'completed';
                const winnerTeam = score1 > score2 ? finalMatch.team1 : finalMatch.team2;
                if (typeof determineOpponentScorerAndAssister === 'function') {
                    const oppGoalData = determineOpponentScorerAndAssister(winnerTeam.id);
                    addPlayerStatRecord(winnerTeam, oppGoalData.scorerName, oppGoalData.assisterName);
                } else {
                    addPlayerStatRecord(winnerTeam, null, null);
                }
            }
            
            const champion = finalMatch.winner === 'team1' ? finalMatch.team1 : finalMatch.team2;
            cupState.bracket.winner = champion;
            cupState.round = 1;
            cupState.isFinished = true;
        }
    }
    saveCupState();
}

// 3. 컵 탭 로드 시 렌더링 호출
function initCupTab() {
    // 컵 탈락 복구 체크 먼저 실행
    checkAndRecoverEliminatedCup();

    const tournamentName = getActiveCupTournamentName();

    const seasonText = document.getElementById('cupSeasonYearText');
    if (seasonText) {
        seasonText.textContent = `${cupState.year} ${tournamentName}`;
    }
    
    const roundValText = document.getElementById('cupRoundVal');
    if (roundValText) {
        roundValText.textContent = getCupRoundText(cupState.round);
    }

    const broadcastHeader = document.querySelector('#matchLayoutCup .commentary-header span:first-child');
    if (broadcastHeader) {
        broadcastHeader.innerHTML = `<i class="fa-solid fa-radio"></i> ${tournamentName} 라이브 중계`;
    }

    const resetBtn = document.querySelector('#matchLayoutCup button[onclick*="resetCupSeasonWithRP"], #matchLayoutCup button[onclick*="resetCupSeasonWithFP"]');
    if (resetBtn) {
        resetBtn.title = `5 RP 소모하여 ${tournamentName} 초기화`;
    }

    updatePlayerTeamOvr();
    updateCupScoreboard();
    renderCupBracket();
    renderCupStats();
}

// 4. 플레이어 팀 및 상대팀 OVR 최신 동기화
function updatePlayerTeamOvr() {
    const pureOvr = (typeof getPlayerPureOvr === 'function') ? getPlayerPureOvr() : 70;
    const formBonus = (typeof getPlayerFormationTacticBonuses === 'function') ? getPlayerFormationTacticBonuses().formationBonus : 0;
    const playerOvr = pureOvr + formBonus; // 포메이션 전술 완성 보너스 포함
    const playerTeamId = getActiveCupUserTeamId();
    const isEpl = (typeof currentLeagueId !== 'undefined' && currentLeagueId === 'epl');
    
    // 1. cupState.teams 동기화
    cupState.teams.forEach(team => {
        if (team.id === playerTeamId) {
            team.rating = playerOvr;
        } else if (isEpl || !["suwon_samsung", "daegu_fc", "busan_ipark", "seoul_e_land"].includes(team.id)) {
            // 리그 팀인 경우 리그의 최신 OVR로 동기화
            if (typeof leagueTeams !== 'undefined' && Array.isArray(leagueTeams)) {
                const leagueTeam = leagueTeams.find(t => t.id === team.id);
                if (leagueTeam && leagueTeam.rating !== undefined) {
                    team.rating = leagueTeam.rating;
                }
            }
        }
    });
    
    // 2. 대진표(bracket) 내의 팀들 동기화
    [16, 8, 4, 2].forEach(roundKey => {
        cupState.bracket[roundKey].forEach(match => {
            if (match.team1) {
                if (match.team1.id === playerTeamId) {
                    match.team1.rating = playerOvr;
                } else if (isEpl || !["suwon_samsung", "daegu_fc", "busan_ipark", "seoul_e_land"].includes(match.team1.id)) {
                    if (typeof leagueTeams !== 'undefined' && Array.isArray(leagueTeams)) {
                        const leagueTeam = leagueTeams.find(t => t.id === match.team1.id);
                        if (leagueTeam && leagueTeam.rating !== undefined) {
                            match.team1.rating = leagueTeam.rating;
                        }
                    }
                }
            }
            if (match.team2) {
                if (match.team2.id === playerTeamId) {
                    match.team2.rating = playerOvr;
                } else if (isEpl || !["suwon_samsung", "daegu_fc", "busan_ipark", "seoul_e_land"].includes(match.team2.id)) {
                    if (typeof leagueTeams !== 'undefined' && Array.isArray(leagueTeams)) {
                        const leagueTeam = leagueTeams.find(t => t.id === match.team2.id);
                        if (leagueTeam && leagueTeam.rating !== undefined) {
                            match.team2.rating = leagueTeam.rating;
                        }
                    }
                }
            }
        });
    });
    
    saveCupState();
}

// 5. 스코어보드 정보 업데이트
function updateCupScoreboard() {
    // 상대팀 분석 카드 숨기기
    const analysisCard = document.getElementById('cupOpponentAnalysisCard');
    if (analysisCard) analysisCard.style.display = 'none';

    const playerTeamId = getActiveCupUserTeamId();
    const playerTeamName = getActiveCupUserTeamName();
    const tournamentName = getActiveCupTournamentName();

    if (cupState.isFinished) {
        const winner = cupState.bracket.winner || { name: playerTeamName, rating: 75 };
        const isPlayerWinner = winner.id === playerTeamId;
        
        document.getElementById('cupRoundVal').textContent = "대회 종료";
        document.getElementById('cupHomeTeamName').textContent = winner.name;
        document.getElementById('cupAwayTeamName').textContent = isPlayerWinner ? "우승 달성!" : "우승 차지!";
        document.getElementById('cupHomeTeamOvr').textContent = winner.rating;
        document.getElementById('cupAwayTeamOvr').textContent = "-";
        document.getElementById('cupHomeScore').textContent = "🏆";
        document.getElementById('cupAwayScore').textContent = "";
        document.getElementById('cupSbTimeDisplay').textContent = "FINISH";
        document.getElementById('cupSbTimeDisplay').classList.remove('live-ticking');
        document.getElementById('cupMatchVenueDisplay').textContent = isPlayerWinner 
            ? `${tournamentName} 시즌이 완료되었습니다. 축하합니다!` 
            : `${tournamentName} 시즌이 완료되었습니다. (${winner.name} 우승)`;
        
        const btn = document.getElementById('btnStartCupMatch');
        if (btn) {
            btn.disabled = true;
            if (isPlayerWinner) {
                btn.innerHTML = `<i class="fa-solid fa-trophy" style="margin-right: 8px;"></i>${tournamentName} 우승 완료`;
            } else {
                btn.innerHTML = `<i class="fa-solid fa-triangle-exclamation" style="margin-right: 8px;"></i>토너먼트 탈락 (대회 종료)`;
            }
        }
        return;
    }

    const curRound = cupState.round;
    const matches = cupState.bracket[curRound];
    const playerMatch = matches.find(m => (m.team1 && m.team1.id === playerTeamId) || (m.team2 && m.team2.id === playerTeamId));

    const btn = document.getElementById('btnStartCupMatch');
    const timeDisplay = document.getElementById('cupSbTimeDisplay');

    if (!playerMatch) {
        document.getElementById('cupHomeTeamName').textContent = playerTeamName;
        document.getElementById('cupAwayTeamName').textContent = "토너먼트 탈락";
        document.getElementById('cupHomeTeamOvr').textContent = "-";
        document.getElementById('cupAwayTeamOvr').textContent = "-";
        document.getElementById('cupHomeScore').textContent = "L";
        document.getElementById('cupAwayScore').textContent = "O";
        if (timeDisplay) {
            timeDisplay.textContent = "OUT";
            timeDisplay.classList.remove('live-ticking');
        }
        document.getElementById('cupMatchVenueDisplay').textContent = `${playerTeamName}가 탈락했습니다.`;
        
        if (analysisCard) analysisCard.style.display = 'none';
        
        if (btn) {
            btn.disabled = true;
            btn.innerHTML = `<i class="fa-solid fa-triangle-exclamation" style="margin-right: 8px;"></i>토너먼트 탈락`;
        }
        return;
    }

    const t1 = playerMatch.team1;
    const t2 = playerMatch.team2;

    document.getElementById('cupHomeTeamName').textContent = t1.name;
    document.getElementById('cupAwayTeamName').textContent = t2.name;
    document.getElementById('cupHomeTeamOvr').textContent = t1.rating;
    document.getElementById('cupAwayTeamOvr').textContent = t2.rating;

    // 상대팀 정보 요약 프레임 연동
    const opponent = t1.id === playerTeamId ? t2 : t1;
    const oppFormation = (typeof TEAM_FORMATIONS_PRESET !== 'undefined' && TEAM_FORMATIONS_PRESET[opponent.id]) ? TEAM_FORMATIONS_PRESET[opponent.id] : "4-4-2";
    const compBonus = getFormationCompatibilityBonus(currentFormation, oppFormation);
    
    if (analysisCard) {
        analysisCard.style.display = 'block';
        document.getElementById('cupOpponentFormationText').innerText = oppFormation;
        document.getElementById('cupOpponentMoodText').innerHTML = `보통 😐`; // 컵 대회 컨디션 보통 고정
        
        const compTextEl = document.getElementById('cupOpponentCompatibilityText');
        if (compTextEl) {
            compTextEl.className = 'opponent-analysis-tactic-row';
            if (compBonus > 0) {
                compTextEl.style.display = 'block';
                compTextEl.classList.add('tactic-advantage');
                compTextEl.innerHTML = `${playerTeamName}의 <strong>${currentFormation}</strong> 전술이 상대의 <strong>${oppFormation}</strong> 전술에 상성상 우세합니다! (공격 찬스 확률 +5.0% ⚡)`;
            } else if (compBonus < 0) {
                compTextEl.style.display = 'block';
                compTextEl.classList.add('tactic-disadvantage');
                compTextEl.innerHTML = `상대의 <strong>${oppFormation}</strong> 전술이 ${playerTeamName}의 <strong>${currentFormation}</strong> 전술에 상성상 우세합니다. (공격 찬스 확률 -5.0% ⚠️)`;
            } else {
                // 피드백 반영: 상성이 비겼을 때(보너스 0)는 설명 숨김
                compTextEl.style.display = 'none';
            }
        }
    }
    
    if (playerMatch.status === 'completed') {
        let score1Str = playerMatch.score1;
        let score2Str = playerMatch.score2;
        if (playerMatch.pkScore1 !== undefined && playerMatch.pkScore2 !== undefined) {
            score1Str += ` (${playerMatch.pkScore1})`;
            score2Str += ` (${playerMatch.pkScore2})`;
        }
        document.getElementById('cupHomeScore').textContent = score1Str;
        document.getElementById('cupAwayScore').textContent = score2Str;
        
        if (timeDisplay) {
            timeDisplay.textContent = '종료';
            timeDisplay.classList.remove('live-ticking');
        }
        
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = `<i class="fa-solid fa-forward" style="margin-right: 8px;"></i>다음 라운드 진출 확정`;
        }
    } else {
        document.getElementById('cupHomeScore').textContent = "0";
        document.getElementById('cupAwayScore').textContent = "0";
        if (timeDisplay) {
            timeDisplay.textContent = 'CUP VS';
            timeDisplay.classList.remove('live-ticking');
        }
        
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = `<i class="fa-solid fa-play" style="margin-right: 8px;"></i>${tournamentName} 경기 시작 (15초 소요)`;
        }
    }

    const homeEmblemEl = document.getElementById('cupHomeEmblem');
    const awayEmblemEl = document.getElementById('cupAwayEmblem');
    if (homeEmblemEl) {
        homeEmblemEl.innerHTML = getCupTeamEmblemHtml(t1, 48);
        if (t1.id === playerTeamId) {
            homeEmblemEl.classList.add('jeonbuk-emblem-box');
        } else {
            homeEmblemEl.classList.remove('jeonbuk-emblem-box');
        }
    }
    if (awayEmblemEl) {
        awayEmblemEl.innerHTML = getCupTeamEmblemHtml(t2, 48);
        if (t2.id === playerTeamId) {
            awayEmblemEl.classList.add('jeonbuk-emblem-box');
        } else {
            awayEmblemEl.classList.remove('jeonbuk-emblem-box');
        }
    }
    
    document.getElementById('cupMatchVenueDisplay').textContent = `${getCupRoundText(curRound)} 단판 승부 (${(currentLeagueId === 'epl' && curRound === 2) ? '웸블리 스타디움' : '중립 구장'})`;
}

// 6. 대진표 (Bracket Tree) 렌더링 함수
function renderCupBracket() {
    const container = document.getElementById('cupBracketContainer');
    if (!container) return;

    let html = '';

    // 16강전 컬럼
    html += `<div class="bracket-round">
        <div class="bracket-round-title">16강전</div>
        <div class="bracket-match-list">`;
    cupState.bracket[16].forEach(match => {
        html += renderCupMatchNode(match, 16);
    });
    html += `</div></div>`;

    // 8강전 컬럼
    html += `<div class="bracket-round">
        <div class="bracket-round-title">8강전</div>
        <div class="bracket-match-list">`;
    cupState.bracket[8].forEach(match => {
        html += renderCupMatchNode(match, 8);
    });
    html += `</div></div>`;

    // 준결승전 컬럼
    html += `<div class="bracket-round">
        <div class="bracket-round-title">준결승</div>
        <div class="bracket-match-list">`;
    cupState.bracket[4].forEach(match => {
        html += renderCupMatchNode(match, 4);
    });
    html += `</div></div>`;

    // 결승전 컬럼
    html += `<div class="bracket-round">
        <div class="bracket-round-title">결승전</div>
        <div class="bracket-match-list">`;
    cupState.bracket[2].forEach(match => {
        html += renderCupMatchNode(match, 2);
    });
    html += `</div></div>`;

    // 우승팀 정보 컬럼
    html += `<div class="bracket-round" style="justify-content: center; align-items: center; min-width: 150px;">
        <div class="bracket-round-title" style="width: 100%;">우승팀</div>`;
    if (cupState.bracket.winner) {
        html += `
        <div class="bracket-winner-node">
            <div class="bracket-winner-title"><i class="fa-solid fa-trophy"></i> CHAMPION</div>
            <div class="bracket-winner-name">
                ${getCupTeamEmblemHtml(cupState.bracket.winner, 20)}
                <span style="margin-left: 4px;">${cupState.bracket.winner.name}</span>
            </div>
        </div>`;
    } else {
        html += `
        <div class="bracket-winner-node" style="opacity: 0.5; border-style: dashed; background: transparent; box-shadow: none; animation: none;">
            <div class="bracket-winner-title">CHAMPION</div>
            <div class="bracket-winner-name" style="color: var(--text-muted);">대기 중</div>
        </div>`;
    }
    html += `</div>`;

    container.innerHTML = html;
}

// 개별 경기 노드 그리기 헬퍼
function renderCupMatchNode(match, round) {
    const playerTeamId = getActiveCupUserTeamId();
    const isPlayerMatch = (match.team1 && match.team1.id === playerTeamId) || (match.team2 && match.team2.id === playerTeamId);
    const isActive = (cupState.round === round && isPlayerMatch && match.status !== 'completed');
    const activeClass = isActive ? 'match-active' : '';
    
    let t1Html = '';
    if (match.team1) {
        let t1Class = '';
        if (match.winner === 'team1') t1Class = 'team-won';
        else if (match.winner === 'team2') t1Class = 'team-lost';
        if (match.team1.id === playerTeamId) t1Class += ' team-player';
        
        let score1Val = match.score1 !== null ? match.score1 : '-';
        if (match.pkScore1 !== undefined && match.pkScore2 !== undefined) {
            score1Val = `${match.score1} (${match.pkScore1})`;
        }
        
        t1Html = `
            <div class="bracket-team ${t1Class}">
                <span class="bracket-team-name">
                    ${getCupTeamEmblemHtml(match.team1, 14)}
                    <span>${match.team1.name}</span>
                </span>
                <span class="bracket-team-score">${score1Val}</span>
            </div>
        `;
    } else {
        t1Html = `
            <div class="bracket-team" style="opacity: 0.5;">
                <span class="bracket-team-name">대기 중</span>
                <span class="bracket-team-score">-</span>
            </div>
        `;
    }

    let t2Html = '';
    if (match.team2) {
        let t2Class = '';
        if (match.winner === 'team2') t2Class = 'team-won';
        else if (match.winner === 'team1') t2Class = 'team-lost';
        if (match.team2.id === playerTeamId) t2Class += ' team-player';
        
        let score2Val = match.score2 !== null ? match.score2 : '-';
        if (match.pkScore1 !== undefined && match.pkScore2 !== undefined) {
            score2Val = `${match.score2} (${match.pkScore2})`;
        }
        
        t2Html = `
            <div class="bracket-team ${t2Class}">
                <span class="bracket-team-name">
                    ${getCupTeamEmblemHtml(match.team2, 14)}
                    <span>${match.team2.name}</span>
                </span>
                <span class="bracket-team-score">${score2Val}</span>
            </div>
        `;
    } else {
        t2Html = `
            <div class="bracket-team" style="opacity: 0.5;">
                <span class="bracket-team-name">대기 중</span>
                <span class="bracket-team-score">-</span>
            </div>
        `;
    }

    return `
        <div class="bracket-match ${activeClass}">
            ${t1Html}
            ${t2Html}
        </div>
    `;
}

// 팀 엠블럼 HTML 헬퍼 (K1/EPL 엠블럼 + K2 컬러 쉴드 아이콘 분기)
function getCupTeamEmblemHtml(team, size = 18) {
    if (!team) return '';
    const userTeamId = getActiveCupUserTeamId();
    const isPlayer = team.id === userTeamId;
    const isGlow = (isPlayer && size >= 30) ? 'match-emblem-glow' : '';

    if (team.emblem) {
        return `<img src="${team.emblem}" alt="${team.name}" class="match-emblem-img ${isGlow}" style="height: ${size}px; width: ${size}px; object-fit: contain; vertical-align: middle; flex-shrink: 0; filter: drop-shadow(0 1px 2px rgba(0,0,0,0.3));">`;
    }

    const k1Mapping = {
        "jeonbuk": "img/mark_jb.svg",
        "ulsan": "img/mark_ulsan.png",
        "seoul": "img/mark_seoul.png",
        "pohang": "img/mark_pohang.png",
        "gangwon": "img/mark_gangwon.png",
        "gwangju": "img/mark_gwangju.png",
        "gimcheon": "img/mark_kc.png",
        "bucheon_fc": "img/mark_buchn.png",
        "jeju": "img/mark_jeju.png",
        "daejeon": "img/mark_dj.png",
        "anyang": "img/mark_anyang.png",
        "incheon": "img/mark_incheon.png"
    };

    if (k1Mapping[team.id]) {
        return `<img src="${k1Mapping[team.id]}" alt="${team.name}" class="match-emblem-img ${isGlow}" style="height: ${size}px; width: ${size}px; object-fit: contain; vertical-align: middle; flex-shrink: 0; filter: drop-shadow(0 1px 2px rgba(0,0,0,0.3));">`;
    } else {
        let color = '#94a3b8';
        if (team.id === 'suwon_samsung') color = '#2563eb'; // 수원 블루
        else if (team.id === 'daegu_fc') color = '#38bdf8'; // 대구 하늘
        else if (team.id === 'busan_ipark') color = '#dc2626'; // 부산 빨강
        else if (team.id === 'seoul_e_land') color = '#d97706'; // 서울E 금빛/남색 계열 대체
        
        return `<i class="fa-solid fa-shield-halved" style="color: ${color}; font-size: ${size - 2}px; width: ${size}px; height: ${size}px; display: inline-flex; align-items: center; justify-content: center; vertical-align: middle; flex-shrink: 0; filter: drop-shadow(0 1px 2px rgba(0,0,0,0.4));"></i>`;
    }
}

// 7. 득점/도움 순위판 렌더링
function renderCupStats() {
    const goalsBody = document.getElementById('cupGoalsBody');
    const assistsBody = document.getElementById('cupAssistsBody');
    if (!goalsBody || !assistsBody) return;

    const playerTeamId = getActiveCupUserTeamId();

    // 동일 선수 타 클래스 기록 통합 및 실시간 랭킹 정렬 보장
    if (cupState.stats && cupState.stats.scorers) {
        if (typeof mergeTournamentStatArray === 'function') {
            const mergedScorers = mergeTournamentStatArray(cupState.stats.scorers, 'goals', playerTeamId);
            if (mergedScorers.changed) cupState.stats.scorers = mergedScorers.merged;
        }
        cupState.stats.scorers.sort((a, b) => b.goals - a.goals);
    }
    if (cupState.stats && cupState.stats.assisters) {
        if (typeof mergeTournamentStatArray === 'function') {
            const mergedAssisters = mergeTournamentStatArray(cupState.stats.assisters, 'assists', playerTeamId);
            if (mergedAssisters.changed) cupState.stats.assisters = mergedAssisters.merged;
        }
        cupState.stats.assisters.sort((a, b) => b.assists - a.assists);
    }

    goalsBody.innerHTML = '';
    if (!cupState.stats.scorers || cupState.stats.scorers.length === 0) {
        goalsBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: #64748b; padding: 12px; font-size: 0.8rem;">득점 기록이 없습니다.</td></tr>`;
    } else {
        cupState.stats.scorers.slice(0, 5).forEach((p, idx) => {
            const isPlayer = p.teamId === playerTeamId;
            const rowStyle = isPlayer ? 'style="background: rgba(0, 255, 135, 0.08); font-weight: bold; color: #ffd700;"' : '';
            goalsBody.innerHTML += `
                <tr ${rowStyle} style="border-bottom: 1px solid rgba(255, 255, 255, 0.05);">
                    <td style="padding: 6px; text-align: center;">${idx + 1}</td>
                    <td style="padding: 6px;">${p.name}</td>
                    <td style="padding: 6px; color: #94a3b8; font-size: 0.72rem;">${p.teamName}</td>
                    <td style="padding: 6px; text-align: center; font-weight: bold; color: #ffd700;">${p.goals}</td>
                </tr>
            `;
        });
    }

    assistsBody.innerHTML = '';
    if (!cupState.stats.assisters || cupState.stats.assisters.length === 0) {
        assistsBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: #64748b; padding: 12px; font-size: 0.8rem;">도움 기록이 없습니다.</td></tr>`;
    } else {
        cupState.stats.assisters.slice(0, 5).forEach((p, idx) => {
            const isPlayer = p.teamId === playerTeamId;
            const rowStyle = isPlayer ? 'style="background: rgba(0, 255, 135, 0.08); font-weight: bold; color: #00ff87;"' : '';
            assistsBody.innerHTML += `
                <tr ${rowStyle} style="border-bottom: 1px solid rgba(255, 255, 255, 0.05);">
                    <td style="padding: 6px; text-align: center;">${idx + 1}</td>
                    <td style="padding: 6px;">${p.name}</td>
                    <td style="padding: 6px; color: #94a3b8; font-size: 0.72rem;">${p.teamName}</td>
                    <td style="padding: 6px; text-align: center; font-weight: bold; color: #00ff87;">${p.assists}</td>
                </tr>
            `;
        });
    }
}

// 8. 리그컵 경기 시뮬레이터 (15초 단판 라이브 텍스트 중계)
function startCupMatchSimulation() {
    const tournamentName = getActiveCupTournamentName();
    const playerTeamId = getActiveCupUserTeamId();
    const playerTeamName = getActiveCupUserTeamName();

    if (cupState.isFinished) {
        alert(`이미 이번 시즌 ${tournamentName}이 종료되었습니다.`);
        return;
    }

    const curRound = cupState.round;
    const matches = cupState.bracket[curRound];
    
    const playerMatch = matches.find(m => (m.team1 && m.team1.id === playerTeamId) || (m.team2 && m.team2.id === playerTeamId));
    if (!playerMatch) {
        alert("플레이어 매치를 찾을 수 없습니다. 이미 탈락하셨거나 오류가 발생했습니다.");
        return;
    }

    if (playerMatch.status === 'completed') {
        advanceCupRound();
        initCupTab();
        return;
    }

    const btn = document.getElementById('btnStartCupMatch');
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin" style="margin-right: 8px;"></i>경기 중계 중...`;
    }

    const commBox = document.getElementById('cupCommentaryScroll');
    if (commBox) commBox.innerHTML = '';

    const addCommentary = (min, text, type = 'normal') => {
        const item = document.createElement('div');
        item.className = `comm-item comm-${type}`;
        const timestamp = min === 'SYSTEM' || min === 'FT' || min === 'HT' || min === '종료' || min === 'PK' || String(min).startsWith('PK') ? '' : `<strong style="color:#ffd700; margin-right: 6px;">${min}'</strong>`;
        item.innerHTML = `${timestamp}${text}`;
        if (commBox) {
            commBox.appendChild(item);
            commBox.scrollTop = commBox.scrollHeight;
        }
    };

    if (typeof playMatchStartSound === 'function') {
        try { playMatchStartSound(); } catch (e) {}
    }

    const timeDisplay = document.getElementById('cupSbTimeDisplay');
    if (timeDisplay) {
        timeDisplay.textContent = "0'";
        timeDisplay.classList.add('live-ticking');
    }

    let playerScorerName = "이승우";
    let playerAssisterName = "송민규";
    try {
        if (typeof squadFormation !== 'undefined' && squadFormation["ST"] && CARDS_DATABASE[squadFormation["ST"]]) {
            playerScorerName = CARDS_DATABASE[squadFormation["ST"]].name;
        }
        if (typeof getFormationMidfielders === 'function') {
            const mfs = getFormationMidfielders(currentFormation, squadFormation);
            if (mfs.length > 0) playerAssisterName = mfs[0].name;
        } else if (typeof squadFormation !== 'undefined' && squadFormation["CM"] && CARDS_DATABASE[squadFormation["CM"]]) {
            playerAssisterName = CARDS_DATABASE[squadFormation["CM"]].name;
        }
    } catch(e) {}

    // 실제 플레이어 스쿼드 OVR 및 전술 보너스 연산
    const formTactic = getPlayerFormationTacticBonuses();
    const formationAttackBoost = formTactic.formationAttackBoost;
    const formationScoreBoost = formTactic.formationScoreBoost;
    const formationTacticDetailsHtml = formTactic.formationTacticDetailsHtml;

    const detailedTactic = getPlayerDetailedTacticBonuses();
    const detailedTacticBonus = detailedTactic.detailedTacticBonus;
    const suitabilityBonus = detailedTactic.suitabilityBonus;
    const detailedTacticLabel = detailedTactic.detailedTacticLabel;
    const suitabilityLabel = detailedTactic.suitabilityLabel;

    const isHome = playerMatch.team1.id === playerTeamId;
    const opponent = isHome ? playerMatch.team2 : playerMatch.team1;

    const finalOvrs = calculateFinalMatchOvrs('neutral', isHome, opponent.rating, false);
    const playerOvr = finalOvrs.playerOvr;
    const opponentOvr = finalOvrs.opponentOvr;
    const diff = playerOvr - opponentOvr;
    
    const maxProb = 0.80;
    const minProb = 0.20;
    
    const oppFormation = TEAM_FORMATIONS_PRESET[opponent.id] || "4-4-2";
    const compatibilityBonus = getFormationCompatibilityBonus(currentFormation, oppFormation);
    const playerAttackProb = Math.min(maxProb, Math.max(minProb, 0.40 + (diff * 0.019) + formationAttackBoost + suitabilityBonus + detailedTacticBonus + compatibilityBonus - (isHardMode ? 0.05 : 0)));
    
    let activeDiff = diff;
    let activePlayerAttackProb = playerAttackProb;

    const commentaryData = {
        playerOvr: playerOvr,
        opponentName: opponent.name,
        opponentOvr: opponentOvr,
        isPlayerHome: isHome,
        playerScoreVal: 0,
        opponentScoreVal: 0,
        activeGk: (squadFormation["GK"] && CARDS_DATABASE[squadFormation["GK"]]) ? CARDS_DATABASE[squadFormation["GK"]].name : "무명 골키퍼",
        detailedTacticLabel: detailedTacticLabel,
        suitabilityLabel: suitabilityLabel,
        playerAttackProb: playerAttackProb,
        compatibilityBonus: compatibilityBonus
    };

    let playerScoreVal = 0;
    let opponentScoreVal = 0;

    addCommentary('SYSTEM', getMatchEventCommentary('PRE_ANALYZE', commentaryData, false), 'system');
    if (formationTacticDetailsHtml) addCommentary('SYSTEM', formationTacticDetailsHtml, 'attack');
    if (detailedTacticLabel || suitabilityLabel) {
        addCommentary('SYSTEM', getMatchEventCommentary('TACTIC_ANALYZE', commentaryData, false), 'attack');
    }

    const benchCtx = (typeof createMatchBenchContext === 'function')
        ? createMatchBenchContext(currentFormation, squadFormation, typeof squadBench !== 'undefined' ? squadBench : {}, playerDeck)
        : null;
    const activeSquad = benchCtx ? benchCtx.matchSquad : squadFormation;
    const getLiveCupPlayers = () => benchCtx ? benchCtx.getActivePlayers() : {
        ST: playerScorerName,
        LW: playerLwName(),
        RW: playerRwName(),
        CM: playerAssisterName,
        GK: commentaryData.activeGk
    };

    const matchMinutes = [0, 15, 30, 45, 52, 63, 74, 82, 88, 90];
    const eventMins = [15, 45, 63, 82, 88];
    let tickIdx = 0;

    if (isDeveloperMode) {
        if (timeDisplay) {
            timeDisplay.textContent = "종료";
            timeDisplay.classList.remove('live-ticking');
        }
        
        matchMinutes.forEach(currentMin => {
            if (currentMin === 0) {
                addCommentary(0, getMatchEventCommentary('KICKOFF', commentaryData, false), 'normal');
            } else if (eventMins.includes(currentMin)) {
                if (benchCtx && typeof applySecondHalfBenchSubstitution === 'function') {
                    const subEvent = applySecondHalfBenchSubstitution(benchCtx, currentMin, playerScoreVal, opponentScoreVal);
                    if (subEvent) {
                        addCommentary(currentMin, subEvent.commentary, 'system');
                        const updatedP = getLiveCupPlayers();
                        playerScorerName = updatedP.ST;
                        playerAssisterName = updatedP.CM;
                        commentaryData.activeGk = updatedP.GK;
                    }
                }
                // 특별 돌발 변수 체크
                const activePlayers = getLiveCupPlayers();
                const specialEvent = rollSpecialMatchEvent(activePlayers, opponent.name);
                
                if (specialEvent) {
                    addCommentary(currentMin, specialEvent.eventDesc, 'system');
                    if (specialEvent.type === "pk_player") {
                        const isGoal = specialEvent.isGoal;
                        if (isGoal) {
                            playerScoreVal++;
                            const goalData = determineScorerAndAssister(1, activeSquad); // PK는 보통 ST가 키커
                            addPlayerStatRecord(isHome ? playerMatch.team1 : playerMatch.team2, goalData.scorerName, goalData.assisterName);
                            addCommentary(currentMin, specialEvent.eventGoal, 'goal');
                        } else {
                            addCommentary(currentMin, specialEvent.eventFail, 'normal');
                        }
                    } else if (specialEvent.type === "pk_opponent") {
                        const isGoal = specialEvent.isGoal;
                        if (isGoal) {
                            opponentScoreVal++;
                            const oppGoalData = determineOpponentScorerAndAssister(opponent.id);
                            addPlayerStatRecord(isHome ? playerMatch.team2 : playerMatch.team1, oppGoalData.scorerName, oppGoalData.assisterName);
                            let pkCommentaryText = specialEvent.eventGoal;
                            if (oppGoalData.scorerName && oppGoalData.scorerName !== "상대 공격수") {
                                pkCommentaryText = `⚽ <strong>[PK 실점]</strong> 상대 키커 <strong>${oppGoalData.scorerName}</strong>의 강력한 슛이 그대로 그물을 출렁입니다! 골키퍼가 방향을 읽지 못했습니다.`;
                            }
                            addCommentary(currentMin, pkCommentaryText, 'normal');
                        } else {
                            addCommentary(currentMin, specialEvent.eventFail, 'normal');
                        }
                    } else if (specialEvent.type === "red_opponent") {
                        activeDiff += specialEvent.ovrChange; // +5
                        activePlayerAttackProb = Math.min(maxProb, Math.max(minProb, 0.40 + (activeDiff * 0.019) + formationAttackBoost + suitabilityBonus + detailedTacticBonus - (isHardMode ? 0.05 : 0)));
                        addCommentary(currentMin, specialEvent.eventFail, 'normal');
                    } else if (specialEvent.type === "red_player") {
                        activeDiff += specialEvent.ovrChange; // -5
                        activePlayerAttackProb = Math.min(maxProb, Math.max(minProb, 0.40 + (activeDiff * 0.019) + formationAttackBoost + suitabilityBonus + detailedTacticBonus - (isHardMode ? 0.05 : 0)));
                        addCommentary(currentMin, specialEvent.eventFail, 'normal');
                    }
                } else {
                    const isPlayerAttack = Math.random() < activePlayerAttackProb;
                    
                    if (isPlayerAttack) {
                        let selectedOption = 1;
                        if (Math.random() < 0.10) {
                            selectedOption = 3; // 🚀 찬스의 10% 확률로 CM 대포알 중거리슛
                        } else {
                            let attackOptions = [0, 1, 2];
                            if (currentFormation === '4-2-3-1') attackOptions.push(5);
                            selectedOption = attackOptions[Math.floor(Math.random() * attackOptions.length)];
                        }
                        let chancePlayerStat = 75;
                        const chanceSquad = (typeof activeSquad !== 'undefined' && activeSquad) ? activeSquad : squadFormation;
                        
                        if (selectedOption === 0) {
                            const lwCardId = chanceSquad['LW'];
                            if (lwCardId && CARDS_DATABASE[lwCardId]) chancePlayerStat = getWingerChanceStat('LW', getAwakenedCard(lwCardId));
                        } else if (selectedOption === 1) {
                            const stCardId = chanceSquad['ST'];
                            if (stCardId && CARDS_DATABASE[stCardId]) chancePlayerStat = getStrikerChanceStat('ST', getAwakenedCard(stCardId), strikerStyles);
                        } else if (selectedOption === 2) {
                            const rwCardId = chanceSquad['RW'];
                            if (rwCardId && CARDS_DATABASE[rwCardId]) chancePlayerStat = getWingerChanceStat('RW', getAwakenedCard(rwCardId));
                        } else if (selectedOption === 3) {
                            const mfList = (typeof getFormationMidfielders === 'function')
                                ? getFormationMidfielders(currentFormation, chanceSquad, playerDeck)
                                : [];
                            if (mfList.length > 0) {
                                chancePlayerStat = Math.max(...mfList.map(m => m.sho + getPositionMatchGoalBonus(m.slot, m.card)));
                            } else {
                                chancePlayerStat = 75;
                            }
                        } else if (selectedOption === 5) {
                            const cmCardId = chanceSquad['CM'];
                            if (cmCardId && CARDS_DATABASE[cmCardId]) chancePlayerStat = getGoalCalculationStat('CM', getAwakenedCard(cmCardId), 'dri');
                        }
                        
                        const scoreProb = calculatePlayerScoreProb(activeDiff, chancePlayerStat, opponentOvr, formationScoreBoost, suitabilityBonus, null, benchCtx ? benchCtx.jokerScoreBonus : 0);
                        const isGoal = Math.random() < scoreProb;
                        
                        const isTacticActive = detailedTacticBonus > 0;
                        const { eventDesc, eventGoal, eventFail } = getDetailedTacticCommentary(selectedOption, currentFormation, isTacticActive, activePlayers, activeSquad, playerDeck, wingerStyles, strikerStyles);
                        
                        addCommentary(currentMin, eventDesc, 'attack');
                        
                        if (isGoal) {
                            playerScoreVal++;
                            const goalData = determineScorerAndAssister(selectedOption, activeSquad);
                            addPlayerStatRecord(isHome ? playerMatch.team1 : playerMatch.team2, goalData.scorerName, goalData.assisterName);
                            addCommentary(currentMin, eventGoal, 'goal');
                        } else {
                            addCommentary(currentMin, eventFail, 'normal');
                        }
                    } else {
                        let playerGkStat = 70;
                        const gkCardId = activeSquad['GK'];
                        if (gkCardId && CARDS_DATABASE[gkCardId]) {
                            const card = getAwakenedCard(gkCardId);
                            playerGkStat = getGoalCalculationStat('GK', card, 'def', currentFormation, card.rating || 70);
                        }
                        
                        const oppScoreProb = calculateOpponentScoreProb(activeDiff, opponentOvr, playerGkStat, currentFormation, activeSquad, playerDeck, benchCtx ? benchCtx.lockdownDefenseBonus : 0);
                        const isGoal = Math.random() < oppScoreProb;
                        
                        addCommentary(currentMin, getMatchEventCommentary('OPP_ATTACK', commentaryData, false), 'attack');
                        
                        if (isGoal) {
                            opponentScoreVal++;
                            const oppGoalData = determineOpponentScorerAndAssister(opponent.id);
                            addPlayerStatRecord(isHome ? playerMatch.team2 : playerMatch.team1, oppGoalData.scorerName, oppGoalData.assisterName);
                            const goalCommentaryData = { ...commentaryData, opponentScorerName: oppGoalData.scorerName, opponentAssisterName: oppGoalData.assisterName };
                            addCommentary(currentMin, getMatchEventCommentary('OPP_GOAL', goalCommentaryData, false), 'normal');
                        } else {
                            addCommentary(currentMin, getMatchEventCommentary('GK_SAVE', commentaryData, false), 'normal');
                        }
                    }
                }
            } else if (currentMin === 45) {
                commentaryData.playerScoreVal = isHome ? playerScoreVal : opponentScoreVal;
                commentaryData.opponentScoreVal = isHome ? opponentScoreVal : playerScoreVal;
                addCommentary('HT', getMatchEventCommentary('HALFTIME', commentaryData, false), 'system');
            }
        });

        // 스코어판 갱신
        if (isHome) {
            document.getElementById('cupHomeScore').innerText = playerScoreVal;
            document.getElementById('cupAwayScore').innerText = opponentScoreVal;
        } else {
            document.getElementById('cupHomeScore').innerText = opponentScoreVal;
            document.getElementById('cupAwayScore').innerText = playerScoreVal;
        }

        commentaryData.playerScoreVal = isHome ? playerScoreVal : opponentScoreVal;
        commentaryData.opponentScoreVal = isHome ? opponentScoreVal : playerScoreVal;
        addCommentary('FT', getMatchEventCommentary('FULLTIME', commentaryData, false), 'system');

        if (playerScoreVal === opponentScoreVal) {
            if (benchCtx && typeof applyKnockoutGkSubstitution === 'function') {
                const gkSub = applyKnockoutGkSubstitution(benchCtx);
                if (gkSub) {
                    addCommentary('SYSTEM', gkSub.commentary, 'system');
                    commentaryData.activeGk = gkSub.inName;
                }
            }
            addCommentary('SYSTEM', "⚖️ 정규 시간 90분 무승부! 토너먼트 규정에 따라 연장전으로 돌입합니다.", "system");
            runActualCupExtraTime(playerScoreVal, opponentScoreVal, playerMatch, playerOvr, opponent.rating, playerScorerName, playerAssisterName, isHome);
        } else {
            finalizeCupMatch(isHome ? playerScoreVal : opponentScoreVal, isHome ? opponentScoreVal : playerScoreVal, playerMatch);
        }
        return;
    }

    const matchTimer = setInterval(() => {
        const currentMin = matchMinutes[tickIdx];
        if (timeDisplay) timeDisplay.textContent = `${currentMin}'`;

        if (currentMin === 0) {
            addCommentary(0, getMatchEventCommentary('KICKOFF', commentaryData, false), 'normal');
        } else if (eventMins.includes(currentMin)) {
            if (benchCtx && typeof applySecondHalfBenchSubstitution === 'function') {
                const subEvent = applySecondHalfBenchSubstitution(benchCtx, currentMin, playerScoreVal, opponentScoreVal);
                if (subEvent) {
                    addCommentary(currentMin, subEvent.commentary, 'system');
                    const updatedP = getLiveCupPlayers();
                    playerScorerName = updatedP.ST;
                    playerAssisterName = updatedP.CM;
                    commentaryData.activeGk = updatedP.GK;
                }
            }
            // 특별 돌발 변수 체크
            const activePlayers = getLiveCupPlayers();
            const specialEvent = rollSpecialMatchEvent(activePlayers, opponent.name);
            
            if (specialEvent) {
                addCommentary(currentMin, specialEvent.eventDesc, 'system');
                if (specialEvent.type === "pk_player") {
                    const isGoal = specialEvent.isGoal;
                    if (isGoal) {
                        playerScoreVal++;
                        if (isHome) {
                            document.getElementById('cupHomeScore').innerText = playerScoreVal;
                        } else {
                            document.getElementById('cupAwayScore').innerText = playerScoreVal;
                        }
                        if (typeof playGoalSound === 'function') {
                            try { playGoalSound(); } catch (e) {}
                        }
                        
                        const goalData = determineScorerAndAssister(1, activeSquad); // PK는 보통 ST가 키커
                        addPlayerStatRecord(isHome ? playerMatch.team1 : playerMatch.team2, goalData.scorerName, goalData.assisterName);
                        
                        setTimeout(() => {
                            addCommentary(currentMin, specialEvent.eventGoal, 'goal');
                        }, 400);
                    } else {
                        setTimeout(() => {
                            addCommentary(currentMin, specialEvent.eventFail, 'normal');
                        }, 400);
                    }
                } else if (specialEvent.type === "pk_opponent") {
                    const isGoal = specialEvent.isGoal;
                    if (isGoal) {
                        opponentScoreVal++;
                        if (isHome) {
                            document.getElementById('cupAwayScore').innerText = opponentScoreVal;
                        } else {
                            document.getElementById('cupHomeScore').innerText = opponentScoreVal;
                        }
                        if (typeof playGoalSound === 'function') {
                            try { playGoalSound(); } catch (e) {}
                        }
                        const oppGoalData = determineOpponentScorerAndAssister(opponent.id);
                        addPlayerStatRecord(isHome ? playerMatch.team2 : playerMatch.team1, oppGoalData.scorerName, oppGoalData.assisterName);
                        
                        setTimeout(() => {
                            let pkCommentaryText = specialEvent.eventGoal;
                            if (oppGoalData.scorerName && oppGoalData.scorerName !== "상대 공격수") {
                                pkCommentaryText = `⚽ <strong>[PK 실점]</strong> 상대 키커 <strong>${oppGoalData.scorerName}</strong>의 강력한 슛이 그대로 그물을 출렁입니다! 골키퍼가 방향을 읽지 못했습니다.`;
                            }
                            addCommentary(currentMin, pkCommentaryText, 'normal');
                        }, 400);
                    } else {
                        setTimeout(() => {
                            addCommentary(currentMin, specialEvent.eventFail, 'normal');
                        }, 400);
                    }
                } else if (specialEvent.type === "red_opponent") {
                    activeDiff += specialEvent.ovrChange; // +5
                    activePlayerAttackProb = Math.min(maxProb, Math.max(minProb, 0.40 + (activeDiff * 0.019) + formationAttackBoost + suitabilityBonus + detailedTacticBonus - (isHardMode ? 0.05 : 0)));
                    setTimeout(() => {
                        addCommentary(currentMin, specialEvent.eventFail, 'normal');
                    }, 400);
                } else if (specialEvent.type === "red_player") {
                    activeDiff += specialEvent.ovrChange; // -5
                    activePlayerAttackProb = Math.min(maxProb, Math.max(minProb, 0.40 + (activeDiff * 0.019) + formationAttackBoost + suitabilityBonus + detailedTacticBonus - (isHardMode ? 0.05 : 0)));
                    setTimeout(() => {
                        addCommentary(currentMin, specialEvent.eventFail, 'normal');
                    }, 400);
                }
            } else {
                const isPlayerAttack = Math.random() < activePlayerAttackProb;
                
                if (isPlayerAttack) {
                    let selectedOption = 1;
                    if (Math.random() < 0.10) {
                        selectedOption = 3; // 🚀 찬스의 10% 확률로 CM 대포알 중거리슛
                    } else {
                        let attackOptions = [0, 1, 2];
                        if (currentFormation === '4-2-3-1') attackOptions.push(5);
                        selectedOption = attackOptions[Math.floor(Math.random() * attackOptions.length)];
                    }
                    let chancePlayerStat = 75;
                    const chanceSquad = (typeof activeSquad !== 'undefined' && activeSquad) ? activeSquad : squadFormation;
                    
                    if (selectedOption === 0) {
                        const lwCardId = chanceSquad['LW'];
                        if (lwCardId && CARDS_DATABASE[lwCardId]) chancePlayerStat = getWingerChanceStat('LW', getAwakenedCard(lwCardId));
                    } else if (selectedOption === 1) {
                        const stCardId = chanceSquad['ST'];
                        if (stCardId && CARDS_DATABASE[stCardId]) chancePlayerStat = getStrikerChanceStat('ST', getAwakenedCard(stCardId), strikerStyles);
                    } else if (selectedOption === 2) {
                        const rwCardId = chanceSquad['RW'];
                        if (rwCardId && CARDS_DATABASE[rwCardId]) chancePlayerStat = getWingerChanceStat('RW', getAwakenedCard(rwCardId));
                    } else if (selectedOption === 3) {
                        const mfList = (typeof getFormationMidfielders === 'function')
                            ? getFormationMidfielders(currentFormation, chanceSquad, playerDeck)
                            : [];
                        if (mfList.length > 0) {
                            chancePlayerStat = Math.max(...mfList.map(m => m.sho + getPositionMatchGoalBonus(m.slot, m.card)));
                        } else {
                            chancePlayerStat = 75;
                        }
                    } else if (selectedOption === 5) {
                        const cmCardId = chanceSquad['CM'];
                        if (cmCardId && CARDS_DATABASE[cmCardId]) chancePlayerStat = getGoalCalculationStat('CM', getAwakenedCard(cmCardId), 'dri');
                    }
                    
                    const scoreProb = calculatePlayerScoreProb(activeDiff, chancePlayerStat, opponentOvr, formationScoreBoost, suitabilityBonus, null, benchCtx ? benchCtx.jokerScoreBonus : 0);
                    const isGoal = Math.random() < scoreProb;
                    
                    const isTacticActive = detailedTacticBonus > 0;
                    const { eventDesc, eventGoal, eventFail } = getDetailedTacticCommentary(selectedOption, currentFormation, isTacticActive, activePlayers, activeSquad, playerDeck, wingerStyles, strikerStyles);
                    
                    addCommentary(currentMin, eventDesc, 'attack');
                    
                    if (isGoal) {
                        playerScoreVal++;
                        if (isHome) {
                            document.getElementById('cupHomeScore').innerText = playerScoreVal;
                        } else {
                            document.getElementById('cupAwayScore').innerText = playerScoreVal;
                        }
                        if (typeof playGoalSound === 'function') {
                            try { playGoalSound(); } catch (e) {}
                        }
                        
                        const goalData = determineScorerAndAssister(selectedOption, activeSquad);
                        addPlayerStatRecord(isHome ? playerMatch.team1 : playerMatch.team2, goalData.scorerName, goalData.assisterName);
                        
                        setTimeout(() => {
                            addCommentary(currentMin, eventGoal, 'goal');
                        }, 400);
                    } else {
                        setTimeout(() => {
                            addCommentary(currentMin, eventFail, 'normal');
                        }, 400);
                    }
                } else {
                    let playerGkStat = 70;
                    const gkCardId = activeSquad['GK'];
                    if (gkCardId && CARDS_DATABASE[gkCardId]) {
                        const card = getAwakenedCard(gkCardId);
                        playerGkStat = getGoalCalculationStat('GK', card, 'def', currentFormation, card.rating || 70);
                    }
                    
                    const oppScoreProb = calculateOpponentScoreProb(activeDiff, opponentOvr, playerGkStat, currentFormation, activeSquad, playerDeck, benchCtx ? benchCtx.lockdownDefenseBonus : 0);
                    const isGoal = Math.random() < oppScoreProb;
                    
                    addCommentary(currentMin, getMatchEventCommentary('OPP_ATTACK', commentaryData, false), 'attack');
                    
                    if (isGoal) {
                        opponentScoreVal++;
                        if (isHome) {
                            document.getElementById('cupAwayScore').innerText = opponentScoreVal;
                        } else {
                            document.getElementById('cupHomeScore').innerText = opponentScoreVal;
                        }
                        if (typeof playGoalSound === 'function') {
                            try { playGoalSound(); } catch (e) {}
                        }
                        const oppGoalData = determineOpponentScorerAndAssister(opponent.id);
                        addPlayerStatRecord(isHome ? playerMatch.team2 : playerMatch.team1, oppGoalData.scorerName, oppGoalData.assisterName);
                        
                        setTimeout(() => {
                            const goalCommentaryData = { ...commentaryData, opponentScorerName: oppGoalData.scorerName, opponentAssisterName: oppGoalData.assisterName };
                            addCommentary(currentMin, getMatchEventCommentary('OPP_GOAL', goalCommentaryData, false), 'normal');
                        }, 400);
                    } else {
                        setTimeout(() => {
                            addCommentary(currentMin, getMatchEventCommentary('GK_SAVE', commentaryData, false), 'normal');
                        }, 400);
                    }
                }
            }
        } else if (currentMin === 45) {
            commentaryData.playerScoreVal = isHome ? playerScoreVal : opponentScoreVal;
            commentaryData.opponentScoreVal = isHome ? opponentScoreVal : playerScoreVal;
            addCommentary('HT', getMatchEventCommentary('HALFTIME', commentaryData, false), 'system');
        }

        tickIdx++;

        if (tickIdx >= matchMinutes.length) {
            clearInterval(matchTimer);
            
            commentaryData.playerScoreVal = isHome ? playerScoreVal : opponentScoreVal;
            commentaryData.opponentScoreVal = isHome ? opponentScoreVal : playerScoreVal;
            addCommentary('FT', getMatchEventCommentary('FULLTIME', commentaryData, false), 'system');

            if (playerScoreVal === opponentScoreVal) {
                if (benchCtx && typeof applyKnockoutGkSubstitution === 'function') {
                    const gkSub = applyKnockoutGkSubstitution(benchCtx);
                    if (gkSub) {
                        addCommentary('SYSTEM', gkSub.commentary, 'system');
                        commentaryData.activeGk = gkSub.inName;
                    }
                }
                addCommentary('SYSTEM', "⚖️ 정규 시간 90분 무승부! 토너먼트 규정에 따라 연장전으로 돌입합니다.", "system");
                setTimeout(() => {
                    const etData = {
                        team1Name: isHome ? playerTeamName : opponent.name,
                        team2Name: isHome ? opponent.name : playerTeamName,
                        rating1: isHome ? playerOvr : opponent.rating,
                        rating2: isHome ? opponent.rating : playerOvr,
                        score1: isHome ? playerScoreVal : opponentScoreVal,
                        score2: isHome ? opponentScoreVal : playerScoreVal,
                        playerScorerName: playerScorerName,
                        playerAssisterName: playerAssisterName,
                        isTeam1Jeonbuk: isHome,
                        opponentTeamId: opponent.id
                    };
                    runActualCupExtraTime(playerScoreVal, opponentScoreVal, playerMatch, playerOvr, opponent.rating, playerScorerName, playerAssisterName, isHome);
                }, 1200);
            } else {
                finalizeCupMatch(isHome ? playerScoreVal : opponentScoreVal, isHome ? opponentScoreVal : playerScoreVal, playerMatch);
            }
        }
    }, 1500);
}

function playerLwName() {
    return (squadFormation["LW"] && CARDS_DATABASE[squadFormation["LW"]]) ? CARDS_DATABASE[squadFormation["LW"]].name : "무명 윙어";
}
function playerRwName() {
    return (squadFormation["RW"] && CARDS_DATABASE[squadFormation["RW"]]) ? CARDS_DATABASE[squadFormation["RW"]].name : "무명 윙백";
}

function runActualCupExtraTime(score1, score2, playerMatch, playerOvr, opponentOvr, playerScorerName, playerAssisterName, isHome) {
    const timeDisplay = document.getElementById('cupSbTimeDisplay');
    const commBox = document.getElementById('cupCommentaryScroll');
    const playerTeamName = getActiveCupUserTeamName();
    
    const addCommentary = (min, text, type = 'normal') => {
        const item = document.createElement('div');
        item.className = `comm-item comm-${type}`;
        const timestamp = min === 'SYSTEM' || min === 'FT' || min === 'HT' || min === '종료' || min === 'PK' || String(min).startsWith('PK') ? '' : `<strong style="color:#ffd700; margin-right: 6px;">${min}'</strong>`;
        item.innerHTML = `${timestamp}${text}`;
        if (commBox) {
            commBox.appendChild(item);
            commBox.scrollTop = commBox.scrollHeight;
        }
    };

    let selectedOption = 1;
    if (Math.random() < 0.10) {
        selectedOption = 3; // 🚀 찬스의 10% 확률로 CM 대포알 중거리슛
    } else {
        let attackOptions = [0, 1, 2];
        if (typeof currentFormation !== 'undefined' && currentFormation === '4-2-3-1') attackOptions.push(5);
        selectedOption = attackOptions[Math.floor(Math.random() * attackOptions.length)];
    }
    const etGoalData = determineScorerAndAssister(selectedOption);
    const activeScorerName = etGoalData.scorerName;
    const activeAssisterName = etGoalData.assisterName;

    const etData = {
        team1Name: playerMatch.team1.name,
        team2Name: playerMatch.team2.name,
        rating1: playerMatch.team1.rating,
        rating2: playerMatch.team2.rating,
        score1: isHome ? score1 : score2,
        score2: isHome ? score2 : score1,
        playerScorerName: activeScorerName,
        playerAssisterName: activeAssisterName,
        isTeam1Jeonbuk: isHome,
        opponentTeamId: isHome ? playerMatch.team2.id : playerMatch.team1.id
    };

    const etResult = simulateExtraTimeEngine(etData);
    
    if (isDeveloperMode) {
        if (timeDisplay) {
            timeDisplay.innerText = "종료";
            timeDisplay.classList.remove('live-ticking');
        }
        
        etResult.events.forEach(ev => {
            if (ev.type === 'goal') {
                document.getElementById('cupHomeScore').innerText = ev.score1;
                document.getElementById('cupAwayScore').innerText = ev.score2;
                
                const isGoalByPlayer = (ev.side === 'team1' && isHome) || (ev.side === 'team2' && !isHome);
                if (isGoalByPlayer) {
                    addPlayerStatRecord(isHome ? playerMatch.team1 : playerMatch.team2, activeScorerName, activeAssisterName);
                } else {
                    addPlayerStatRecord(isHome ? playerMatch.team2 : playerMatch.team1, ev.scorerName, ev.assisterName);
                }
            }
            addCommentary(ev.min, ev.text, ev.type);
        });

        if (etResult.score1 === etResult.score2) {
            addCommentary('SYSTEM', "⚖️ 연장 120분 혈투 끝에도 승부가 나지 않았습니다! 최후의 승부차기로 돌입합니다.", "system");
            runActualCupPenaltyShootout(etResult.score1, etResult.score2, playerMatch, playerOvr, opponentOvr, isHome);
        } else {
            finalizeCupMatch(etResult.score1, etResult.score2, playerMatch);
        }
        return;
    }

    let etTick = 0;
    const etTimer = setInterval(() => {
        if (etTick < etResult.events.length) {
            const ev = etResult.events[etTick];
            if (timeDisplay) timeDisplay.innerText = ev.min;
            
            if (ev.type === 'goal') {
                if (typeof playGoalSound === 'function') {
                    try { playGoalSound(); } catch (e) {}
                }
                document.getElementById('cupHomeScore').innerText = ev.score1;
                document.getElementById('cupAwayScore').innerText = ev.score2;
                
                const isGoalByPlayer = (ev.side === 'team1' && isHome) || (ev.side === 'team2' && !isHome);
                if (isGoalByPlayer) {
                    addPlayerStatRecord(isHome ? playerMatch.team1 : playerMatch.team2, activeScorerName, activeAssisterName);
                } else {
                    addPlayerStatRecord(isHome ? playerMatch.team2 : playerMatch.team1, ev.scorerName, ev.assisterName);
                }
            }
            
            addCommentary(ev.min, ev.text, ev.type);
            etTick++;
        } else {
            clearInterval(etTimer);
            
            if (etResult.score1 === etResult.score2) {
                addCommentary('SYSTEM', "⚖️ 연장 120분 혈투 끝에도 승부가 나지 않았습니다! 최후의 승부차기로 돌입합니다.", "system");
                setTimeout(() => {
                    runActualCupPenaltyShootout(etResult.score1, etResult.score2, playerMatch, playerOvr, opponentOvr, isHome);
                }, 1200);
            } else {
                finalizeCupMatch(etResult.score1, etResult.score2, playerMatch);
            }
        }
    }, 1000);
}

function runActualCupPenaltyShootout(etScore1, etScore2, playerMatch, playerOvr, opponentOvr, isHome) {
    const timeDisplay = document.getElementById('cupSbTimeDisplay');
    const commBox = document.getElementById('cupCommentaryScroll');
    const playerTeamName = getActiveCupUserTeamName();
    
    if (timeDisplay) {
        timeDisplay.textContent = "PK";
        timeDisplay.classList.remove('live-ticking');
    }

    const addCommentary = (min, text, type = 'normal') => {
        const item = document.createElement('div');
        item.className = `comm-item comm-${type}`;
        const timestamp = min === 'SYSTEM' || min === 'FT' || min === 'HT' || min === '종료' || min === 'PK' || String(min).startsWith('PK') ? '' : `<strong style="color:#ffd700; margin-right: 6px;">${min}'</strong>`;
        item.innerHTML = `${timestamp}${text}`;
        if (commBox) {
            commBox.appendChild(item);
            commBox.scrollTop = commBox.scrollHeight;
        }
    };

    const pkData = {
        team1Name: playerMatch.team1.name,
        team2Name: playerMatch.team2.name,
        rating1: playerMatch.team1.rating,
        rating2: playerMatch.team2.rating,
        isTeam1Jeonbuk: isHome
    };

    const pkResult = simulatePenaltyShootoutEngine(pkData);
    
    if (isDeveloperMode) {
        pkResult.events.forEach(ev => {
            if (ev.round > 0) {
                document.getElementById('cupHomeScore').innerText = `${etScore1} (${ev.score1})`;
                document.getElementById('cupAwayScore').innerText = `${etScore2} (${ev.score2})`;
            }
            addCommentary(ev.round === 0 ? 'PK' : `PK ${ev.round}`, ev.text, ev.success ? 'goal' : 'normal');
        });
        
        finalizeCupMatch(etScore1, etScore2, playerMatch, pkResult.pkScore1, pkResult.pkScore2);
        return;
    }

    let pkTick = 0;
    const pkTimer = setInterval(() => {
        if (pkTick < pkResult.events.length) {
            const ev = pkResult.events[pkTick];
            
            if (ev.round > 0) {
                if (ev.success && typeof playGoalSound === 'function') {
                    try { playGoalSound(); } catch (e) {}
                }
                document.getElementById('cupHomeScore').innerText = `${etScore1} (${ev.score1})`;
                document.getElementById('cupAwayScore').innerText = `${etScore2} (${ev.score2})`;
            }
            
            addCommentary(ev.round === 0 ? 'PK' : `PK ${ev.round}`, ev.text, ev.success ? 'goal' : 'normal');
            pkTick++;
        } else {
            clearInterval(pkTimer);
            finalizeCupMatch(etScore1, etScore2, playerMatch, pkResult.pkScore1, pkResult.pkScore2);
        }
    }, 1200);
}

// 득점/도움 순위 가상 스코어링 누적 함수
function addPlayerStatRecord(team, scorerName, assisterName) {
    if (!team) return;
    
    const playerTeamId = getActiveCupUserTeamId();
    const isPlayer = team.id === playerTeamId;
    const normalizedScorerName = (isPlayer && scorerName && typeof getCanonicalPlayerName === 'function')
        ? getCanonicalPlayerName(scorerName, scorerName)
        : scorerName;
    const sName = normalizedScorerName ? normalizedScorerName : (isPlayer ? "무명 선수" : `${team.name} 에이스`);
    const existScorer = cupState.stats.scorers.find(s => s.name === sName && s.teamId === team.id);
    if (existScorer) {
        existScorer.goals += 1;
    } else {
        cupState.stats.scorers.push({ name: sName, teamName: team.name, goals: 1, teamId: team.id });
    }

    if (isPlayer && scorerName) {
        // 통산 누적 득점 기록(careerStats)에 동일 선수 통합 ID로 실시간 골 저장
        let scorerId = null;
        if (typeof CARDS_DATABASE !== 'undefined') {
            scorerId = Object.keys(CARDS_DATABASE).find(key =>
                CARDS_DATABASE[key].name === scorerName || CARDS_DATABASE[key].recordName === scorerName
            );
        }
        if (scorerId) {
            const canonicalId = (typeof getCanonicalPlayerId === 'function') ? getCanonicalPlayerId(scorerId) : scorerId;
            const canonicalName = (typeof getCanonicalPlayerName === 'function') ? getCanonicalPlayerName(canonicalId, scorerName) : scorerName;
            if (typeof careerStats !== 'undefined' && careerStats) {
                if (!careerStats.playerGoals) careerStats.playerGoals = {};
                if (!careerStats.playerGoals[canonicalId]) {
                    careerStats.playerGoals[canonicalId] = { name: canonicalName, goals: 0 };
                } else {
                    careerStats.playerGoals[canonicalId].name = canonicalName;
                }
                careerStats.playerGoals[canonicalId].goals += 1;
                try {
                    localStorage.setItem('fc_star_career_stats', JSON.stringify(careerStats));
                } catch (e) {}
                if (typeof renderCareerStats === 'function') renderCareerStats();
            }
        }
    }

    if (assisterName) {
        const aName = (isPlayer && typeof getCanonicalPlayerName === 'function')
            ? getCanonicalPlayerName(assisterName, assisterName)
            : assisterName;
        const existAssister = cupState.stats.assisters.find(a => a.name === aName && a.teamId === team.id);
        if (existAssister) {
            existAssister.assists += 1;
        } else {
            cupState.stats.assisters.push({ name: aName, teamName: team.name, assists: 1, teamId: team.id });
        }

        if (isPlayer) {
            let assisterId = null;
            if (typeof CARDS_DATABASE !== 'undefined') {
                assisterId = Object.keys(CARDS_DATABASE).find(key =>
                    CARDS_DATABASE[key].name === assisterName || CARDS_DATABASE[key].recordName === assisterName
                );
            }
            if (assisterId) {
                const canonicalId = (typeof getCanonicalPlayerId === 'function') ? getCanonicalPlayerId(assisterId) : assisterId;
                const canonicalName = (typeof getCanonicalPlayerName === 'function') ? getCanonicalPlayerName(canonicalId, assisterName) : assisterName;
                const isHard = (typeof isHardMode !== 'undefined' && isHardMode);
                const targetCareer = isHard
                    ? (typeof careerStatsHard !== 'undefined' ? careerStatsHard : null)
                    : (typeof careerStats !== 'undefined' ? careerStats : null);
                if (targetCareer) {
                    if (!targetCareer.playerAssists) targetCareer.playerAssists = {};
                    if (!targetCareer.playerAssists[canonicalId]) {
                        targetCareer.playerAssists[canonicalId] = { name: canonicalName, assists: 0 };
                    } else {
                        targetCareer.playerAssists[canonicalId].name = canonicalName;
                    }
                    targetCareer.playerAssists[canonicalId].assists += 1;
                    try {
                        localStorage.setItem(isHard ? 'fc_star_career_stats_hard' : 'fc_star_career_stats', JSON.stringify(targetCareer));
                    } catch (e) {}
                    if (typeof renderCareerStats === 'function') renderCareerStats();
                }
            }
        }
    } else if (!isPlayer) {
        // AI 팀에 어시스트 실명이 없고, 50% 확률에 격발될 때만 임의 에이스 적립
        if (Math.random() < 0.5) {
            const aName = `${team.name} 에이스`;
            const existAssister = cupState.stats.assisters.find(a => a.name === aName && a.teamId === team.id);
            if (existAssister) {
                existAssister.assists += 1;
            } else {
                cupState.stats.assisters.push({ name: aName, teamName: team.name, assists: 1, teamId: team.id });
            }
        }
    }
}

// 경기 종료 처리
function finalizeCupMatch(score1, score2, playerMatch, pkScore1 = undefined, pkScore2 = undefined) {
    const timeDisplay = document.getElementById('cupSbTimeDisplay');
    if (timeDisplay) timeDisplay.classList.remove('live-ticking');

    const playerTeamId = getActiveCupUserTeamId();
    const playerTeamName = getActiveCupUserTeamName();
    const tournamentName = getActiveCupTournamentName();

    playerMatch.score1 = score1;
    playerMatch.score2 = score2;
    playerMatch.pkScore1 = pkScore1;
    playerMatch.pkScore2 = pkScore2;
    
    if (pkScore1 !== undefined && pkScore2 !== undefined) {
        playerMatch.winner = pkScore1 > pkScore2 ? 'team1' : 'team2';
    } else {
        playerMatch.winner = score1 > score2 ? 'team1' : 'team2';
    }
    
    playerMatch.status = 'completed';

    const isPlayerWinner = (playerMatch.winner === 'team1' && playerMatch.team1.id === playerTeamId) ||
                          (playerMatch.winner === 'team2' && playerMatch.team2.id === playerTeamId);

    if (typeof ActivityLogger !== 'undefined' && ActivityLogger) {
        ActivityLogger.recordMatchPlayed('cup', isPlayerWinner ? 'win' : 'loss');
    }

    const btn = document.getElementById('btnStartCupMatch');
    const commBox = document.getElementById('cupCommentaryScroll');
    const addCommentary = (min, text, type = 'normal') => {
        const item = document.createElement('div');
        item.className = `comm-item comm-${type}`;
        item.innerHTML = `<strong>${min}</strong> ${text}`;
        if (commBox) {
            commBox.appendChild(item);
            commBox.scrollTop = commBox.scrollHeight;
        }
    };

    if (btn) btn.disabled = false;

    if (isPlayerWinner) {
        if (typeof playVictorySound === 'function') {
            try { playVictorySound(); } catch (e) {}
        }
        
        let scoreDisplayStr = `${score1} : ${score2}`;
        if (pkScore1 !== undefined) scoreDisplayStr += ` (PK ${pkScore1} : ${pkScore2})`;
        
        addCommentary("종료", `[승리] 최종 스코어 ${scoreDisplayStr}로 ${playerTeamName}가 다음 토너먼트 라운드로 진출합니다!`, "goal");
        showToast(`승리했습니다! ${playerTeamName}가 ${tournamentName} 다음 라운드에 진출합니다.`);

        if (btn) {
            btn.innerHTML = `<i class="fa-solid fa-forward" style="margin-right: 8px;"></i>다음 라운드 대진표 갱신`;
        }
    } else {
        if (typeof playDefeatSound === 'function') {
            try { playDefeatSound(); } catch (e) {}
        }
        
        let scoreDisplayStr = `${score1} : ${score2}`;
        if (pkScore1 !== undefined) scoreDisplayStr += ` (PK ${pkScore1} : ${pkScore2})`;

        addCommentary("종료", `[패배] 최종 스코어 ${scoreDisplayStr}로 ${playerTeamName}의 ${tournamentName} 여정이 여기서 멈춥니다.`, "system");
        
        let rewardPoints = 0;
        let rewardText = "";
        
        if (cupState.round === 8) {
            rewardPoints = 5;
            rewardText = "8강 진출 보상 5 FP를 획득했습니다!";
        } else if (cupState.round === 4) {
            rewardPoints = 5;
            rewardText = "4강 진출 보상 5 FP를 획득했습니다!";
        } else if (cupState.round === 2) {
            rewardPoints = 10;
            rewardText = "결승 준우승 보상 10 FP를 획득했습니다!";
        }

        if (rewardPoints > 0) {
            userPoints += rewardPoints;
            try {
                localStorage.setItem('fc_star_user_points', userPoints.toString());
            } catch(e) {}
            if (typeof renderUserPoints === 'function') renderUserPoints();
            showToast(`아쉽게 패배하여 탈락했습니다. 하지만 ${rewardText}`);
        } else {
            showToast(`패배하여 탈락했습니다. (16강 탈락은 보상이 없습니다)`);
        }
        
        // 플레이어 탈락 시 남은 대회 자동 시뮬레이션 완료 처리
        simulateRemainingCupRounds();
        
        if (btn) {
            btn.disabled = true;
            btn.innerHTML = `<i class="fa-solid fa-triangle-exclamation" style="margin-right: 8px;"></i>토너먼트 탈락 (대회 종료)`;
        }
    }

    cupState.stats.scorers.sort((a, b) => b.goals - a.goals);
    cupState.stats.assisters.sort((a, b) => b.assists - a.assists);

    saveCupState();
    renderCupBracket();
    renderCupStats();
}

// 다음 라운드 대진표 및 진출 팀 갱신
function advanceCupRound() {
    const curRound = cupState.round;
    const playerTeamId = getActiveCupUserTeamId();

    simulateCupAiMatches(curRound);

    if (curRound === 16) {
        const matches16 = cupState.bracket[16];
        const matches8 = cupState.bracket[8];
        
        for (let i = 0; i < 4; i++) {
            const m1 = matches16[i * 2];
            const m2 = matches16[i * 2 + 1];
            
            matches8[i].team1 = m1.winner === 'team1' ? m1.team1 : m1.team2;
            matches8[i].team2 = m2.winner === 'team1' ? m2.team1 : m2.team2;
            matches8[i].status = "scheduled";
        }
        cupState.round = 8;
    } else if (curRound === 8) {
        const matches8 = cupState.bracket[8];
        const matches4 = cupState.bracket[4];
        
        for (let i = 0; i < 2; i++) {
            const m1 = matches8[i * 2];
            const m2 = matches8[i * 2 + 1];
            
            matches4[i].team1 = m1.winner === 'team1' ? m1.team1 : m1.team2;
            matches4[i].team2 = m2.winner === 'team1' ? m2.team1 : m2.team2;
            matches4[i].status = "scheduled";
        }
        cupState.round = 4;
    } else if (curRound === 4) {
        const matches4 = cupState.bracket[4];
        const matches2 = cupState.bracket[2];
        
        const m1 = matches4[0];
        const m2 = matches4[1];
        
        matches2[0].team1 = m1.winner === 'team1' ? m1.team1 : m1.team2;
        matches2[0].team2 = m2.winner === 'team1' ? m2.team1 : m2.team2;
        matches2[0].status = "scheduled";
        cupState.round = 2;
    } else if (curRound === 2) {
        const finalMatch = cupState.bracket[2][0];
        const champion = finalMatch.winner === 'team1' ? finalMatch.team1 : finalMatch.team2;
        
        cupState.bracket.winner = champion;
        cupState.round = 1;
        cupState.isFinished = true;

        if (champion.id === playerTeamId) {
            userPoints += 10;
            try {
                localStorage.setItem('fc_star_user_points', userPoints.toString());
            } catch(e) {}
            if (typeof renderUserPoints === 'function') renderUserPoints();
            
            setTimeout(() => {
                showCupWinnerCelebrationModal();
            }, 500);
        }
    }

    saveCupState();
}

// 비플레이어 경기 무작위 결과 연산 시뮬레이션
function simulateCupAiMatches(round) {
    const matches = cupState.bracket[round];
    const playerTeamId = getActiveCupUserTeamId();

    matches.forEach(match => {
        const isPlayerMatch = (match.team1 && match.team1.id === playerTeamId) || (match.team2 && match.team2.id === playerTeamId);
        if (isPlayerMatch || match.status === 'completed') return;

        const rateDiff = (match.team1 ? match.team1.rating : 70) - (match.team2 ? match.team2.rating : 70);
        
        let score1 = Math.floor(Math.random() * 3);
        let score2 = Math.floor(Math.random() * 3);
        
        if (rateDiff > 5) score1 += 1;
        else if (rateDiff < -5) score2 += 1;
        
        if (score1 === score2) {
            if (Math.random() > 0.5) score1 += 1;
            else score2 += 1;
        }

        match.score1 = score1;
        match.score2 = score2;
        match.winner = score1 > score2 ? 'team1' : 'team2';
        match.status = 'completed';

        const winnerTeam = score1 > score2 ? match.team1 : match.team2;
        if (typeof determineOpponentScorerAndAssister === 'function') {
            const oppGoalData = determineOpponentScorerAndAssister(winnerTeam.id);
            addPlayerStatRecord(winnerTeam, oppGoalData.scorerName, oppGoalData.assisterName);
        } else {
            addPlayerStatRecord(winnerTeam, null, null);
        }
    });
}

// 9. 컵 시즌 전체 초기화
function resetCupSeason() {
    const tournamentName = getActiveCupTournamentName();
    if (!confirm(`${tournamentName} 대회를 리셋하고 16강 첫 경기부터 새로 시작하시겠습니까?\n(현재 진행 정보 및 스탯이 모두 초기화됩니다)`)) {
        return;
    }
    
    if (typeof playClickSound === 'function') {
        try { playClickSound(); } catch (e) {}
    }

    resetCupStateData();
    initCupTab();
    
    const commBox = document.getElementById('cupCommentaryScroll');
    if (commBox) {
        commBox.innerHTML = `<div class="comm-item comm-system">${tournamentName}이 리셋되었습니다. 아래 경기 시작 버튼을 클릭하면 16강 대회가 진행됩니다.</div>`;
    }
    
    alert(`${tournamentName}이 성공적으로 초기화되었습니다!`);
}

function resetCupSeasonWithRP() {
    const tournamentName = getActiveCupTournamentName();
    const playerTeamId = getActiveCupUserTeamId();

    // 🏆 우승한 대회는 초기화 차단
    if (cupState.round === 1 && cupState.bracket && cupState.bracket.winner && cupState.bracket.winner.id === playerTeamId) {
        alert(`🏆 우승한 ${tournamentName} 대회는 초기화할 수 없습니다!`);
        return;
    }
    
    if (typeof userRP === 'undefined' || userRP < 5) {
        alert(`RP가 부족합니다! (현재 RP: ${typeof userRP !== 'undefined' ? userRP : 0} RP / 필요 RP: 5 RP)\n단어 퀴즈를 풀면 1 RP씩 획득할 수 있습니다.`);
        return;
    }
    
    if (!confirm(`5 RP를 소모하여 ${tournamentName} 대회를 리셋하고 16강 첫 경기부터 새로 시작하시겠습니까?\n(현재 진행 정보 및 스탯이 모두 초기화됩니다)`)) {
        return;
    }
    
    if (typeof playClickSound === 'function') {
        try { playClickSound(); } catch (e) {}
    }
    
    // Deduct 5 RP
    userRP -= 5;
    try {
        localStorage.setItem('fc_star_user_rp', userRP.toString());
    } catch(e) {}
    if (typeof renderUserPoints === 'function') {
        renderUserPoints();
    }
    
    resetCupStateData();
    saveCupState();
    
    initCupTab();
    
    const commBox = document.getElementById('cupCommentaryScroll');
    if (commBox) {
        commBox.innerHTML = `<div class="comm-item comm-system">5 RP를 사용하여 ${tournamentName}이 리셋되었습니다. 아래 경기 시작 버튼을 클릭하면 16강 대회가 진행됩니다.</div>`;
    }
    
    alert(`${tournamentName}이 성공적으로 초기화되었습니다! (5 RP 차감)`);
}

// 하위 호환 별칭
function resetCupSeasonWithFP() {
    resetCupSeasonWithRP();
}

// 10. 가상 통계 제너레이터 헬퍼들
function generateMockScorers() {
    return [];
}

function generateMockAssisters() {
    return [];
}

// 11. 라운드 정보 텍스트 포맷 헬퍼
function getCupRoundText(round) {
    if (round === 16) return "16강전";
    if (round === 8) return "8강전";
    if (round === 4) return "준결승전";
    if (round === 2) return "결승전";
    if (round === 1) return "대회 완료";
    return "";
}

function getPlayerMatchWinnerScoreString(match) {
    let str = `${match.score1}:${match.score2}`;
    if (match.pkScore1 !== undefined) {
        str += ` (PK ${match.pkScore1}:${match.pkScore2})`;
    }
    return str;
}

// 배열 셔플 헬퍼
function shuffleCupArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// 12. 우승 축하 팝업 모달
function showCupWinnerCelebrationModal() {
    const tournamentName = getActiveCupTournamentName();
    const playerTeamName = getActiveCupUserTeamName();

    const modal = document.createElement('div');
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100vw';
    modal.style.height = '100vh';
    modal.style.background = 'rgba(8, 10, 16, 0.9)';
    modal.style.zIndex = '9999';
    modal.style.display = 'flex';
    modal.style.flexDirection = 'column';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.backdropFilter = 'blur(10px)';
    
    modal.innerHTML = `
        <div style="text-align: center; max-width: 500px; padding: 2rem; border-radius: 24px; background: radial-gradient(circle at top, rgba(255, 215, 0, 0.15) 0%, rgba(10, 14, 26, 0.95) 100%); border: 2px solid rgba(255, 215, 0, 0.4); box-shadow: 0 0 40px rgba(255, 215, 0, 0.3); animation: matchViewFadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1);">
            <div style="font-size: 5rem; color: #ffd700; filter: drop-shadow(0 0 15px rgba(255, 215, 0, 0.6)); margin-bottom: 1rem; animation: winnerPulse 2s infinite ease-in-out;">
                <i class="fa-solid fa-trophy"></i>
            </div>
            <h1 style="font-size: 2.2rem; font-weight: 900; color: #fff; margin-bottom: 0.5rem; letter-spacing: 1px;">${tournamentName} 우승!</h1>
            <p style="font-size: 1rem; color: #00d2fc; font-weight: 800; margin-bottom: 1.5rem;">${playerTeamName}가 정상에 올랐습니다!</p>
            <p style="font-size: 0.9rem; color: var(--text-muted); line-height: 1.6; margin-bottom: 2rem;">
                수많은 강팀들을 제치고 이뤄낸 값진 성과입니다.<br>
                선수단과 팬들의 열정적인 응원이 만들어낸 찬란한 우승컵입니다!
            </p>
            <div style="display: flex; flex-direction: column; gap: 10px; align-items: center; justify-content: center; background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.06); padding: 1rem; border-radius: 14px; width: 100%; margin-bottom: 2rem;">
                <span style="font-size: 0.8rem; color: #ffd700; font-weight: 800;"><i class="fa-solid fa-gift"></i> 우승 보상</span>
                <span style="font-size: 1.2rem; font-weight: 900; color: #fff;">+10 FP (드림 포인트)</span>
            </div>
            <button onclick="this.parentElement.parentElement.remove(); initCupTab();" class="btn-open-pack" style="background: linear-gradient(135deg, #ffd700, #ffa500); color: #080a10; font-weight: 800; font-size: 1rem; padding: 0.8rem 2rem; border-radius: 12px; box-shadow: 0 4px 15px rgba(255, 215, 0, 0.3); border: none; cursor: pointer;">
                확인
            </button>
        </div>
    `;
    
    document.body.appendChild(modal);
}
