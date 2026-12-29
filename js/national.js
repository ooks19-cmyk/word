// js/national.js - isolated national tournament state and simulation
let nationalModeState = null;
let nationalDevState = null;
let nationalDevMode = false;
let nationalActiveSubTab = 'match';
let nationalMatchSimulationRunning = false;
let nationalNationSelections = {};
try { nationalNationSelections=JSON.parse(localStorage.getItem('fc_star_national_nation_selections'))||{}; } catch(e) { nationalNationSelections={}; }
function persistNationalNationSelections(){try{localStorage.setItem('fc_star_national_nation_selections',JSON.stringify(nationalNationSelections));}catch(e){}}
function getSavedNationalNation(year){const key=String(year);if(!Object.prototype.hasOwnProperty.call(nationalNationSelections,key))return undefined;const nationId=nationalNationSelections[key];return nationId&&NATIONAL_TEAMS[nationId]?nationId:null;}
function getInheritedNationalNation(year){const direct=getSavedNationalNation(year);if(direct!==undefined)return direct;const priorYear=Object.keys(nationalNationSelections).map(Number).filter(value=>Number.isInteger(value)&&value<year&&getSavedNationalNation(value)).sort((a,b)=>b-a)[0];return priorYear===undefined?null:getSavedNationalNation(priorYear);}
function applySavedNationalNation(state){if(!state)return;const saved=getSavedNationalNation(state.year),nationId=state.selectedNationId||(saved!==undefined?saved:getInheritedNationalNation(state.year));if(!nationId)return;state.selectedNationId=nationId;if(saved===undefined){nationalNationSelections[String(state.year)]=nationId;persistNationalNationSelections();}applyNationalSquadPreset(state,nationId);}
function saveNationalNationSelection(year,nationId){if(!NATIONAL_TEAMS[nationId])return;nationalNationSelections[String(year)]=nationId;persistNationalNationSelections();if(typeof saveUserProgress==='function')saveUserProgress();}
function createNationalState(year, archive = {}) { return { year, selectedNationId:null, formation:'4-3-3', wingerStyles:{}, strikerStyles:{}, tournament:null, teams:[], rounds:[], currentRound:0, squad:createEmptyNationalSquad(), finished:false, championId:null, finalResult:null, resetUsed:false, seasonWindowOpen:false, seasonTransitionPending:false, nextSeasonAvailableDate:null, seasonTransition:null, stats:{w:0,d:0,l:0,gf:0,ga:0,playerGoals:{},playerAssists:{}}, archive: { recordsByNation: archive.recordsByNation || {}, careerByNation: archive.careerByNation || {} } }; }
function serializeNationalModeStateForCloud(state){if(!state)return null;return {...state,rounds:Object.fromEntries((state.rounds||[]).map((round,index)=>[String(index),round]))};}
function deserializeNationalModeStateFromCloud(state){if(!state)return null;if(Array.isArray(state.rounds))return state;const rounds=state.rounds&&typeof state.rounds==='object'?Object.keys(state.rounds).sort((a,b)=>Number(a)-Number(b)).map(key=>state.rounds[key]):[];return {...state,rounds};}
function getNationalModeState() { return nationalDevMode ? nationalDevState : nationalModeState; }
function nationalTournamentForYear(year) { const cycle=[['worldcup','월드컵',32],['asiancup','아시안컵',16],['olympics','올림픽',32],['asiangames','아시안게임',16]]; return cycle[((year-2026)%4+4)%4]; }
function getCurrentNationalYear(){const value=Number(typeof leagueYear!=='undefined'?leagueYear:2026);return Number.isFinite(value)?Math.trunc(value):2026;}
function getNationalCalendarDate(offset=0){const date=new Date();date.setHours(0,0,0,0);date.setDate(date.getDate()+offset);return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
function getNationalSeasonTransition(state=getNationalModeState()){
 if(!state||state.year!==getCurrentNationalYear())return null;
 const transition=state.seasonTransition;
 if(transition&&transition.leagueYear===state.year&&transition.status==='waiting')return transition;
 // 기존 종료 저장값도 종료일 레코드 형식으로 자동 이관한다.
 if(!transition&&state.finished&&state.tournament){
   const availableOn=state.nextSeasonAvailableDate||getNationalCalendarDate(1);
   state.seasonTransition={leagueYear:state.year,tournamentId:state.tournament.id,source:'completed',finishedOn:getNationalCalendarDate(),availableOn,status:'waiting'};
   state.seasonTransitionPending=true;state.nextSeasonAvailableDate=availableOn;
   return state.seasonTransition;
 }
 return null;
}
function createNationalSeasonTransition(state,source='completed'){
 const transition={leagueYear:state.year,tournamentId:state.tournament&&state.tournament.id||null,source,finishedOn:getNationalCalendarDate(),availableOn:getNationalCalendarDate(1),status:'waiting'};
 state.seasonTransition=transition;state.seasonWindowOpen=false;state.seasonTransitionPending=true;state.nextSeasonAvailableDate=transition.availableOn;
 return transition;
}
function normalizeNationalSeasonWindow(state){if(!state)return state;if(typeof state.seasonWindowOpen!=='boolean')state.seasonWindowOpen=!!(state.tournament&&!state.finished);if(typeof state.seasonTransitionPending!=='boolean')state.seasonTransitionPending=false;if(state.finished&&state.tournament){state.seasonWindowOpen=false;state.seasonTransitionPending=true;}const transition=getNationalSeasonTransition(state);if(transition){state.seasonWindowOpen=false;state.seasonTransitionPending=true;state.nextSeasonAvailableDate=transition.availableOn;}else if(state.seasonTransitionPending&&!state.nextSeasonAvailableDate)state.nextSeasonAvailableDate=getNationalCalendarDate(1);if(typeof normalizeNationalStyleSettings==='function')normalizeNationalStyleSettings(state);return state;}
function isNationalSeasonWindowOpen(state=getNationalModeState()){return !!(state&&(state.seasonWindowOpen||(state.tournament&&!state.finished)));}
function updateNationalNextSeasonAction(){const bar=document.getElementById('nationalNextSeasonActionBar'),button=document.getElementById('btnNationalNextSeason'),transition=getNationalSeasonTransition();if(!bar||!button)return;bar.style.display=transition?'flex':'none';if(!transition)return;const available= getNationalCalendarDate()>=transition.availableOn;button.innerHTML=available?'<i class="fa-solid fa-calendar-check"></i> 다음 시즌 진행':'<i class="fa-solid fa-clock"></i> 다음 시즌은 '+transition.availableOn+'부터 진행 가능합니다';button.title=available?'국대 대회 종료일 기록을 확인했습니다. 다음 시즌을 진행합니다.':'종료 다음 날짜부터 다음 시즌을 진행할 수 있습니다.';}
function openNationalTournamentWindow(){const state=syncNationalModeYear(false);if(!state||state.tournament||getNationalSeasonTransition(state))return;state.seasonWindowOpen=true;state.seasonTransitionPending=false;state.nextSeasonAvailableDate=null;saveNationalModeState(true);}
function skipNationalTournament(){const state=syncNationalModeYear(false);if(!state)return false;if(state.tournament)return showToast('대회를 시작한 뒤에는 건너뛸 수 없습니다.');if(getNationalSeasonTransition(state))return showToast('이미 다음 시즌 진행 대기 중입니다.');createNationalSeasonTransition(state,'skipped');saveNationalModeState(true);updateNationalNextSeasonAction();if(typeof switchMatchSubTab==='function')switchMatchSubTab('league');showToast(`국대 대회를 건너뛰었습니다. ${state.seasonTransition.availableOn}부터 다음 시즌을 진행할 수 있습니다.`);return true;}
function startNextSeasonAfterNationalTournament(){const state=getNationalModeState(),transition=getNationalSeasonTransition(state);if(!transition){showToast('국대 대회 종료 기록이 확인된 뒤 새 시즌을 시작할 수 있습니다.');updateNationalNextSeasonAction();return false;}if(getNationalCalendarDate()<transition.availableOn){showToast(`새 시즌은 ${transition.availableOn}부터 시작 가능합니다.`);updateNationalNextSeasonAction();return false;}transition.status='consumed';state.seasonWindowOpen=false;state.seasonTransitionPending=false;state.nextSeasonAvailableDate=null;saveNationalModeState(true);updateNationalNextSeasonAction();if(typeof startNextSeason==='function'){startNextSeason();return true;}return false;}
function syncNationalModeYear(persist=true){
 const year=getCurrentNationalYear(),state=getNationalModeState();
 if(state&&state.year===year)return normalizeNationalSeasonWindow(state);
 const archive=(state&&state.archive)||(nationalModeState&&nationalModeState.archive)||{};
 const fresh=createNationalState(year,archive);
 if(nationalDevMode){nationalDevState=fresh;nationalModeState=fresh;}else nationalModeState=fresh;
 applySavedNationalNation(fresh);
 try{localStorage.setItem('fc_star_national_mode_state',JSON.stringify(fresh));}catch(e){}
 if(persist&&typeof saveUserProgress==='function')saveUserProgress();
 return fresh;
}
function normalizeNationalPlayerStats(state){if(!state)return state;if(typeof mergeNameCountMap==='function'){if(state.stats){if(state.stats.playerGoals)state.stats.playerGoals=mergeNameCountMap(state.stats.playerGoals).merged;if(state.stats.playerAssists)state.stats.playerAssists=mergeNameCountMap(state.stats.playerAssists).merged;}if(state.archive&&state.archive.careerByNation){Object.values(state.archive.careerByNation).forEach(career=>{if(!career)return;if(career.playerGoals)career.playerGoals=mergeNameCountMap(career.playerGoals).merged;if(career.playerAssists)career.playerAssists=mergeNameCountMap(career.playerAssists).merged;});}}if(state.squad&&typeof deduplicateSquadByPlayer==='function'){deduplicateSquadByPlayer(state.squad,typeof playerDeck!=='undefined'?playerDeck:null,{useNull:true});}return state;}
function initNationalMode() { const year=typeof leagueYear==='number'?leagueYear:2026; try { nationalModeState=JSON.parse(localStorage.getItem('fc_star_national_mode_state')) || createNationalState(year); } catch(e) { nationalModeState=createNationalState(year); } nationalModeState.archive=nationalModeState.archive||{recordsByNation:{},careerByNation:{}}; if (nationalModeState.year !== year) nationalModeState=createNationalState(year,nationalModeState.archive); normalizeNationalSeasonWindow(nationalModeState); nationalModeState.formation=normalizeNationalFormation(nationalModeState.formation); if(nationalModeState.selectedNationId&&!nationalSquadPresets[nationalModeState.selectedNationId]&&nationalModeState.squad){nationalSquadPresets[nationalModeState.selectedNationId]={currentFormation:nationalModeState.formation,formations:{[nationalModeState.formation]:{...nationalModeState.squad}}};}applySavedNationalNation(nationalModeState); normalizeNationalPlayerStats(nationalModeState); }
function saveNationalModeState(forceImmediate=false) { const state=getNationalModeState(); if (!state) return; nationalModeState=state;if(nationalDevMode)nationalDevState=nationalModeState;try { localStorage.setItem('fc_star_national_mode_state',JSON.stringify(nationalModeState)); } catch(e) {} if (typeof saveUserProgress==='function') saveUserProgress(forceImmediate); }
function nationalRoleOvr() { const state=getNationalModeState(); if (!state) return 70; const isSlotValid = id => id && typeof playerDeck !== 'undefined' && playerDeck[id] && !playerDeck[id].isStored && CARDS_DATABASE[id]; return Math.round(NATIONAL_433_SLOTS.reduce((sum,slot)=> { const id=state.squad[slot]; return sum+(isSlotValid(id)?getAwakenedCard(id).rating:70); },0)/11); }
function nationalAiRating(id,type) { const roll=(min,max)=>(typeof rollDifficultyInt==='function'?rollDifficultyInt(min,max):min+Math.floor(Math.random()*(max-min+1))); if (type==='asiancup'||type==='asiangames') { const cfg=typeof getNationalOvrConfig==='function'?getNationalOvrConfig('asia'):{eliteMinOvr:95,eliteMaxOvr:96,normalMinOvr:88,normalMaxOvr:94}; return NATIONAL_ASIA_ELITE.includes(id) ? roll(cfg.eliteMinOvr,cfg.eliteMaxOvr) : roll(cfg.normalMinOvr,cfg.normalMaxOvr); } const cfg=typeof getNationalOvrConfig==='function'?getNationalOvrConfig('world'):{eliteMinOvr:97,eliteMaxOvr:100,normalMinOvr:90,normalMaxOvr:96}; return NATIONAL_WORLD_ELITE.includes(id) ? roll(cfg.eliteMinOvr,cfg.eliteMaxOvr) : roll(cfg.normalMinOvr,cfg.normalMaxOvr); }
function syncNationalPlayerTeamSnapshot(state=getNationalModeState()) {
 if(!state||!state.selectedNationId)return;
 const rating=nationalRoleOvr(),formation=normalizeNationalFormation(state.formation),seen=new Set();
 const sync=team=>{if(team&&team.id===state.selectedNationId&&!seen.has(team)){team.rating=rating;team.formation=formation;seen.add(team);}};
 (state.teams||[]).forEach(sync);
 (state.rounds||[]).forEach(round=>(round||[]).forEach(match=>{sync(match.home);sync(match.away);}));
}
function nationalTeam(id,type,isPlayer=false) { const c=getNationalTeamConfig(id),state=getNationalModeState(); return {id,name:c.name,flag:c.flag,color:c.color||'#475569',rating:isPlayer?nationalRoleOvr():nationalAiRating(id,type),formation:isPlayer?normalizeNationalFormation(state&&state.formation):(c.formation||NATIONAL_FORMATION_POOL[Math.floor(Math.random()*NATIONAL_FORMATION_POOL.length)]),stars:c.stars||[]}; }
function getNationalTeamFormation(team,state=getNationalModeState()){if(!team)return '4-4-2';if(state&&team.id===state.selectedNationId)return normalizeNationalFormation(state.formation);const config=getNationalTeamConfig(team.id);return config&&config.formation?config.formation:(team.formation||'4-4-2');}
function chooseNationalTeam(nationId) { const state=getNationalModeState(); if (!state || state.selectedNationId || !getNationalTeamConfig(nationId)) return; state.selectedNationId=nationId; applyNationalSquadPreset(state,nationId);saveNationalNationSelection(state.year,nationId);nationalActiveSubTab='match';saveNationalModeState();renderNationalMode(); }
function changeNationalTeamSelection(){const state=getNationalModeState();if(!state)return;if(state.tournament)return showToast('대회를 시작한 뒤에는 국대팀을 변경할 수 없습니다.');state.selectedNationId=null;state.squad=createEmptyNationalSquad();nationalNationSelections[String(state.year)]=null;persistNationalNationSelections();nationalActiveSubTab='match';saveNationalModeState(true);renderNationalMode();}
function generateSeededNationalTeams(playerNationId, tournamentId, size) {
    if (size === 16) {
        // 아시안컵 / 아시안게임 16강 시드 배치
        const rivalNationId = playerNationId === 'KR' ? 'JP' : 'KR';
        const otherPot1 = (typeof NATIONAL_ASIA_POTS !== 'undefined' && NATIONAL_ASIA_POTS.pot1Base ? [...NATIONAL_ASIA_POTS.pot1Base] : ['IR', 'SA']).sort(() => Math.random() - .5);
        const seed1 = playerNationId; // 1번 시드 (플레이어)
        const seed2 = rivalNationId;  // 2번 시드 (숙적 라이벌)
        const seed3 = otherPot1[0];   // 3번 시드
        const seed4 = otherPot1[1];   // 4번 시드

        const pot2 = (typeof NATIONAL_ASIA_POTS !== 'undefined' && NATIONAL_ASIA_POTS.pot2 ? [...NATIONAL_ASIA_POTS.pot2] : ['AU', 'QA', 'UZ', 'IQ']).sort(() => Math.random() - .5);
        const pot3 = (typeof NATIONAL_ASIA_POTS !== 'undefined' && NATIONAL_ASIA_POTS.pot3 ? [...NATIONAL_ASIA_POTS.pot3] : ['AE', 'OM', 'JO', 'BH']).sort(() => Math.random() - .5);
        const pot4 = (typeof NATIONAL_ASIA_POTS !== 'undefined' && NATIONAL_ASIA_POTS.pot4 ? [...NATIONAL_ASIA_POTS.pot4] : ['CN', 'KW', 'ID', 'TH']).sort(() => Math.random() - .5);

        // 8경기 매치업 (home, away)
        // 1번 시드(플레이어)와 2번 시드(라이벌)는 상·하반부 양 끝단에 배치되어 오직 결승전에서만 대결
        const matchPairs = [
            [seed1, pot4[0]],
            [pot2[0], pot3[0]],
            [seed4, pot4[1]],
            [pot2[1], pot3[1]],
            [seed3, pot4[2]],
            [pot2[2], pot3[2]],
            [pot2[3], pot3[3]],
            [seed2, pot4[3]]
        ];

        const teams = [];
        matchPairs.forEach(pair => {
            teams.push(nationalTeam(pair[0], tournamentId, pair[0] === playerNationId));
            teams.push(nationalTeam(pair[1], tournamentId, pair[1] === playerNationId));
        });
        return teams;
    } else {
        // 월드컵 / 올림픽 32강 시드 배치
        const rivalNationId = playerNationId === 'KR' ? 'JP' : 'KR';
        const elitePool = [...NATIONAL_WORLD_ELITE].sort(() => Math.random() - .5);
        const seed1 = playerNationId; // 1번 시드 (플레이어)
        const seed2 = elitePool[0];   // 2번 시드 (세계 최강 라이벌)
        const remainingPot1 = [elitePool[1], elitePool[2], elitePool[3], elitePool[4], elitePool[5], 'PT'].sort(() => Math.random() - .5);
        const seed3 = remainingPot1[0];
        const seed4 = remainingPot1[1];
        const seed5 = remainingPot1[2];
        const seed6 = remainingPot1[3];
        const seed7 = remainingPot1[4];
        const seed8 = remainingPot1[5];

        const pot2 = (typeof NATIONAL_WORLD_POTS !== 'undefined' && NATIONAL_WORLD_POTS.pot2 ? [...NATIONAL_WORLD_POTS.pot2] : ['NL', 'IT', 'BE', 'HR', 'UY', 'CO', 'MA', 'SN']).sort(() => Math.random() - .5);
        const pot3 = (typeof NATIONAL_WORLD_POTS !== 'undefined' && NATIONAL_WORLD_POTS.pot3 ? [...NATIONAL_WORLD_POTS.pot3] : ['MX', 'US', 'CA', 'NG', 'EG', 'GH', 'DK', 'CH']).sort(() => Math.random() - .5);
        const pot4Base = (typeof NATIONAL_WORLD_POTS !== 'undefined' && NATIONAL_WORLD_POTS.pot4Base ? [...NATIONAL_WORLD_POTS.pot4Base] : ['TR', 'RS', 'IR', 'SA', 'AU', 'QA', 'UZ']);
        const pot4 = [...pot4Base, rivalNationId].sort(() => Math.random() - .5);

        // 16경기 매치업 (home, away)
        // 1번 시드(플레이어)는 Match 0, 2번 시드(최강 보스)는 Match 15에 배치되어 결승에서만 조우
        const matchPairs = [
            [seed1, pot4[0]],
            [pot2[0], pot3[0]],
            [seed8, pot4[1]],
            [pot2[1], pot3[1]],
            [seed4, pot4[2]],
            [pot2[2], pot3[2]],
            [seed5, pot4[3]],
            [pot2[3], pot3[3]],
            [seed3, pot4[4]],
            [pot2[4], pot3[4]],
            [seed6, pot4[5]],
            [pot2[5], pot3[5]],
            [seed7, pot4[6]],
            [pot2[6], pot3[6]],
            [pot2[7], pot3[7]],
            [seed2, pot4[7]]
        ];

        const teams = [];
        matchPairs.forEach(pair => {
            teams.push(nationalTeam(pair[0], tournamentId, pair[0] === playerNationId));
            teams.push(nationalTeam(pair[1], tournamentId, pair[1] === playerNationId));
        });
        return teams;
    }
}
function startNationalTournament() { const state=getNationalModeState(); if (!state||!state.selectedNationId) return showToast('국가를 먼저 선택하세요.'); if(!isNationalSeasonWindowOpen(state))return showToast('시즌 종료후 시작 가능합니다'); const [id,name,size]=nationalTournamentForYear(state.year); state.tournament={id,name,size}; state.teams=generateSeededNationalTeams(state.selectedNationId,id,size); state.rounds=[state.teams.reduce((a,t,i)=>{if(i%2===0)a.push({home:t,away:state.teams[i+1],status:'scheduled'});return a;},[])]; state.currentRound=0; state.finished=false; state.championId=null; state.finalResult=null; state.seasonTransition=null;state.seasonTransitionPending=false;state.nextSeasonAvailableDate=null; saveNationalModeState(); renderNationalMode(); }
function nationalPickPlayer() { const state=getNationalModeState(); const isSlotValid = id => id && typeof playerDeck !== 'undefined' && playerDeck[id] && !playerDeck[id].isStored && CARDS_DATABASE[id]; const ids=NATIONAL_433_SLOTS.map(s=>state.squad[s]).filter(id=>isSlotValid(id)); return ids.length?CARDS_DATABASE[ids[Math.floor(Math.random()*ids.length)]].name:'대표팀 선수'; }
const NATIONAL_MATCH_MINUTES=[0,15,30,45,52,63,74,82,88,90];
const NATIONAL_MATCH_EVENT_MINUTES=[15,45,63,82,88];
function nationalCardName(squad,slot,fallback){const id=squad[slot];return id&&CARDS_DATABASE[id]?CARDS_DATABASE[id].name:fallback;}
function nationalOpponentGoalData(opponent){const stars=(opponent&&opponent.stars)||[];const scorerName=stars.length?stars[Math.floor(Math.random()*stars.length)]:`${opponent.name} 공격수`;const assists=stars.filter(name=>name!==scorerName);return {scorerName,assisterName:assists.length&&Math.random()<.7?assists[Math.floor(Math.random()*assists.length)]:null};}
function createNationalMatchEngine(match){
 const state=getNationalModeState(),formation=normalizeNationalFormation(state.formation),squad=state.squad,deck=typeof playerDeck!=='undefined'?playerDeck:{};
 const playerHome=match.home.id===state.selectedNationId,opponent=playerHome?match.away:match.home,userTeam=playerHome?match.home:match.away;
 const formTactic=getPlayerFormationTacticBonuses(formation,squad,deck),detailed=getPlayerDetailedTacticBonuses(formation,squad,deck);
 const finalOvrs=calculateFinalMatchOvrs('neutral',playerHome,opponent.rating,false,null,{playerOvr:nationalRoleOvr(),formation,squad,deck});
 const playerOvr=finalOvrs.playerOvr,opponentOvr=finalOvrs.opponentOvr,diff=playerOvr-opponentOvr;
 const opponentFormation=getNationalTeamFormation(opponent,state),compatibilityBonus=typeof getFormationCompatibilityBonus==='function'?getFormationCompatibilityBonus(formation,opponentFormation):0;
 const hardPenalty=(typeof isHardMode!=='undefined'&&isHardMode)?.05:0;
 const playerAttackProb=Math.min(.8,Math.max(.2,.4+(diff*.019)+formTactic.formationAttackBoost+detailed.suitabilityBonus+detailed.detailedTacticBonus+compatibilityBonus-hardPenalty));
 const midfielders=getFormationMidfielders(formation,squad,deck),stylesW=typeof getNationalWingerStyles==='function'?getNationalWingerStyles(state,formation):null,stylesS=typeof getNationalStrikerStyles==='function'?getNationalStrikerStyles(state,formation):null;
 const activePlayers={ST:nationalCardName(squad,'ST','대표팀 스트라이커'),LW:nationalCardName(squad,'LW','대표팀 왼쪽 윙어'),RW:nationalCardName(squad,'RW','대표팀 오른쪽 윙어'),CM:midfielders.length?midfielders[0].name:nationalCardName(squad,'CM','대표팀 미드필더'),GK:nationalCardName(squad,'GK','대표팀 골키퍼')};
 const commentaryData={playerOvr,opponentName:opponent.name,opponentOvr,isPlayerHome:playerHome,activeGk:activePlayers.GK,detailedTacticLabel:detailed.detailedTacticLabel,suitabilityLabel:detailed.suitabilityLabel,playerAttackProb,compatibilityBonus,userTeamName:userTeam.name,userShortName:userTeam.name,stadiumName:'중립 경기장'};
 return {state,match,formation,squad,deck,playerHome,opponent,userTeam,formTactic,detailed,playerOvr,opponentOvr,opponentFormation,compatibilityBonus,stylesW,stylesS,activePlayers,commentaryData,activeDiff:diff,activePlayerAttackProb:playerAttackProb,playerScore:0,opponentScore:0};
}
function recordNationalGoal(engine,goalData){if(!goalData||!goalData.scorerName)return;const stats=engine.state.stats;const scorerKey=(typeof getCanonicalPlayerName==='function')?getCanonicalPlayerName(goalData.scorerId||goalData.scorerName,goalData.scorerName):goalData.scorerName;stats.playerGoals[scorerKey]=(stats.playerGoals[scorerKey]||0)+1;if(goalData.assisterName){const assisterKey=(typeof getCanonicalPlayerName==='function')?getCanonicalPlayerName(goalData.assisterId||goalData.assisterName,goalData.assisterName):goalData.assisterName;stats.playerAssists[assisterKey]=(stats.playerAssists[assisterKey]||0)+1;}}
function emitNationalEngineEvent(emit,minute,text,type='normal'){if(emit)emit(minute,text,type);}
function simulateNationalRegulationEvent(engine,currentMin,emit){
 const specialEvent=rollSpecialMatchEvent(engine.activePlayers,engine.opponent.name);
 if(specialEvent){
   emitNationalEngineEvent(emit,currentMin,specialEvent.eventDesc,'system');
   if(specialEvent.type==='pk_player'){
     if(specialEvent.isGoal){engine.playerScore++;const goalData=determineScorerAndAssister(1,engine.squad,engine.formation,engine.deck);recordNationalGoal(engine,goalData);emitNationalEngineEvent(emit,currentMin,specialEvent.eventGoal,'goal');}
     else emitNationalEngineEvent(emit,currentMin,specialEvent.eventFail,'normal');
   }else if(specialEvent.type==='pk_opponent'){
     if(specialEvent.isGoal){engine.opponentScore++;const goal=nationalOpponentGoalData(engine.opponent);emitNationalEngineEvent(emit,currentMin,getMatchEventCommentary('OPP_GOAL',{...engine.commentaryData,opponentScorerName:goal.scorerName,opponentAssisterName:goal.assisterName},false),'normal');}
     else emitNationalEngineEvent(emit,currentMin,specialEvent.eventFail,'normal');
   }else{
     engine.activeDiff+=specialEvent.ovrChange||0;
     engine.activePlayerAttackProb=Math.min(.8,Math.max(.2,.4+(engine.activeDiff*.019)+engine.formTactic.formationAttackBoost+engine.detailed.suitabilityBonus+engine.detailed.detailedTacticBonus+engine.compatibilityBonus-((typeof isHardMode!=='undefined'&&isHardMode)?.05:0)));
     emitNationalEngineEvent(emit,currentMin,specialEvent.eventFail,'normal');
   }
   return;
 }
 if(Math.random()<engine.activePlayerAttackProb){
   let selectedOption=Math.random()<.1?3:[0,1,2][Math.floor(Math.random()*3)],chancePlayerStat=75;
   if(selectedOption===0){const id=engine.squad.LW;if(id&&CARDS_DATABASE[id])chancePlayerStat=getWingerChanceStat('LW',getAwakenedCard(id,engine.deck),engine.stylesW,engine.formation);}
   else if(selectedOption===1){const id=engine.squad.ST;if(id&&CARDS_DATABASE[id])chancePlayerStat=getStrikerChanceStat('ST',getAwakenedCard(id,engine.deck),engine.stylesS,engine.formation);}
   else if(selectedOption===2){const id=engine.squad.RW;if(id&&CARDS_DATABASE[id])chancePlayerStat=getWingerChanceStat('RW',getAwakenedCard(id,engine.deck),engine.stylesW,engine.formation);}
   else {const midfielders=getFormationMidfielders(engine.formation,engine.squad,engine.deck);chancePlayerStat=midfielders.length?Math.max(...midfielders.map(item=>item.sho+getPositionMatchGoalBonus(item.slot,item.card,engine.formation))):75;}
   const scoreProb=calculatePlayerScoreProb(engine.activeDiff,chancePlayerStat,engine.opponentOvr,engine.formTactic.formationScoreBoost,engine.detailed.suitabilityBonus,getStrikerStyleHiddenBonus(engine.formation,engine.stylesS));
   const tactic=getDetailedTacticCommentary(selectedOption,engine.formation,engine.detailed.detailedTacticBonus>0,engine.activePlayers,engine.squad,engine.deck,engine.stylesW,engine.stylesS,{userShortName:engine.userTeam.name});
   emitNationalEngineEvent(emit,currentMin,tactic.eventDesc,'attack');
   if(Math.random()<scoreProb){engine.playerScore++;const goalData=determineScorerAndAssister(selectedOption,engine.squad,engine.formation,engine.deck);recordNationalGoal(engine,goalData);emitNationalEngineEvent(emit,currentMin,tactic.eventGoal,'goal');}
   else emitNationalEngineEvent(emit,currentMin,tactic.eventFail,'normal');
 }else{
   let gkStat=70;const id=engine.squad.GK;if(id&&CARDS_DATABASE[id])gkStat=getGoalCalculationStat('GK',getAwakenedCard(id,engine.deck),'def',engine.formation,70);
   const goalProb=calculateOpponentScoreProb(engine.activeDiff,engine.opponentOvr,gkStat,engine.formation,engine.squad,engine.deck);
   emitNationalEngineEvent(emit,currentMin,getMatchEventCommentary('OPP_ATTACK',engine.commentaryData,false),'attack');
   if(Math.random()<goalProb){engine.opponentScore++;const goal=nationalOpponentGoalData(engine.opponent);emitNationalEngineEvent(emit,currentMin,getMatchEventCommentary('OPP_GOAL',{...engine.commentaryData,opponentScorerName:goal.scorerName,opponentAssisterName:goal.assisterName},false),'normal');}
   else emitNationalEngineEvent(emit,currentMin,getMatchEventCommentary('GK_SAVE',engine.commentaryData,false),'normal');
 }
}
function nationalEngineHomeScore(engine){return engine.playerHome?engine.playerScore:engine.opponentScore;}
function nationalEngineAwayScore(engine){return engine.playerHome?engine.opponentScore:engine.playerScore;}
function createNationalExtraTimeResult(engine){
 const selectedOption=Math.random()<.1?3:[0,1,2][Math.floor(Math.random()*3)],goalData=determineScorerAndAssister(selectedOption,engine.squad,engine.formation,engine.deck),oppGoal=nationalOpponentGoalData(engine.opponent);
 const result=simulateExtraTimeEngine({team1Name:engine.match.home.name,team2Name:engine.match.away.name,rating1:engine.playerHome?engine.playerOvr:engine.opponentOvr,rating2:engine.playerHome?engine.opponentOvr:engine.playerOvr,score1:nationalEngineHomeScore(engine),score2:nationalEngineAwayScore(engine),playerScorerName:goalData.scorerName,playerAssisterName:goalData.assisterName,isTeam1Jeonbuk:engine.playerHome,opponentScorerName:oppGoal.scorerName,opponentAssisterName:oppGoal.assisterName});
 result.events.forEach(event=>{const playerGoal=event.type==='goal'&&((event.side==='team1'&&engine.playerHome)||(event.side==='team2'&&!engine.playerHome));if(playerGoal)recordNationalGoal(engine,goalData);});
 return result;
}
function completeNationalMatch(engine,homeScore,awayScore,pkScore1,pkScore2){
 const match=engine.match;match.score1=homeScore;match.score2=awayScore;match.pkScore1=pkScore1;match.pkScore2=pkScore2;match.shootout=pkScore1!==undefined;match.status='completed';
 const homeWon=match.shootout?pkScore1>pkScore2:homeScore>awayScore;match.winner=homeWon?match.home:match.away;
 const playerWon=match.winner.id===engine.state.selectedNationId,userGoals=engine.playerHome?homeScore:awayScore,oppGoals=engine.playerHome?awayScore:homeScore;
 engine.state.stats[playerWon?'w':'l']++;engine.state.stats.gf+=userGoals;engine.state.stats.ga+=oppGoals;
 if(typeof ActivityLogger!=='undefined'&&ActivityLogger)ActivityLogger.recordMatchPlayed('national',playerWon?'win':'loss');
 return playerWon;
}
function simulateNationalMatch(match){
 const engine=createNationalMatchEngine(match);NATIONAL_MATCH_EVENT_MINUTES.forEach(minute=>simulateNationalRegulationEvent(engine,minute));
 let homeScore=nationalEngineHomeScore(engine),awayScore=nationalEngineAwayScore(engine),pk1,pk2;
 if(homeScore===awayScore){const extra=createNationalExtraTimeResult(engine);homeScore=extra.score1;awayScore=extra.score2;if(homeScore===awayScore){const pk=simulatePenaltyShootoutEngine({team1Name:match.home.name,team2Name:match.away.name,rating1:engine.playerHome?engine.playerOvr:engine.opponentOvr,rating2:engine.playerHome?engine.opponentOvr:engine.playerOvr,isTeam1Jeonbuk:engine.playerHome});pk1=pk.pkScore1;pk2=pk.pkScore2;}}
 return completeNationalMatch(engine,homeScore,awayScore,pk1,pk2);
}
function simulateNationalAiMatch(match){let score1=Math.floor(Math.random()*3),score2=Math.floor(Math.random()*3),diff=match.home.rating-match.away.rating;if(diff>5)score1++;else if(diff< -5)score2++;if(score1===score2){if(Math.random()>.5)score1++;else score2++;}match.score1=score1;match.score2=score2;match.status='completed';match.winner=score1>score2?match.home:match.away;match.shootout=false;}
function nationalEliminationResult(roundLength){return roundLength===1?'준우승':`${nationalRoundTitle(roundLength)} 진출`;}
function getNationalFinalResult(state=getNationalModeState()){if(!state)return '';if(state.finalResult)return state.finalResult;return state.championId===state.selectedNationId?'우승':state.championId?'준우승':'대회 종료';}
function simulateRemainingNationalTournament(){const state=getNationalModeState();while(true){const round=state.rounds[state.currentRound];round.filter(match=>match.status==='scheduled').forEach(simulateNationalAiMatch);if(round.length===1){state.championId=round[0].winner.id;return;}const next=[];for(let i=0;i<round.length;i+=2)next.push({home:round[i].winner,away:round[i+1].winner,status:'scheduled'});state.rounds.push(next);state.currentRound++;}}
function finalizeNationalPlayerMatch(won){const state=getNationalModeState(),round=state.rounds[state.currentRound];round.filter(match=>match.status==='scheduled').forEach(simulateNationalAiMatch);if(!won){state.finalResult=nationalEliminationResult(round.length);simulateRemainingNationalTournament();finishNationalTournament();}else if(round.every(match=>match.status==='completed'))advanceNationalRound();}
function playNationalNextMatch() { const state=getNationalModeState(); if(!state||state.finished) return; if(!isNationalSeasonWindowOpen(state))return showToast('국대 경기는 국내 시즌이 종료된 뒤에 진행할 수 있습니다.'); const round=state.rounds[state.currentRound], playerId=state.selectedNationId, match=round.find(m=>m.status==='scheduled'&&(m.home.id===playerId||m.away.id===playerId)); if(!match) return; const won=simulateNationalMatch(match); finalizeNationalPlayerMatch(won); saveNationalModeState(true);renderNationalMode(); }
function addNationalCommentary(minute,text,type='normal'){
 const box=document.getElementById('nationalCommentaryScroll');if(!box)return;
 const item=document.createElement('div');item.className=`comm-item comm-${type}`;
 const stamp=['SYSTEM','HT','FT','PK'].includes(String(minute))?'':`<strong class="national-commentary-minute">${minute}'</strong>`;
 item.innerHTML=`${stamp}${text}`;box.appendChild(item);box.scrollTop=box.scrollHeight;
}
function startNationalMatchSimulation(){
 const state=getNationalModeState();if(!state||nationalMatchSimulationRunning)return;if(state.finished)return startNextSeasonAfterNationalTournament();if(!isNationalSeasonWindowOpen(state))return showToast('국대 경기는 국내 시즌이 종료된 뒤에 진행할 수 있습니다.');
 const round=state.rounds[state.currentRound],playerId=state.selectedNationId;
 const match=round.find(item=>item.status==='scheduled'&&(item.home.id===playerId||item.away.id===playerId));if(!match)return showToast('진행 가능한 국대 경기가 없습니다.');
 nationalMatchSimulationRunning=true;
 const button=document.getElementById('btnStartNationalMatch'),time=document.getElementById('nationalSbTimeDisplay'),pulse=document.getElementById('nationalLivePulseIndicator'),box=document.getElementById('nationalCommentaryScroll');
 if(button){button.disabled=true;button.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> 경기 중계 중...';}if(box)box.innerHTML='';if(pulse)pulse.classList.add('active');
 const engine=createNationalMatchEngine(match),homeScoreEl=document.getElementById('nationalHomeScore'),awayScoreEl=document.getElementById('nationalAwayScore');
 const updateScore=(home,away)=>{if(homeScoreEl)homeScoreEl.textContent=home;if(awayScoreEl)awayScoreEl.textContent=away;};
 const emit=(minute,text,type)=>{addNationalCommentary(minute,text,type);updateScore(nationalEngineHomeScore(engine),nationalEngineAwayScore(engine));if(type==='goal'&&typeof playGoalSound==='function'){try{playGoalSound();}catch(e){}}};
 const finishLive=(homeScore,awayScore,pk1,pk2)=>{
   const won=completeNationalMatch(engine,homeScore,awayScore,pk1,pk2);finalizeNationalPlayerMatch(won);saveNationalModeState(true);
   nationalMatchSimulationRunning=false;if(time){time.textContent='종료';time.classList.remove('live-ticking');}if(pulse)pulse.classList.remove('active');
   const scoreText=pk1===undefined?`${homeScore} - ${awayScore}`:`${homeScore} - ${awayScore} (PK ${pk1} - ${pk2})`;
   addNationalCommentary('종료',`[${won?'승리':'패배'}] 최종 스코어 <strong>${scoreText}</strong>`,won?'goal':'system');
   if(won&&typeof playVictorySound==='function'){try{playVictorySound();}catch(e){}}else if(!won&&typeof playDefeatSound==='function'){try{playDefeatSound();}catch(e){}}
   if(button){button.disabled=false;button.innerHTML='<i class="fa-solid fa-forward"></i> 결과 확인 및 다음 라운드';button.onclick=renderNationalMode;}
 };
 const runPk=(homeScore,awayScore)=>{const pk=simulatePenaltyShootoutEngine({team1Name:match.home.name,team2Name:match.away.name,rating1:engine.playerHome?engine.playerOvr:engine.opponentOvr,rating2:engine.playerHome?engine.opponentOvr:engine.playerOvr,isTeam1Jeonbuk:engine.playerHome});let index=0;if(time)time.textContent='PK';const timer=setInterval(()=>{const event=pk.events[index++];if(event){addNationalCommentary(event.round===0?'PK':`PK ${event.round}`,event.text,event.success?'goal':'normal');if(event.round>0)updateScore(`${homeScore} (${event.score1})`,`${awayScore} (${event.score2})`);}if(index>=pk.events.length){clearInterval(timer);finishLive(homeScore,awayScore,pk.pkScore1,pk.pkScore2);}},1200);};
 const runExtra=()=>{const extra=createNationalExtraTimeResult(engine);let index=0;const timer=setInterval(()=>{const event=extra.events[index++];if(event){if(time)time.textContent=event.min;if(event.type==='goal')updateScore(event.score1,event.score2);addNationalCommentary(event.min,event.text,event.type);}if(index>=extra.events.length){clearInterval(timer);if(extra.score1===extra.score2){addNationalCommentary('SYSTEM','⚖️ 연장 120분에도 승부가 나지 않아 승부차기로 돌입합니다.','system');setTimeout(()=>runPk(extra.score1,extra.score2),1200);}else finishLive(extra.score1,extra.score2);}},1200);};
 addNationalCommentary('SYSTEM',getMatchEventCommentary('PRE_ANALYZE',engine.commentaryData,false),'system');
 if(engine.formTactic.formationTacticDetailsHtml)addNationalCommentary('SYSTEM',engine.formTactic.formationTacticDetailsHtml,'attack');
 if(engine.detailed.detailedTacticLabel||engine.detailed.suitabilityLabel)addNationalCommentary('SYSTEM',getMatchEventCommentary('TACTIC_ANALYZE',engine.commentaryData,false),'attack');
 if(typeof playMatchStartSound==='function'){try{playMatchStartSound();}catch(e){}}if(time)time.classList.add('live-ticking');
 let tick=0;const timer=setInterval(()=>{const minute=NATIONAL_MATCH_MINUTES[tick++];if(time)time.textContent=`${minute}'`;if(minute===0)addNationalCommentary(0,getMatchEventCommentary('KICKOFF',engine.commentaryData,false),'normal');if(NATIONAL_MATCH_EVENT_MINUTES.includes(minute))simulateNationalRegulationEvent(engine,minute,emit);if(minute===45){engine.commentaryData.playerScoreVal=engine.playerScore;engine.commentaryData.opponentScoreVal=engine.opponentScore;addNationalCommentary('HT',getMatchEventCommentary('HALFTIME',engine.commentaryData,false),'system');}if(tick>=NATIONAL_MATCH_MINUTES.length){clearInterval(timer);engine.commentaryData.playerScoreVal=engine.playerScore;engine.commentaryData.opponentScoreVal=engine.opponentScore;addNationalCommentary('FT',getMatchEventCommentary('FULLTIME',engine.commentaryData,false),'system');const home=nationalEngineHomeScore(engine),away=nationalEngineAwayScore(engine);if(home===away){addNationalCommentary('SYSTEM','⚖️ 정규시간 무승부로 연장전에 돌입합니다.','system');setTimeout(runExtra,1200);}else finishLive(home,away);}},1200);
}
function advanceNationalRound(){const state=getNationalModeState(),round=state.rounds[state.currentRound];if(round.length===1){state.championId=round[0].winner.id;state.finalResult=state.championId===state.selectedNationId?'우승':'준우승';finishNationalTournament();return;}const next=[];for(let i=0;i<round.length;i+=2)next.push({home:round[i].winner,away:round[i+1].winner,status:'scheduled'});state.rounds.push(next);state.currentRound++;}
function closeNationalWinnerCelebrationModal(){const state=getNationalModeState();if(!startNextSeasonAfterNationalTournament()){const modal=document.getElementById('nationalWinnerCelebrationModal'),button=modal&&modal.querySelector?modal.querySelector('button[onclick="closeNationalWinnerCelebrationModal()"]'):null,availableDate=state&&state.nextSeasonAvailableDate;if(button&&availableDate){button.textContent=`새 시즌은 ${availableDate}부터 시작`;button.title='실제 다음 날짜가 되면 새 시즌을 시작할 수 있습니다.';}return;}const modal=document.getElementById('nationalWinnerCelebrationModal');if(modal)modal.remove();}
function showNationalWinnerCelebrationModal(){const state=getNationalModeState(),config=state&&getNationalTeamConfig(state.selectedNationId),existing=document.getElementById('nationalWinnerCelebrationModal');if(existing)existing.remove();if(!state||!config||!document.body)return;const modal=document.createElement('div');modal.id='nationalWinnerCelebrationModal';modal.style.cssText='position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(8,10,16,.9);backdrop-filter:blur(10px);';modal.innerHTML=`<div role="dialog" aria-modal="true" aria-label="국가대표 우승 축하" style="width:min(100%,500px);padding:2rem;border:2px solid rgba(250,204,21,.48);border-radius:24px;background:radial-gradient(circle at top,rgba(37,99,235,.28),rgba(10,14,26,.97) 68%);box-shadow:0 0 48px rgba(250,204,21,.28);text-align:center;animation:matchViewFadeIn .6s cubic-bezier(.16,1,.3,1);"><div style="font-size:5rem;color:#facc15;filter:drop-shadow(0 0 16px rgba(250,204,21,.65));margin-bottom:1rem;animation:winnerPulse 2s infinite ease-in-out;"><i class="fa-solid fa-trophy"></i></div><h1 style="margin:0 0 .5rem;color:#fff;font-size:2.1rem;font-weight:900;letter-spacing:1px;">${state.tournament.name} 우승!</h1><p style="margin:0 0 1.35rem;color:#93c5fd;font-size:1rem;font-weight:800;">${config.name} 국가대표팀이 정상에 올랐습니다!</p><p style="margin:0 0 1.7rem;color:#cbd5e1;font-size:.92rem;line-height:1.65;">국가의 이름을 걸고 이뤄낸 값진 우승입니다.<br>위대한 여정의 주인공이 되었습니다!</p><div style="margin-bottom:1.7rem;padding:1rem;border:1px solid rgba(250,204,21,.28);border-radius:14px;background:rgba(255,255,255,.04);"><small style="display:block;margin-bottom:6px;color:#fde68a;font-weight:800;"><i class="fa-solid fa-gift"></i> 우승 보상</small><strong style="color:#fff;font-size:1.25rem;">+10 FP (드림 포인트)</strong></div><button onclick="closeNationalWinnerCelebrationModal()" class="btn-open-pack" style="border:0;border-radius:12px;padding:.8rem 2rem;background:linear-gradient(135deg,#facc15,#f59e0b);color:#080a10;font-size:1rem;font-weight:900;cursor:pointer;box-shadow:0 4px 15px rgba(250,204,21,.3);">확인하고 다음 시즌 시작</button></div>`;document.body.appendChild(modal);}
if(typeof window!=='undefined'){window.showNationalWinnerCelebrationModal=showNationalWinnerCelebrationModal;window.closeNationalWinnerCelebrationModal=closeNationalWinnerCelebrationModal;}
function dismissNationalWinnerCelebrationModal(){const modal=document.getElementById('nationalWinnerCelebrationModal');if(modal)modal.remove();renderNationalMode();}
function configureNationalWinnerConfirmation(){const modal=document.getElementById('nationalWinnerCelebrationModal'),button=modal&&modal.querySelector?modal.querySelector('button[onclick="closeNationalWinnerCelebrationModal()"]'):null;if(!button)return;button.removeAttribute('onclick');button.onclick=dismissNationalWinnerCelebrationModal;button.textContent='확인';button.title='우승 결과를 확인하고 국대 결과 화면으로 돌아갑니다.';}
const originalShowNationalWinnerCelebrationModal=showNationalWinnerCelebrationModal;
showNationalWinnerCelebrationModal=function(){originalShowNationalWinnerCelebrationModal();configureNationalWinnerConfirmation();updateNationalNextSeasonAction();};
if(typeof window!=='undefined'){window.showNationalWinnerCelebrationModal=showNationalWinnerCelebrationModal;window.dismissNationalWinnerCelebrationModal=dismissNationalWinnerCelebrationModal;}
function finishNationalTournament(){const state=getNationalModeState();state.finished=true;const transition=createNationalSeasonTransition(state,'completed');const champion=state.championId===state.selectedNationId;if(champion){userPoints+=10;if(typeof renderUserPoints==='function')renderUserPoints();}const result=getNationalFinalResult(state);const record={year:state.year,tournament:state.tournament.name,result,w:state.stats.w,d:state.stats.d,l:state.stats.l,gf:state.stats.gf,ga:state.stats.ga,resetUsed:state.resetUsed,finishedOn:transition.finishedOn,availableOn:transition.availableOn};state.archive=state.archive||{recordsByNation:{},careerByNation:{}};const nation=state.selectedNationId;state.archive.recordsByNation[nation]=(state.archive.recordsByNation[nation]||[]).filter(r=>r.year!==state.year);state.archive.recordsByNation[nation].push(record);const career=state.archive.careerByNation[nation]||{w:0,d:0,l:0,gf:0,ga:0,playerGoals:{},playerAssists:{}};['w','d','l','gf','ga'].forEach(k=>career[k]+=state.stats[k]);['playerGoals','playerAssists'].forEach(k=>Object.entries(state.stats[k]).forEach(([n,v])=>{const key=(typeof getCanonicalPlayerName==='function')?getCanonicalPlayerName(n,n):n;career[k][key]=(career[k][key]||0)+v;}));state.archive.careerByNation[nation]=career;normalizeNationalPlayerStats(state);saveNationalModeState(true);updateNationalNextSeasonAction();if(champion)showNationalWinnerCelebrationModal();else showToast(`국대 대회 종료 · ${result} · ${transition.availableOn}부터 리그 페이지에서 새 시즌을 진행하세요.`);}
function addNationalStatsToCareer(state){const nation=state.selectedNationId;state.archive=state.archive||{recordsByNation:{},careerByNation:{}};const career=state.archive.careerByNation[nation]||{w:0,d:0,l:0,gf:0,ga:0,playerGoals:{},playerAssists:{}};['w','d','l','gf','ga'].forEach(key=>career[key]+=state.stats[key]);['playerGoals','playerAssists'].forEach(key=>Object.entries(state.stats[key]).forEach(([player,value])=>{const name=(typeof getCanonicalPlayerName==='function')?getCanonicalPlayerName(player,player):player;career[key][name]=(career[key][name]||0)+value;}));state.archive.careerByNation[nation]=career;normalizeNationalPlayerStats(state);}
function resetNationalTournament(){const state=getNationalModeState();if(nationalMatchSimulationRunning)return showToast('경기 중에는 대회를 초기화할 수 없습니다.');if(!state)return;if(state.championId===state.selectedNationId)return showToast('🏆 우승한 대회는 초기화할 수 없습니다.');if(!confirm('5 RP를 사용해 같은 국가로 대회를 초기화할까요?'))return;if(typeof userRP==='undefined'||userRP<5)return showToast('RP가 부족합니다! (필요: 5 RP)');userRP-=5;try{localStorage.setItem('fc_star_user_rp',userRP.toString());}catch(e){}addNationalStatsToCareer(state);const nation=state.selectedNationId,formation=normalizeNationalFormation(state.formation);const fresh=createNationalState(state.year,state.archive);fresh.selectedNationId=nation;fresh.formation=formation;fresh.seasonWindowOpen=true;applyNationalSquadPreset(fresh,nation);fresh.resetUsed=false;if(nationalDevMode)nationalDevState=fresh;else nationalModeState=fresh;if(typeof renderUserPoints==='function')renderUserPoints();saveNationalModeState(true);renderNationalMode();}
function nationalRoundTitle(length) { return ({16:'32강',8:'16강',4:'8강',2:'준결승',1:'결승'})[length] || '대진'; }
function nationalFlag(team, size=20) { return team ? `<img src="${team.flag}" alt="${team.name}" class="match-emblem-img" loading="lazy" decoding="async" style="width:${size}px;height:${size}px;object-fit:contain;vertical-align:middle">` : ''; }
function renderNationalBracketMatch(match, playerId, active) {
 const team = (item, score, won) => `<div class="bracket-team ${item.id===playerId?'team-player':''} ${won?'team-won':''}"><span class="bracket-team-name">${nationalFlag(item,16)}<span>${item.name}</span></span><span class="bracket-team-score">${match.status==='completed'?score:'-'}</span></div>`;
 const homeWon=match.status==='completed' && match.winner.id===match.home.id;
 return `<div class="bracket-match ${active?'match-active':''}">${team(match.home,match.score1,homeWon)}${team(match.away,match.score2,!homeWon && match.status==='completed')}</div>`;
}
function switchNationalSubTab(tabId) {
 if (!['match','formation'].includes(tabId)) return;
 if(nationalMatchSimulationRunning){showToast('경기 중계가 끝난 뒤 탭을 이동할 수 있습니다.');return;}
 nationalActiveSubTab=tabId;
 renderNationalMode();
}
function renderNationalMode(){
 const root=document.getElementById('nationalModeRoot'),state=syncNationalModeYear(); updateNationalNextSeasonAction();if(!root||!state)return;
 const [,name,size]=nationalTournamentForYear(state.year), config=state.selectedNationId&&getNationalTeamConfig(state.selectedNationId);
 if(!config){ root.innerHTML=`<div class="national-page national-country-page"><div class="squad-header national-header"><div><div class="national-season-badge"><i class="fa-solid fa-earth-asia"></i> ${state.year} ${name}</div><h3 class="deck-title">국가대표 모드</h3></div><span class="deck-count">${size}강 · 단판 · 중립 경기</span></div><div class="national-country-select"><p>대표할 국가를 선택하세요. 선택한 국가는 해당 연도 동안 변경할 수 없습니다.</p>${Object.values(NATIONAL_TEAMS).map(c=>`<button onclick="chooseNationalTeam('${c.id}')"><img src="${c.flag}" loading="lazy" decoding="async"><span>${c.name}</span></button>`).join('')}</div></div>`; return; }
 const current=state.rounds[state.currentRound]?.find(match=>match.status==='scheduled'&&(match.home.id===state.selectedNationId||match.away.id===state.selectedNationId));
 const opponent=current && (current.home.id===state.selectedNationId?current.away:current.home);
 let matchPanel=`<div class="squad-header national-header"><div><div class="national-season-badge"><i class="fa-solid fa-earth-asia"></i> ${state.year} ${name}</div><h3 class="deck-title">${config.name} 국가대표팀</h3></div><span class="deck-count">${state.finished?'대회 종료':nationalRoundTitle(state.rounds[state.currentRound]?.length || size/2)}</span></div>`;
 if(current&&!state.finished){const opponentFormation=getNationalTeamFormation(opponent,state),playerFormation=normalizeNationalFormation(state.formation),compatibilityBonus=typeof getFormationCompatibilityBonus==='function'?getFormationCompatibilityBonus(playerFormation,opponentFormation):0,compatibilityPercent=Math.abs(compatibilityBonus*100).toFixed(1),compatibilityHtml=compatibilityBonus>0?`<div class="opponent-analysis-tactic-row tactic-advantage">${config.name}의 <strong>${playerFormation}</strong> 전술이 상대의 <strong>${opponentFormation}</strong> 전술에 상성상 우세합니다! (공격 찬스 확률 +${compatibilityPercent}% ⚡)</div>`:compatibilityBonus<0?`<div class="opponent-analysis-tactic-row tactic-disadvantage">상대의 <strong>${opponentFormation}</strong> 전술이 ${config.name}의 <strong>${playerFormation}</strong> 전술에 상성상 우세합니다. (공격 찬스 확률 -${compatibilityPercent}% ⚠️)</div>`:`<div class="opponent-analysis-tactic-row national-tactic-neutral"><strong>${playerFormation}</strong> vs <strong>${opponentFormation}</strong> · 포메이션 상성 보정 없음</div>`;matchPanel+=`<div class="scoreboard-container national-scoreboard"><div class="team-vs-display"><div class="sb-team sb-home"><div class="sb-emblem">${nationalFlag(current.home,48)}</div><h3>${current.home.name}</h3><span class="sb-ovr-tag">OVR ${current.home.rating}</span></div><div class="sb-score-board"><div class="sb-time" id="nationalSbTimeDisplay">${nationalRoundTitle(state.rounds[state.currentRound].length)} VS</div><div class="sb-scores"><span id="nationalHomeScore">0</span> - <span id="nationalAwayScore">0</span></div><div class="sb-match-venue">단판 토너먼트 · 중립 구장</div></div><div class="sb-team sb-away"><div class="sb-emblem">${nationalFlag(current.away,48)}</div><h3>${current.away.name}</h3><span class="sb-ovr-tag">OVR ${current.away.rating}</span></div></div></div><div class="opponent-analysis-card national-opponent"><div class="opponent-analysis-header"><span><i class="fa-solid fa-chart-simple"></i> 상대 국가 전력 및 포메이션 분석</span><span class="opponent-analysis-vs-badge">VS</span></div><div class="opponent-analysis-body"><div class="opponent-analysis-info-row"><span>상대 포메이션: <strong>${opponentFormation}</strong></span><span>상대 OVR: <strong>${opponent.rating}</strong></span></div><div class="opponent-analysis-info-row"><span>주요 선수: ${opponent.stars.join(', ')}</span></div>${compatibilityHtml}<div class="opponent-analysis-tactic-row national-tactic-detail">국대 ${playerFormation}의 카드 능력치·각성·포메이션 및 정포지션 보너스가 경기 계산에 반영됩니다.</div></div></div><div class="commentary-box-wrapper national-commentary-box"><div class="commentary-header"><span><i class="fa-solid fa-radio"></i> 국대 라이브 중계</span><span class="live-pulse" id="nationalLivePulseIndicator">LIVE</span></div><div class="commentary-scroll" id="nationalCommentaryScroll"><div class="comm-item comm-system">경기 시작 버튼을 누르면 실시간 중계가 시작됩니다.</div></div></div><div class="match-controls"><button class="btn-open-pack national-play-button" id="btnStartNationalMatch" onclick="startNationalMatchSimulation()"><i class="fa-solid fa-play"></i> ${current.home.name} vs ${current.away.name} 경기 시작</button></div>`;}
 else if(!state.tournament)matchPanel+=`<div class="national-empty-match"><i class="fa-solid fa-flag"></i><p>포메이션을 구성한 뒤 ${name}에 도전하세요. 빈 슬롯은 기본 능력치 70으로 계산됩니다.</p><button class="btn-reset-quiz national-reset-button" onclick="changeNationalTeamSelection()"><i class="fa-solid fa-right-left"></i> 국대팀 변경</button></div>`;
 else {const transition=getNationalSeasonTransition(state);matchPanel+=`<div class="national-finished"><i class="fa-solid fa-trophy"></i><strong>${state.championId===state.selectedNationId?'우승을 차지했습니다!':'이번 대회가 종료되었습니다.'}</strong><span class="national-result-label">최종 성적: ${getNationalFinalResult(state)}</span><span class="national-result-label">${transition?`${transition.availableOn}부터 리그 페이지에서 다음 시즌을 진행할 수 있습니다.`:'종료 기록을 확인 중입니다.'}</span><button class="btn-open-pack national-play-button national-next-season-button" onclick="switchMatchSubTab('league')"><i class="fa-solid fa-arrow-right"></i> 리그 페이지로</button></div>`;}
 const bracket=state.tournament ? `<div class="cup-bracket-container national-bracket">${state.rounds.map((round,index)=>`<div class="bracket-round"><div class="bracket-round-title">${nationalRoundTitle(round.length)}</div><div class="bracket-match-list">${round.map(match=>renderNationalBracketMatch(match,state.selectedNationId,index===state.currentRound && current && (match.home.id===state.selectedNationId||match.away.id===state.selectedNationId))).join('')}</div></div>`).join('')}<div class="bracket-round national-champion"><div class="bracket-round-title">우승팀</div><div class="bracket-winner-node">${state.championId?`${nationalFlag(state.teams.find(team=>team.id===state.championId),20)} ${state.teams.find(team=>team.id===state.championId).name}`:'대기 중'}</div></div></div>` : `<div class="national-empty-match"><i class="fa-solid fa-people-group"></i><p>포메이션 설정 탭에서 국대 전용 스쿼드를 완성한 뒤 대회를 시작하세요.</p></div>`;
 const tabs=`<div class="national-mode-tabs"><button class="${nationalActiveSubTab==='match'?'active':''}" onclick="switchNationalSubTab('match')"><i class="fa-solid fa-futbol"></i> 경기 진행</button><button class="${nationalActiveSubTab==='formation'?'active':''}" onclick="switchNationalSubTab('formation')"><i class="fa-solid fa-chess-board"></i> 포메이션 설정</button></div>`;
 const matchView=`<div class="national-page"><div class="match-simulator-panel national-match-panel">${matchPanel}</div><div class="league-table-panel cup-bracket-panel national-bracket-panel"><div class="squad-header"><h3 class="deck-title"><i class="fa-solid fa-sitemap"></i> ${size}강 토너먼트 대진표</h3></div>${bracket}${state.tournament&&state.championId!==state.selectedNationId?'<button class="btn-reset-quiz national-reset-button" onclick="resetNationalTournament()"><i class="fa-solid fa-rotate-left"></i> 초기화 (5 RP)</button>':''}</div></div>`;
 const formationView=`<div class="national-formation-page"><div class="national-formation-intro"><div class="national-season-badge"><i class="fa-solid fa-earth-asia"></i> ${state.year} ${name}</div><span>${config.name} 국대 전용 스쿼드 · 일반 스쿼드와 별도 저장</span></div><p class="national-formation-guide">같은 보유 카드를 일반 스쿼드와 함께 사용할 수 있습니다. 해당 국가 국적과 실제 포지션이 맞는 카드만 배치됩니다. 빈 자리는 기본 능력치 70의 무명 선수로 경기 계산되며, 스쿼드가 미완성이어도 대회를 시작할 수 있습니다.</p><div id="nationalSquadEditor"></div>${!state.tournament?`<div class="national-tournament-actions"><button class="btn-open-pack national-play-button national-tournament-start" onclick="startNationalTournament()"><i class="fa-solid fa-flag-checkered"></i> ${name} 시작</button><button class="btn-reset-quiz national-reset-button national-change-team-button" onclick="changeNationalTeamSelection()"><i class="fa-solid fa-right-left"></i> 국대팀 변경</button></div>`:''}</div>`;
 root.innerHTML=`<div class="national-shell">${tabs}${nationalActiveSubTab==='formation'?formationView:matchView}</div>`;
 if(nationalActiveSubTab==='formation') renderNationalSquadEditor();
 updateNationalNextSeasonAction();
}
function openNationalModeDev(){const year=typeof leagueYear==='number'?leagueYear:2026;nationalDevMode=true;if(!nationalModeState||nationalModeState.year!==year)nationalModeState=createNationalState(year,nationalModeState&&nationalModeState.archive);nationalDevState=nationalModeState;applySavedNationalNation(nationalDevState);nationalActiveSubTab='match';if(typeof switchTab==='function')switchTab('match');if(typeof switchMatchSubTab==='function')switchMatchSubTab('national',true);renderNationalMode();}
function resetNationalModeDev(){const formation=normalizeNationalFormation(nationalModeState&&nationalModeState.formation);nationalDevState=createNationalState(typeof leagueYear==='number'?leagueYear:2026,nationalModeState&&nationalModeState.archive);nationalDevState.formation=formation;nationalModeState=nationalDevState;applySavedNationalNation(nationalDevState);nationalActiveSubTab='match';saveNationalModeState(true);renderNationalMode();}
function showNationalComingSoon(){showToast('🌏 국대 모드는 현재 준비 중입니다.');}
initNationalMode();
updateNationalNextSeasonAction();
