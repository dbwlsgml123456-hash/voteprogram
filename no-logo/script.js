const VOTES_KEY = "noLogoSchoolElectionVotes";
const PARTICIPATION_KEY = "noLogoSchoolElectionParticipation";
const CANDIDATES_KEY = "noLogoSchoolElectionCandidates";
const TEACHER_UNLOCK_KEY = "noLogoSchoolElectionTeacherUnlocked";
const TEACHER_PASSWORD_KEY = "noLogoSchoolElectionTeacherPassword";
const ABSTAIN_KEY = "abstain";
const ELECTION_TYPES = {
  school: "school",
  class: "class"
};

const electionTypePanel = document.getElementById("electionTypePanel");
const schoolElectionButton = document.getElementById("schoolElectionButton");
const classElectionButton = document.getElementById("classElectionButton");
const setupPanel = document.getElementById("setupPanel");
const classPreliminaryPanel = document.getElementById("classPreliminaryPanel");
const candidateSetupPanel = document.getElementById("candidateSetupPanel");
const studentPanel = document.getElementById("studentPanel");
const teacherPanel = document.getElementById("teacherPanel");
const broadcastPanel = document.getElementById("broadcastPanel");
const setupForm = document.getElementById("setupForm");
const candidateSetupForm = document.getElementById("candidateSetupForm");
const candidateSubmitButton = document.getElementById("candidateSubmitButton");
const electionTitleInput = document.getElementById("electionTitleInput");
const electionTitleField = electionTitleInput.closest(".election-title-field");
const classElectionMetaFields = document.getElementById("classElectionMetaFields");
const classSchoolYearInput = document.getElementById("classSchoolYearInput");
const loadElectionSettingsButton = document.getElementById("loadElectionSettingsButton");
const saveElectionSettingsButton = document.getElementById("saveElectionSettingsButton");
const settingsFileActions = loadElectionSettingsButton.closest(".settings-file-actions");
const electionSettingsFile = document.getElementById("electionSettingsFile");
const candidateInputList = document.getElementById("candidateInputList");
const addCandidateInputButton = document.getElementById("addCandidateInputButton");
const candidateAddAction = addCandidateInputButton.closest(".candidate-add-action");
const candidateSetupMessage = document.getElementById("candidateSetupMessage");
const candidateClassSummary = document.getElementById("candidateClassSummary");
const candidateSetupTitle = document.getElementById("candidateSetupTitle");
const candidateSetupNotice = document.getElementById("candidateSetupNotice");
const gradeInput = document.getElementById("gradeInput");
const classInput = document.getElementById("classInput");
const eligibleInput = document.getElementById("eligibleInput");
const absentInput = document.getElementById("absentInput");
const teacherPasswordInput = document.getElementById("teacherPasswordInput");
const participantPreview = document.getElementById("participantPreview");
const setupMessage = document.getElementById("setupMessage");
const classSummary = document.getElementById("classSummary");
const voteTitle = document.getElementById("voteTitle");
const participantCount = document.getElementById("participantCount");
const voteProgressText = document.getElementById("voteProgressText");
const voteProgress = document.getElementById("voteProgress");
const teacherParticipantCount = document.getElementById("teacherParticipantCount");
const teacherResultTitle = document.getElementById("teacherResultTitle");
const remainingVotes = document.getElementById("remainingVotes");
const candidateList = document.getElementById("candidateList");
const voteForm = document.getElementById("voteForm");
const studentMessage = document.getElementById("studentMessage");
const teacherControls = document.getElementById("teacherControls");
const teacherButton = document.getElementById("teacherButton");
const broadcastButton = document.getElementById("broadcastButton");
const backToSetupButton = document.getElementById("backToSetupButton");
const candidateBackToSetupButton = document.getElementById("candidateBackToSetupButton");
const saveExcelButton = document.getElementById("saveExcelButton");
const setupOrganizeStatsButton = document.getElementById("setupOrganizeStatsButton");
const organizeStatsButton = document.getElementById("organizeStatsButton");
const statsExcelFiles = document.getElementById("statsExcelFiles");
const saveResultsButton = document.getElementById("saveResultsButton");
const resetVotesButton = document.getElementById("resetVotesButton");
const startFinalVoteButton = document.getElementById("startFinalVoteButton");
const teacherActions = document.querySelector(".teacher-actions");
const signatureDialog = document.getElementById("signatureDialog");
const signatureCanvas = document.getElementById("signatureCanvas");
const signatureMessage = document.getElementById("signatureMessage");
const clearSignatureButton = document.getElementById("clearSignatureButton");
const cancelSignatureButton = document.getElementById("cancelSignatureButton");
const completeSignatureButton = document.getElementById("completeSignatureButton");
const excelSignatureDialog = document.getElementById("excelSignatureDialog");
const excelTeacherNameInput = document.getElementById("excelTeacherNameInput");
const excelSignatureCanvas = document.getElementById("excelSignatureCanvas");
const excelSignatureMessage = document.getElementById("excelSignatureMessage");
const clearExcelSignatureButton = document.getElementById("clearExcelSignatureButton");
const cancelExcelSignatureButton = document.getElementById("cancelExcelSignatureButton");
const completeExcelSignatureButton = document.getElementById("completeExcelSignatureButton");
const vacantDialog = document.getElementById("vacantDialog");
const cancelVacantButton = document.getElementById("cancelVacantButton");
const confirmVacantButton = document.getElementById("confirmVacantButton");
const unopposedDialog = document.getElementById("unopposedDialog");
const unopposedCandidateText = document.getElementById("unopposedCandidateText");
const cancelUnopposedButton = document.getElementById("cancelUnopposedButton");
const confirmUnopposedButton = document.getElementById("confirmUnopposedButton");
const abstainDialog = document.getElementById("abstainDialog");
const cancelAbstainButton = document.getElementById("cancelAbstainButton");
const confirmAbstainButton = document.getElementById("confirmAbstainButton");
const classPreliminaryYesButton = document.getElementById("classPreliminaryYesButton");
const classPreliminaryNoButton = document.getElementById("classPreliminaryNoButton");
const classPreliminaryDialog = document.getElementById("classPreliminaryDialog");
const classPreliminaryDialogForm = document.getElementById("classPreliminaryDialogForm");
const classFinalistCountInput = document.getElementById("classFinalistCountInput");
const cancelClassPreliminaryButton = document.getElementById("cancelClassPreliminaryButton");
const resultChart = document.getElementById("resultChart");
const totalVotes = document.getElementById("totalVotes");
const broadcastClassSummary = document.getElementById("broadcastClassSummary");
const broadcastTitle = document.getElementById("broadcastTitle");
const broadcastStageText = document.getElementById("broadcastStageText");
const broadcastSpotlight = document.getElementById("broadcastSpotlight");
const broadcastList = document.getElementById("broadcastList");

const signatureContext = signatureCanvas.getContext("2d");
const excelSignatureContext = excelSignatureCanvas.getContext("2d");
const SUSPENSE_MUSIC_SRC = "the-final-vote.mp3";
const SUSPENSE_MUSIC_RESUME_TIME = 3;
let isSigning = false;
let hasSignature = false;
let isSigningExcel = false;
let hasExcelSignature = false;
let broadcastTimers = [];
let broadcastAudioContext = null;
let suspenseMusic = null;
let currentElectionType = ELECTION_TYPES.school;
let candidateInputCount = 10;

function getInitialVotes() {
  const votes = getActiveCandidates().reduce((candidateVotes, candidate) => {
    candidateVotes[candidate.key] = 0;
    return candidateVotes;
  }, {});

  votes[ABSTAIN_KEY] = 0;
  return votes;
}

function getClassPreliminaryFinalists(candidates, votes, finalistCount) {
  const positiveVoteResults = candidates
    .map((candidate) => ({
      ...candidate,
      votes: Number(votes[candidate.key]) || 0
    }))
    .filter((candidate) => candidate.votes > 0);
  const rankedResults = [...positiveVoteResults]
    .sort((a, b) => b.votes - a.votes || a.number - b.number);

  if (rankedResults.length <= finalistCount) {
    return positiveVoteResults;
  }

  const cutoffVotes = rankedResults[finalistCount - 1]?.votes || 0;

  return positiveVoteResults.filter((candidate) => candidate.votes >= cutoffVotes);
}

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function getVotes() {
  return {
    ...getInitialVotes(),
    ...readJson(VOTES_KEY, {})
  };
}

function getCandidates() {
  const candidates = readJson(CANDIDATES_KEY, []);
  return Array.isArray(candidates) ? candidates : [];
}

function getActiveCandidates() {
  return getCandidates()
    .map((candidate, index) => {
      const isCandidateObject = candidate && typeof candidate === "object";
      const number = Number(isCandidateObject ? candidate.number : index + 1) || index + 1;
      const name = String(isCandidateObject ? candidate.name : candidate || "").trim();

      return {
        key: `candidate-${number}`,
        number,
        name
      };
    })
    .filter((candidate) => candidate.name);
}

function getClassElectionRoundKey(participation = getParticipation()) {
  if (participation?.classElectionRound) {
    return participation.classElectionRound;
  }

  if (participation?.electionType === ELECTION_TYPES.class && participation?.preliminary?.enabled) {
    return "preliminary";
  }

  return "final";
}

function createClassRoundSnapshot(roundKey, candidates = getActiveCandidates(), votes = getVotes(), roundNumber = null) {
  return {
    roundKey,
    ...(roundKey === "runoff" && roundNumber ? { roundNumber } : {}),
    candidates: candidates.map((candidate) => ({
      number: candidate.number,
      name: candidate.name,
      votes: Number(votes[candidate.key]) || 0
    })),
    abstainVotes: Number(votes[ABSTAIN_KEY]) || 0
  };
}

function getClassRunoffRounds(results = {}) {
  if (Array.isArray(results.runoffs)) {
    return results.runoffs.filter((round) => round?.candidates?.length);
  }

  return results.runoff?.candidates?.length ? [results.runoff] : [];
}

function saveClassRoundSnapshot(participation, roundKey = getClassElectionRoundKey(participation)) {
  if (participation?.electionType !== ELECTION_TYPES.class) {
    return participation;
  }

  const classElectionResults = participation.classElectionResults || {};

  if (roundKey === "runoff") {
    const storedRunoffs = getClassRunoffRounds(classElectionResults);
    const roundNumber = Number(participation.runoffRound) || storedRunoffs.length + 1;
    const runoffSnapshot = createClassRoundSnapshot(roundKey, getActiveCandidates(), getVotes(), roundNumber);
    const runoffs = [
      ...storedRunoffs.filter((round) => Number(round.roundNumber) !== roundNumber),
      runoffSnapshot
    ];

    return {
      ...participation,
      classElectionResults: {
        ...classElectionResults,
        runoff: runoffSnapshot,
        runoffs
      }
    };
  }

  return {
    ...participation,
    classElectionResults: {
      ...classElectionResults,
      [roundKey]: createClassRoundSnapshot(roundKey)
    }
  };
}

function getClassElectionResultsForExport(participation = getParticipation()) {
  const results = {
    ...(participation?.classElectionResults || {})
  };
  let runoffs = getClassRunoffRounds(results);

  if (participation?.electionType === ELECTION_TYPES.class) {
    const currentRoundKey = getClassElectionRoundKey(participation);

    if (currentRoundKey === "runoff") {
      const roundNumber = Number(participation.runoffRound) || runoffs.length + 1;
      const currentRunoff = createClassRoundSnapshot(
        currentRoundKey,
        getActiveCandidates(),
        getVotes(),
        roundNumber
      );

      runoffs = [
        ...runoffs.filter((round) => Number(round.roundNumber) !== roundNumber),
        currentRunoff
      ];
    } else {
      results[currentRoundKey] = createClassRoundSnapshot(currentRoundKey);
    }
  }

  results.runoffs = runoffs;
  results.runoff = runoffs[runoffs.length - 1] || null;
  results.unopposedWinnerName = participation?.unopposedElection
    ? participation.unopposedWinner?.name || ""
    : "";

  return results;
}

function getClassElectionCandidateRows(results) {
  const candidateMap = new Map();
  const runoffs = getClassRunoffRounds(results);

  ["preliminary", "final"].forEach((roundKey) => {
    (results[roundKey]?.candidates || []).forEach((candidate) => {
      const record = candidateMap.get(candidate.name) || {
        number: candidate.number,
        name: candidate.name,
        preliminary: "",
        final: "",
        runoffs: Array(runoffs.length).fill("")
      };

      record.number = record.number || candidate.number;
      record[roundKey] = Number(candidate.votes) || 0;
      candidateMap.set(candidate.name, record);
    });
  });

  runoffs.forEach((round, roundIndex) => {
    (round.candidates || []).forEach((candidate) => {
      const record = candidateMap.get(candidate.name) || {
        number: candidate.number,
        name: candidate.name,
        preliminary: "",
        final: "",
        runoffs: Array(runoffs.length).fill("")
      };

      record.number = record.number || candidate.number;
      record.runoffs[roundIndex] = Number(candidate.votes) || 0;
      candidateMap.set(candidate.name, record);
    });
  });

  return [...candidateMap.values()].sort((a, b) => a.number - b.number || a.name.localeCompare(b.name, "ko"));
}

function getClassElectionWinnerName(results) {
  if (results.unopposedWinnerName) {
    return results.unopposedWinnerName;
  }

  const runoffs = getClassRunoffRounds(results);
  const finalRound = runoffs[runoffs.length - 1] || results.final;
  const candidates = finalRound?.candidates || [];
  const maxVotes = Math.max(...candidates.map((candidate) => Number(candidate.votes) || 0), 0);
  const winners = maxVotes > 0
    ? candidates.filter((candidate) => Number(candidate.votes) === maxVotes)
    : [];

  return winners.length === 1 ? winners[0].name : "";
}

function getClassElectionResultTitle(participation = getParticipation()) {
  const metadata = participation?.classElection || {};
  const schoolYear = metadata.schoolYear || new Date().getFullYear();
  const semester = metadata.semester || "1학기";
  const gender = metadata.gender || "남자";
  const grade = participation?.grade || "";
  const className = formatClassName(participation?.classNumber || "");

  return `${schoolYear}학년도 ${semester} ${grade}학년 ${className} ${gender} 학급임원선거 투표결과`;
}

function getClassElectionResultFileBase(participation = getParticipation()) {
  const className = formatClassName(participation?.classNumber || "").replace(/\s/g, "");

  return `${getClassElectionResultTitle(participation)}_${participation?.grade || "미입력"}학년${className}`;
}

function saveCandidates(candidates) {
  localStorage.setItem(CANDIDATES_KEY, JSON.stringify(candidates));
}

function saveVotes(votes) {
  localStorage.setItem(VOTES_KEY, JSON.stringify(votes));
}

function getParticipation() {
  return readJson(PARTICIPATION_KEY, null);
}

function saveParticipation(participation) {
  localStorage.setItem(PARTICIPATION_KEY, JSON.stringify(participation));
}

function clearElectionProgress() {
  saveVotes({});
  localStorage.removeItem(PARTICIPATION_KEY);
  localStorage.removeItem(CANDIDATES_KEY);
  localStorage.removeItem(TEACHER_PASSWORD_KEY);
  sessionStorage.removeItem(TEACHER_UNLOCK_KEY);
}

function isPageReload() {
  const [navigation] = performance.getEntriesByType?.("navigation") || [];

  if (navigation) {
    return navigation.type === "reload";
  }

  return performance.navigation?.type === 1;
}

function clearProgressOnReload() {
  if (isPageReload()) {
    clearElectionProgress();
  }
}

function getVoteTotal() {
  return Object.values(getVotes()).reduce((sum, count) => sum + count, 0);
}

function isVotingComplete() {
  const participation = getParticipation();

  return Boolean(participation)
    && (participation.unopposedElection
      || participation.vacantElection
      || getVoteTotal() >= participation.participants);
}

function getVotingIncompleteMessage() {
  const participation = getParticipation();
  const voteTotal = getVoteTotal();
  const participantTotal = participation?.participants || 0;
  const remaining = Math.max(participantTotal - voteTotal, 0);

  return `투표가 아직 완료되지 않았습니다. ${remaining}명이 더 투표해야 결과를 볼 수 있습니다.`;
}

function ensureVotingComplete() {
  if (isVotingComplete()) {
    return true;
  }

  alert(getVotingIncompleteMessage());
  return false;
}

function ensureTeacherUnlocked() {
  if (sessionStorage.getItem(TEACHER_UNLOCK_KEY) === "true") {
    return true;
  }

  const password = prompt("교사용 비밀번호를 입력하세요.");

  if (!password || password !== localStorage.getItem(TEACHER_PASSWORD_KEY)) {
    alert("비밀번호가 올바르지 않습니다.");
    return false;
  }

  sessionStorage.setItem(TEACHER_UNLOCK_KEY, "true");
  return true;
}

function getParticipantTotal() {
  const eligible = Number(eligibleInput.value) || 0;
  const absent = Number(absentInput.value) || 0;
  return Math.max(eligible - absent, 0);
}

function updateParticipantPreview() {
  participantPreview.textContent = `${getParticipantTotal()}명`;
}

function formatClassName(classNumber) {
  const className = String(classNumber || "").trim();
  return className.endsWith("반") ? className : `${className}반`;
}

function renderParticipation() {
  const participation = getParticipation();

  if (!participation) {
    return;
  }

  const className = formatClassName(participation.classNumber);
  classSummary.textContent = `${participation.grade}학년 ${className} 선거`;
  candidateClassSummary.textContent = `${participation.grade}학년 ${className} 선거`;
  voteTitle.textContent = participation.electionTitle || "후보자를 선택하세요";
  teacherResultTitle.textContent = participation.electionTitle
    ? `${participation.electionTitle} 결과`
    : "현재 투표 결과";
  participantCount.textContent = `${participation.participants}명`;
  teacherParticipantCount.textContent = `${participation.participants}명`;
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

function renderCandidateInputs(values = [], inputCount = candidateInputCount, minimumCount = 10, numbers = []) {
  candidateInputCount = Math.max(minimumCount, inputCount, values.length);
  candidateInputList.innerHTML = Array.from({ length: candidateInputCount }, (_, index) => `
    <label>
      <span>기호 ${numbers[index] || index + 1}번</span>
      <input type="text" name="candidateName" maxlength="30" autocomplete="off" placeholder="후보자 이름" value="${escapeHtml(values[index] || "")}">
    </label>
  `).join("");
}

function getDefaultClassSemester(date = new Date()) {
  const month = date.getMonth() + 1;

  return month >= 3 && month <= 7 ? "1학기" : "2학기";
}

function getSelectedClassSemester() {
  return candidateSetupForm.querySelector("input[name='classSemester']:checked")?.value
    || getDefaultClassSemester();
}

function getSelectedClassGender() {
  return candidateSetupForm.querySelector("input[name='classGender']:checked")?.value || "남자";
}

function isClassPreliminaryResult(participation = getParticipation()) {
  return Boolean(
    participation?.electionType === ELECTION_TYPES.class
    && !participation?.unopposedElection
    && !participation?.vacantElection
    && participation?.preliminary?.enabled
    && participation?.classElectionRound !== "final"
    && participation?.classElectionRound !== "runoff"
  );
}

function isClassFinalResult(participation = getParticipation()) {
  return Boolean(
    participation?.electionType === ELECTION_TYPES.class
    && !isClassPreliminaryResult(participation)
  );
}

function getTopCandidateRows(candidates = getActiveCandidates(), votes = getVotes()) {
  const rows = candidates.map((candidate) => ({
    ...candidate,
    votes: Number(votes[candidate.key]) || 0
  }));
  const maxVotes = Math.max(...rows.map((candidate) => candidate.votes), 0);

  if (maxVotes <= 0) {
    return [];
  }

  return rows.filter((candidate) => candidate.votes === maxVotes);
}

function shouldRunClassRevote(participation = getParticipation()) {
  return isClassFinalResult(participation) && getTopCandidateRows().length > 1;
}

function updateTeacherResultActions() {
  const participation = getParticipation();
  const isClassElection = participation?.electionType === ELECTION_TYPES.class;
  const isElectionWithoutVoting = Boolean(
    participation?.unopposedElection || participation?.vacantElection
  );
  const shouldStartFinalVote = isClassPreliminaryResult();
  const shouldStartRevote = shouldRunClassRevote();
  const shouldShowSpecialVoteButton = shouldStartFinalVote || shouldStartRevote;

  organizeStatsButton.hidden = isClassElection || shouldShowSpecialVoteButton;
  teacherActions.hidden = shouldShowSpecialVoteButton;
  teacherControls.hidden = shouldShowSpecialVoteButton || isElectionWithoutVoting;
  teacherButton.hidden = isElectionWithoutVoting;
  broadcastButton.hidden = true;
  startFinalVoteButton.hidden = !shouldShowSpecialVoteButton;
  startFinalVoteButton.textContent = shouldStartRevote ? "재투표하러 가기" : "본 투표 하러가기";
}

function setCandidateSetupMode(electionType) {
  const isClassElection = electionType === ELECTION_TYPES.class;

  settingsFileActions.hidden = isClassElection;
  electionTitleField.hidden = isClassElection;
  classElectionMetaFields.hidden = !isClassElection;
  electionTitleInput.required = !isClassElection;
  classSchoolYearInput.required = isClassElection;

  if (isClassElection && !classSchoolYearInput.value) {
    classSchoolYearInput.value = new Date().getFullYear();
  }
}

function setCandidateSetupLocked(isLocked) {
  electionTitleInput.disabled = isLocked;
  classSchoolYearInput.disabled = isLocked;
  candidateSetupForm.querySelectorAll("input[name='classSemester'], input[name='classGender']").forEach((input) => {
    input.disabled = isLocked;
  });
  loadElectionSettingsButton.disabled = isLocked;
  saveElectionSettingsButton.disabled = isLocked;
  addCandidateInputButton.disabled = isLocked;
  candidateSetupForm.querySelectorAll("input[name='candidateName']").forEach((input) => {
    input.disabled = isLocked;
  });
}

function addCandidateInput() {
  renderCandidateInputs(getCandidateNamesFromForm(), candidateInputCount + 1);
  const inputs = candidateSetupForm.querySelectorAll("input[name='candidateName']");
  inputs[inputs.length - 1]?.focus();
}

function getCandidateNamesFromForm() {
  return [...candidateSetupForm.querySelectorAll("input[name='candidateName']")]
    .map((input) => input.value.trim());
}

function showCandidateSetupMessage(message, isError = true) {
  candidateSetupMessage.textContent = message;
  candidateSetupMessage.className = `message ${isError ? "error-message" : "success-message"}`;
}

function saveElectionSettings() {
  const electionTitle = electionTitleInput.value.trim();
  const candidates = getCandidateNamesFromForm();

  if (!electionTitle) {
    showCandidateSetupMessage("선거 설정을 저장하려면 투표 제목을 입력해 주세요.");
    electionTitleInput.focus();
    return;
  }

  if (!candidates.some(Boolean)) {
    showCandidateSetupMessage("선거 설정을 저장하려면 후보자를 1명 이상 입력해 주세요.");
    return;
  }

  const settings = {
    version: 1,
    electionTitle,
    candidates
  };
  const blob = new Blob([JSON.stringify(settings, null, 2)], {
    type: "application/json;charset=utf-8"
  });
  const safeTitle = electionTitle.replace(/[\\/:*?"<>|]/g, "_");
  const settingsUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = settingsUrl;
  link.download = `${safeTitle}_선거설정.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(settingsUrl), 1000);
  showCandidateSetupMessage("선거 설정 파일을 저장했습니다.", false);
}

async function loadElectionSettings(event) {
  const [file] = event.target.files;

  if (!file) {
    return;
  }

  try {
    const settings = JSON.parse((await file.text()).replace(/^\uFEFF/, ""));
    const titleIsValid = typeof settings.electionTitle === "string"
      && settings.electionTitle.trim().length > 0
      && settings.electionTitle.trim().length <= 60;
    const candidatesAreValid = Array.isArray(settings.candidates)
      && settings.candidates.length >= 1
      && settings.candidates.some((candidate) => (
        typeof candidate === "string"
        && candidate.trim().length > 0
      ))
      && settings.candidates.every((candidate) => (
        typeof candidate === "string"
        && candidate.trim().length <= 30
      ));

    if (!titleIsValid || !candidatesAreValid) {
      throw new Error("Invalid election settings");
    }

    electionTitleInput.value = settings.electionTitle.trim();
    renderCandidateInputs(settings.candidates.map((candidate) => candidate.trim()), settings.candidates.length);
    setCandidateSetupLocked(true);
    showCandidateSetupMessage("선거 설정 파일을 불러왔습니다.", false);
  } catch {
    showCandidateSetupMessage("올바른 선거 설정 파일이 아닙니다.");
  } finally {
    electionSettingsFile.value = "";
  }
}

function renderCandidates() {
  const candidates = getActiveCandidates();

  candidateList.innerHTML = candidates.map((candidate) => `
    <label class="candidate-option">
      <input type="radio" name="candidate" value="${candidate.key}">
      <span class="candidate-name">기호 ${candidate.number}번 ${escapeHtml(candidate.name)}</span>
    </label>
  `).join("");
}

function updateCandidateStamp() {
  candidateList.querySelectorAll(".candidate-option").forEach((option) => {
    const input = option.querySelector("input");
    option.classList.toggle("selected", input.checked);
  });
}

function handleCandidateChange(event) {
  if (event.target.matches("input[name='candidate']")) {
    playStampSound();
  }

  updateCandidateStamp();
}

function rememberCandidateCheckedState(event) {
  const input = event.target.closest("input[name='candidate']");

  if (input) {
    input.dataset.wasChecked = String(input.checked);
  }
}

function toggleSelectedCandidate(event) {
  const input = event.target.closest("input[name='candidate']");

  if (!input || input.dataset.wasChecked !== "true") {
    return;
  }

  input.checked = false;
  input.dataset.wasChecked = "false";
  updateCandidateStamp();
}

function handleCandidateKeydown(event) {
  const input = event.target.closest("input[name='candidate']");

  if (!input || event.key !== " " || !input.checked) {
    return;
  }

  event.preventDefault();
  input.checked = false;
  updateCandidateStamp();
}

function updateStudentState() {
  const submitButton = voteForm.querySelector("button[type='submit']");
  const participation = getParticipation();

  if (!participation) {
    return;
  }

  const voteTotal = getVoteTotal();
  const remaining = Math.max(participation.participants - voteTotal, 0);

  voteProgress.max = participation.participants;
  voteProgress.value = voteTotal;

  if (remaining === 0) {
    submitButton.disabled = true;
    candidateList.querySelectorAll("input").forEach((input) => {
      input.disabled = true;
    });
    voteProgressText.textContent = `투표 완료: ${voteTotal}/${participation.participants}명`;
    studentMessage.textContent = "확정된 참여 인원의 투표가 모두 완료되었습니다.";
    return;
  }

  submitButton.disabled = false;
  candidateList.querySelectorAll("input").forEach((input) => {
    input.disabled = false;
  });
  voteProgressText.textContent = `${voteTotal + 1}번째 투표를 진행하세요. 남은 투표 ${remaining}명`;
  studentMessage.textContent = voteTotal === 0 ? "" : "투표가 저장되었습니다. 다음 참여자가 투표해 주세요.";
}

function showSetupPanel(electionType = currentElectionType) {
  clearBroadcastTimers();
  currentElectionType = electionType;
  setupOrganizeStatsButton.hidden = electionType !== ELECTION_TYPES.school;
  electionTypePanel.hidden = true;
  setupPanel.hidden = false;
  classPreliminaryPanel.hidden = true;
  candidateSetupPanel.hidden = true;
  studentPanel.hidden = true;
  teacherPanel.hidden = true;
  broadcastPanel.hidden = true;
  teacherControls.hidden = true;
  teacherButton.hidden = true;
  broadcastButton.hidden = true;
}

function showClassPreliminaryPanel() {
  clearBroadcastTimers();
  currentElectionType = ELECTION_TYPES.class;
  electionTypePanel.hidden = true;
  setupPanel.hidden = true;
  classPreliminaryPanel.hidden = false;
  candidateSetupPanel.hidden = true;
  studentPanel.hidden = true;
  teacherPanel.hidden = true;
  broadcastPanel.hidden = true;
  teacherControls.hidden = true;
  teacherButton.hidden = true;
  broadcastButton.hidden = true;
}

function resetToSetup() {
  const shouldReset = confirm("처음 화면으로 돌아가면 현재 참여 인원 설정과 투표 결과가 초기화됩니다. 돌아갈까요?");

  if (!shouldReset) {
    return;
  }

  clearElectionProgress();
  setupForm.reset();
  candidateSetupForm.reset();
  absentInput.value = "0";
  candidateInputCount = 10;
  updateParticipantPreview();
  renderCandidateInputs();
  setCandidateSetupLocked(false);
  showCandidateSetupMessage("", false);
  showSetupPanel();
}

function showCandidateSetupPanel() {
  clearBroadcastTimers();
  renderParticipation();
  electionTypePanel.hidden = true;
  setupPanel.hidden = true;
  classPreliminaryPanel.hidden = true;
  candidateSetupPanel.hidden = false;
  studentPanel.hidden = true;
  teacherPanel.hidden = true;
  broadcastPanel.hidden = true;
  teacherControls.hidden = true;
  teacherButton.hidden = true;
  broadcastButton.hidden = true;
  setCandidateSetupMode(getParticipation()?.electionType || currentElectionType);
  const classElectionRound = getParticipation()?.classElectionRound;
  const isFinalClassVote = classElectionRound === "final" || classElectionRound === "runoff";

  if (isFinalClassVote) {
    candidateClassSummary.textContent = "학급임원선거";
    candidateSetupTitle.textContent = classElectionRound === "runoff"
      ? "재투표 후보자를 확인해주세요."
      : "후보자 이름을 확인해주세요.";
    candidateSetupNotice.hidden = true;
  } else {
    candidateSetupTitle.textContent = "후보자 이름을 입력하세요";
    candidateSetupNotice.textContent = "필요하면 후보자 칸을 추가할 수 있습니다. 빈칸은 후보자 목록에서 제외됩니다.";
    candidateSetupNotice.hidden = false;
  }

  candidateAddAction.hidden = isFinalClassVote;
  candidateSubmitButton.textContent = isFinalClassVote
    ? "투표하기"
    : "투표하러 가기";
}

function showStudentPanel() {
  if (getActiveCandidates().length === 0) {
    showCandidateSetupPanel();
    return;
  }

  clearBroadcastTimers();
  renderParticipation();
  renderCandidates();
  electionTypePanel.hidden = true;
  teacherPanel.hidden = true;
  broadcastPanel.hidden = true;
  setupPanel.hidden = true;
  classPreliminaryPanel.hidden = true;
  candidateSetupPanel.hidden = true;
  studentPanel.hidden = false;
  teacherControls.hidden = false;
  teacherButton.hidden = false;
  broadcastButton.hidden = false;
  teacherButton.textContent = "투표결과 간단히 보기";
  updateStudentState();
}

function submitSetup(event) {
  event.preventDefault();

  const grade = Number(gradeInput.value);
  const classNumber = classInput.value.trim();
  const eligible = Number(eligibleInput.value);
  const absent = Number(absentInput.value);
  const participants = eligible - absent;

  if (!classNumber) {
    setupMessage.textContent = "반을 입력해 주세요.";
    classInput.focus();
    return;
  }

  if (absent > eligible) {
    setupMessage.textContent = "결석 인원은 투표 대상 인원보다 많을 수 없습니다.";
    return;
  }

  if (participants < 1) {
    setupMessage.textContent = "참여 인원은 최소 1명 이상이어야 합니다.";
    return;
  }

  const teacherPassword = teacherPasswordInput.value.trim();
  if (!teacherPassword) {
    setupMessage.textContent = "교사용 비밀번호를 입력해 주세요.";
    teacherPasswordInput.focus();
    return;
  }

  setupMessage.textContent = "";
  localStorage.setItem(TEACHER_PASSWORD_KEY, teacherPassword);
  sessionStorage.removeItem(TEACHER_UNLOCK_KEY);
  teacherPasswordInput.value = "";
  saveParticipation({ electionType: currentElectionType, grade, classNumber, eligible, absent, participants });
  localStorage.removeItem(CANDIDATES_KEY);
  saveVotes({});
  candidateSetupForm.reset();
  candidateInputCount = 10;
  renderCandidateInputs();
  setCandidateSetupLocked(false);
  showCandidateSetupMessage("", false);

  if (currentElectionType === ELECTION_TYPES.class) {
    const currentDate = new Date();

    setClassElectionMetadataFields({
      schoolYear: currentDate.getFullYear(),
      semester: getDefaultClassSemester(currentDate),
      gender: "남자"
    });
    showClassPreliminaryPanel();
    return;
  }

  showCandidateSetupPanel();
}

function updateClassPreliminarySettings(settings) {
  const participation = getParticipation();

  if (!participation) {
    return;
  }

  saveParticipation({
    ...participation,
    electionType: ELECTION_TYPES.class,
    preliminary: settings
  });
}

function openClassPreliminaryDialog() {
  classFinalistCountInput.value = "5";
  classPreliminaryDialog.showModal();
  classFinalistCountInput.focus();
  classFinalistCountInput.select();
}

function confirmClassPreliminarySettings(event) {
  event.preventDefault();

  const finalistCount = Number(classFinalistCountInput.value);

  if (!Number.isInteger(finalistCount) || finalistCount < 1) {
    classFinalistCountInput.focus();
    return;
  }

  updateClassPreliminarySettings({
    enabled: true,
    finalistCount
  });
  classPreliminaryDialog.close();
  showCandidateSetupPanel();
}

function skipClassPreliminary() {
  updateClassPreliminarySettings({
    enabled: false,
    finalistCount: null
  });
  showCandidateSetupPanel();
}

function getClassElectionMetadata() {
  return {
    schoolYear: Number(classSchoolYearInput.value),
    semester: getSelectedClassSemester(),
    gender: getSelectedClassGender()
  };
}

function createClassElectionTitle(participation, metadata) {
  const className = formatClassName(participation?.classNumber || "");
  const preliminaryLabel = participation?.vacantElection
    ? "공석"
    : participation?.unopposedElection
    ? "무투표 당선"
    : participation?.classElectionRound === "runoff"
    ? `재투표${Number(participation.runoffRound) || 1}`
    : participation?.classElectionRound === "final"
    ? "본투표"
    : participation?.preliminary?.enabled ? "예비투표" : "투표";

  return `${metadata.schoolYear}학년도 ${metadata.semester} ${participation?.grade || ""}학년 ${className} ${metadata.gender} 학급임원선거 ${preliminaryLabel}`;
}

function setClassElectionMetadataFields(metadata = {}) {
  if (metadata.schoolYear) {
    classSchoolYearInput.value = metadata.schoolYear;
  }

  candidateSetupForm.querySelectorAll("input[name='classSemester']").forEach((input) => {
    input.checked = input.value === (metadata.semester || getDefaultClassSemester());
  });
  candidateSetupForm.querySelectorAll("input[name='classGender']").forEach((input) => {
    input.checked = input.value === (metadata.gender || "남자");
  });
}

function startClassFinalVote() {
  const participation = getParticipation();

  if (!participation) {
    return;
  }

  const finalistCount = Number(participation?.preliminary?.finalistCount) || 5;
  const finalists = getClassPreliminaryFinalists(getActiveCandidates(), getVotes(), finalistCount);

  if (finalists.length === 0) {
    alert("본 투표로 올릴 후보가 없습니다. 예비투표에서 1표 이상 받은 후보가 있어야 합니다.");
    return;
  }

  const finalCandidateNames = finalists.map((candidate) => candidate.name);
  const finalCandidates = finalists.map((candidate) => ({
    number: candidate.number,
    name: candidate.name
  }));
  const classElection = participation.classElection || getClassElectionMetadata();
  const finalParticipation = {
    ...saveClassRoundSnapshot(participation, "preliminary"),
    classElectionRound: "final",
    preliminaryFinalists: finalists.map((candidate) => ({
      number: candidate.number,
      name: candidate.name,
      votes: candidate.votes
    }))
  };

  finalParticipation.electionTitle = createClassElectionTitle(finalParticipation, classElection);
  saveParticipation(finalParticipation);
  saveCandidates(finalCandidates);
  saveVotes({});
  candidateSetupForm.reset();
  setClassElectionMetadataFields(classElection);
  renderCandidateInputs(
    finalCandidateNames,
    finalCandidateNames.length,
    finalCandidateNames.length,
    finalists.map((candidate) => candidate.number)
  );
  showCandidateSetupPanel();
  setCandidateSetupLocked(true);
  showCandidateSetupMessage("예비투표 결과에 따라 본 투표 후보가 자동으로 입력되었습니다.", false);
}

function startClassRunoffVote() {
  const participation = getParticipation();

  if (!participation) {
    return;
  }

  const tiedCandidates = getTopCandidateRows();

  if (tiedCandidates.length < 2) {
    showTeacherPanel();
    return;
  }

  const runoffCandidateNames = tiedCandidates.map((candidate) => candidate.name);
  const runoffCandidates = tiedCandidates.map((candidate) => ({
    number: candidate.number,
    name: candidate.name
  }));
  const classElection = participation.classElection || getClassElectionMetadata();
  const storedRunoffs = getClassRunoffRounds(participation.classElectionResults || {});
  const currentRunoffRound = participation.classElectionRound === "runoff"
    ? Number(participation.runoffRound) || storedRunoffs.length + 1
    : 0;
  const runoffParticipation = {
    ...saveClassRoundSnapshot(participation, getClassElectionRoundKey(participation)),
    classElectionRound: "runoff",
    runoffRound: currentRunoffRound + 1,
    runoffCandidates: tiedCandidates.map((candidate) => ({
      number: candidate.number,
      name: candidate.name,
      votes: candidate.votes
    }))
  };

  runoffParticipation.electionTitle = createClassElectionTitle(runoffParticipation, classElection);
  saveParticipation(runoffParticipation);
  saveCandidates(runoffCandidates);
  saveVotes({});
  candidateSetupForm.reset();
  setClassElectionMetadataFields(classElection);
  renderCandidateInputs(
    runoffCandidateNames,
    runoffCandidateNames.length,
    runoffCandidateNames.length,
    tiedCandidates.map((candidate) => candidate.number)
  );
  showCandidateSetupPanel();
  setCandidateSetupLocked(true);
  showCandidateSetupMessage("최다 득표 동률 후보가 재투표 후보로 자동 입력되었습니다.", false);
}

function handleSpecialClassVoteButton() {
  if (isClassPreliminaryResult()) {
    startClassFinalVote();
    return;
  }

  if (shouldRunClassRevote()) {
    startClassRunoffVote();
  }
}

function confirmVacantElection() {
  return new Promise((resolve) => {
    const closeDialog = (confirmed) => {
      if (vacantDialog.open) {
        vacantDialog.close();
      }
      cancelVacantButton.removeEventListener("click", handleCancel);
      confirmVacantButton.removeEventListener("click", handleConfirm);
      vacantDialog.removeEventListener("cancel", handleCancel);
      resolve(confirmed);
    };
    const handleCancel = (event) => {
      event?.preventDefault();
      closeDialog(false);
    };
    const handleConfirm = () => closeDialog(true);

    cancelVacantButton.addEventListener("click", handleCancel);
    confirmVacantButton.addEventListener("click", handleConfirm);
    vacantDialog.addEventListener("cancel", handleCancel);
    vacantDialog.showModal();
  });
}

function confirmUnopposedElection(candidate) {
  return new Promise((resolve) => {
    const closeDialog = (confirmed) => {
      if (unopposedDialog.open) {
        unopposedDialog.close();
      }
      cancelUnopposedButton.removeEventListener("click", handleCancel);
      confirmUnopposedButton.removeEventListener("click", handleConfirm);
      unopposedDialog.removeEventListener("cancel", handleCancel);
      resolve(confirmed);
    };
    const handleCancel = (event) => {
      event?.preventDefault();
      closeDialog(false);
    };
    const handleConfirm = () => closeDialog(true);

    unopposedCandidateText.textContent = `기호 ${candidate.number}번 ${candidate.name}`;
    cancelUnopposedButton.addEventListener("click", handleCancel);
    confirmUnopposedButton.addEventListener("click", handleConfirm);
    unopposedDialog.addEventListener("cancel", handleCancel);
    unopposedDialog.showModal();
  });
}

async function submitCandidateSetup(event) {
  event.preventDefault();

  const participation = getParticipation();
  const isClassElection = participation?.electionType === ELECTION_TYPES.class;
  const classMetadata = isClassElection ? getClassElectionMetadata() : null;
  const electionTitle = isClassElection
    ? createClassElectionTitle(participation, classMetadata)
    : electionTitleInput.value.trim();
  const candidates = getCandidateNamesFromForm();
  const shouldPreserveCandidateNumbers = isClassElection
    && ["final", "runoff"].includes(participation?.classElectionRound);
  const activeCandidateRecords = shouldPreserveCandidateNumbers
    ? getActiveCandidates().map(({ number, name }) => ({ number, name }))
    : candidates.map((name, index) => ({ number: index + 1, name })).filter((candidate) => candidate.name);

  if (isClassElection && (!Number.isInteger(classMetadata.schoolYear) || classMetadata.schoolYear < 2000)) {
    showCandidateSetupMessage("학년도를 입력해 주세요.");
    classSchoolYearInput.focus();
    return;
  }

  if (!isClassElection && !electionTitle) {
    showCandidateSetupMessage("무엇에 관한 투표인지 제목을 입력해 주세요.");
    electionTitleInput.focus();
    return;
  }

  const isVacantElection = isClassElection && activeCandidateRecords.length === 0;

  if (!shouldPreserveCandidateNumbers && !candidates.some(Boolean) && !isVacantElection) {
    showCandidateSetupMessage("후보자를 1명 이상 입력해 주세요.");
    return;
  }

  const isUnopposedElection = activeCandidateRecords.length === 1;

  if (isVacantElection) {
    const agreed = await confirmVacantElection();

    if (!agreed) {
      return;
    }
  } else if (isUnopposedElection) {
    const agreed = await confirmUnopposedElection(activeCandidateRecords[0]);

    if (!agreed) {
      return;
    }
  }

  showCandidateSetupMessage("", false);
  const nextParticipation = {
    ...participation,
    electionTitle,
    classElectionRound: isClassElection
      ? isUnopposedElection || isVacantElection ? "final" : getClassElectionRoundKey(participation)
      : participation?.classElectionRound,
    classElection: isClassElection ? classMetadata : participation?.classElection,
    unopposedElection: isUnopposedElection,
    unopposedWinner: isUnopposedElection ? activeCandidateRecords[0] : null,
    vacantElection: isVacantElection
  };

  if (isClassElection) {
    nextParticipation.electionTitle = createClassElectionTitle(nextParticipation, classMetadata);
  }

  saveParticipation(nextParticipation);
  saveCandidates(shouldPreserveCandidateNumbers ? getCandidates() : candidates);
  saveVotes(getInitialVotes());

  if (isUnopposedElection || isVacantElection) {
    displayTeacherPanel();
    return;
  }

  showStudentPanel();
}

function confirmAbstainVote() {
  return new Promise((resolve) => {
    const closeDialog = (confirmed) => {
      if (abstainDialog.open) {
        abstainDialog.close();
      }
      cancelAbstainButton.removeEventListener("click", handleCancel);
      confirmAbstainButton.removeEventListener("click", handleConfirm);
      abstainDialog.removeEventListener("cancel", handleCancel);
      resolve(confirmed);
    };
    const handleCancel = (event) => {
      event?.preventDefault();
      closeDialog(false);
    };
    const handleConfirm = () => closeDialog(true);

    cancelAbstainButton.addEventListener("click", handleCancel);
    confirmAbstainButton.addEventListener("click", handleConfirm);
    abstainDialog.addEventListener("cancel", handleCancel);
    abstainDialog.showModal();
  });
}

async function submitVote(event) {
  event.preventDefault();

  const formData = new FormData(voteForm);
  let selectedCandidate = formData.get("candidate");

  if (!selectedCandidate) {
    playStampSound();
    const shouldAbstain = await confirmAbstainVote();

    if (!shouldAbstain) {
      studentMessage.textContent = "후보자를 선택하거나 기권을 확인해 주세요.";
      return;
    }

    selectedCandidate = ABSTAIN_KEY;
  }

  const votes = getVotes();
  const participation = getParticipation();
  const voteTotal = Object.values(votes).reduce((sum, count) => sum + count, 0);

  if (participation && voteTotal >= participation.participants) {
    studentMessage.textContent = "확정된 참여 인원의 투표가 모두 완료되었습니다.";
    updateStudentState();
    return;
  }

  votes[selectedCandidate] = (votes[selectedCandidate] || 0) + 1;
  saveVotes(votes);
  prepareBroadcastSound();
  playVoteCountSound();

  voteForm.reset();
  updateCandidateStamp();
  updateStudentState();
}

function renderResults() {
  const participation = getParticipation();
  const candidates = getActiveCandidates();
  const votes = getVotes();
  const voteValues = Object.values(votes);
  const voteTotal = voteValues.reduce((sum, count) => sum + count, 0);
  const participantTotal = participation?.participants || 0;
  const isUnopposedElection = Boolean(participation?.unopposedElection);
  const isVacantElection = Boolean(participation?.vacantElection);

  teacherParticipantCount.textContent = `${participation?.eligible || 0}명`;
  totalVotes.textContent = `${participation?.absent || 0}명`;
  remainingVotes.textContent = `${participantTotal}명`;

  if (isVacantElection) {
    resultChart.innerHTML = `
      <div class="vacant-result-message">
        본교 규정에 의해 본 임원 선거는 입후보자가 없어 공석으로 처리됩니다.
      </div>
    `;
    return;
  }

  const resultRows = isUnopposedElection
    ? candidates.map((candidate) => ({
      label: `기호 ${candidate.number}번 ${candidate.name}`,
      count: 0,
      status: "무투표 당선"
    }))
    : [
      ...candidates.map((candidate) => ({
        label: `기호 ${candidate.number}번 ${candidate.name}`,
        count: votes[candidate.key] || 0
      })),
      {
        label: "기권",
        count: votes[ABSTAIN_KEY] || 0
      }
    ];

  resultChart.innerHTML = resultRows.map((result) => {
    const count = result.count;
    const percent = result.status ? 100 : voteTotal === 0 ? 0 : Math.round((count / voteTotal) * 100);
    const resultText = result.status || `${count}표`;

    return `
      <div class="result-row">
        <strong>${escapeHtml(result.label)}</strong>
        <div class="bar-track" aria-hidden="true">
          <div class="bar-fill" style="width: ${percent}%"></div>
        </div>
        <span class="vote-count">${escapeHtml(resultText)}</span>
      </div>
    `;
  }).join("");
}

function clearBroadcastTimers() {
  broadcastTimers.forEach((timer) => clearTimeout(timer));
  broadcastTimers = [];
  stopSuspenseMusic();
  window.speechSynthesis?.cancel();
}

function scheduleBroadcast(callback, delay) {
  const timer = setTimeout(callback, delay);
  broadcastTimers.push(timer);
}

function stopSuspenseMusic() {
  if (!suspenseMusic) {
    return;
  }

  suspenseMusic.pause();
  suspenseMusic.currentTime = 0;
  suspenseMusic = null;
}

function fadeOutSuspenseMusic(duration = 1200) {
  const audio = suspenseMusic;

  if (!audio) {
    return;
  }

  const initialVolume = audio.volume;
  const steps = 24;
  let currentStep = 0;
  const timer = setInterval(() => {
    currentStep += 1;
    audio.volume = Math.max(0, initialVolume * (1 - currentStep / steps));

    if (currentStep >= steps) {
      clearInterval(timer);
      if (suspenseMusic === audio) {
        stopSuspenseMusic();
      }
    }
  }, duration / steps);

  broadcastTimers.push(timer);
}

function playSuspenseBuildMusic() {
  stopSuspenseMusic();

  try {
    const audio = new Audio(SUSPENSE_MUSIC_SRC);

    audio.preload = "auto";
    audio.volume = 0.72;
    audio.addEventListener("ended", () => {
      if (suspenseMusic === audio) {
        suspenseMusic = null;
      }
    });
    suspenseMusic = audio;
    audio.play().catch(() => {
      if (suspenseMusic === audio) {
        suspenseMusic = null;
      }
    });
  } catch {
    suspenseMusic = null;
  }
}

function playSuspenseMusicFromFadePoint() {
  stopSuspenseMusic();

  try {
    const audio = new Audio(SUSPENSE_MUSIC_SRC);
    const targetVolume = 0.72;
    const duration = 1400;
    const steps = 24;
    let currentStep = 0;

    audio.preload = "auto";
    audio.volume = 0.0001;
    audio.addEventListener("ended", () => {
      if (suspenseMusic === audio) {
        suspenseMusic = null;
      }
    });
    suspenseMusic = audio;
    const startPlayback = () => {
      audio.currentTime = Math.min(SUSPENSE_MUSIC_RESUME_TIME, Math.max(audio.duration - 0.1, 0));
      audio.play().then(() => {
        const timer = setInterval(() => {
          currentStep += 1;
          audio.volume = Math.min(targetVolume, targetVolume * (currentStep / steps));

          if (currentStep >= steps) {
            clearInterval(timer);
          }
        }, duration / steps);

        broadcastTimers.push(timer);
      }).catch(() => {
        if (suspenseMusic === audio) {
          suspenseMusic = null;
        }
      });
    };

    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      startPlayback();
    } else {
      audio.addEventListener("loadedmetadata", startPlayback, { once: true });
      audio.load();
    }
  } catch {
    suspenseMusic = null;
  }
}

function renderBroadcastRows(results, maxVotes) {
  broadcastList.innerHTML = results.map((result) => `
    <div class="broadcast-row" data-candidate-key="${result.key}">
      <div class="broadcast-rank">기호 ${result.number}번</div>
      <div class="broadcast-name">${escapeHtml(result.name)}</div>
      <div class="broadcast-meter" aria-hidden="true">
        <div class="broadcast-fill" style="--target-width: ${(result.count / Math.max(maxVotes, 1)) * 100}%"></div>
      </div>
      <strong class="broadcast-count">0표</strong>
    </div>
  `).join("");
}

function getLeaderSignature(counts) {
  const highestCount = Math.max(...Object.values(counts));

  if (highestCount <= 0) {
    return "";
  }

  return Object.keys(counts)
    .filter((key) => counts[key] === highestCount)
    .sort()
    .join("|");
}

function shouldPauseForBroadcastChange(previousSignature, nextSignature, counts, results) {
  if (!previousSignature || previousSignature === nextSignature) {
    return false;
  }

  const wasTiedForLead = previousSignature.includes("|");
  const willBeTiedForLead = nextSignature.includes("|");
  const hasRemainingVotes = results.some((result) => counts[result.key] < result.count);

  if ((!wasTiedForLead && !willBeTiedForLead) || !hasRemainingVotes) {
    return false;
  }

  return true;
}

function getNextBroadcastCounts(counts, results) {
  return results.reduce((nextCounts, result) => {
    nextCounts[result.key] = counts[result.key] < result.count
      ? counts[result.key] + 1
      : counts[result.key];
    return nextCounts;
  }, {});
}

function showBroadcastQuestion() {
  broadcastStageText.textContent = "표가 갈리고 있습니다.";
  broadcastSpotlight.classList.add("question");
  broadcastSpotlight.textContent = "누가 뽑힐까요?";
}

function prepareBroadcastSound() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      return;
    }

    broadcastAudioContext ||= new AudioContextClass();
    broadcastAudioContext.resume?.();
  } catch {
    broadcastAudioContext = null;
  }
}

function playVoteCountSound() {
  if (!broadcastAudioContext) {
    return;
  }

  try {
    const now = broadcastAudioContext.currentTime;
    const masterGain = broadcastAudioContext.createGain();
    const tones = [
      { frequency: 880, delay: 0, duration: 0.28, volume: 0.09 },
      { frequency: 1320, delay: 0.06, duration: 0.34, volume: 0.055 }
    ];

    masterGain.gain.setValueAtTime(0.85, now);
    masterGain.connect(broadcastAudioContext.destination);

    tones.forEach((tone) => {
      const oscillator = broadcastAudioContext.createOscillator();
      const gain = broadcastAudioContext.createGain();
      const startTime = now + tone.delay;
      const endTime = startTime + tone.duration;

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(tone.frequency, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(tone.volume, startTime + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, endTime);
      oscillator.connect(gain);
      gain.connect(masterGain);
      oscillator.start(startTime);
      oscillator.stop(endTime + 0.02);
    });
  } catch {
    broadcastAudioContext = null;
  }
}

function playStampSound() {
  prepareBroadcastSound();

  if (!broadcastAudioContext) {
    return;
  }

  try {
    const now = broadcastAudioContext.currentTime;
    const oscillator = broadcastAudioContext.createOscillator();
    const gain = broadcastAudioContext.createGain();

    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(150, now);
    oscillator.frequency.exponentialRampToValueAtTime(80, now + 0.08);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    oscillator.connect(gain);
    gain.connect(broadcastAudioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.14);
  } catch {
    broadcastAudioContext = null;
  }
}

function getKoreanSpeechVoice() {
  const voices = window.speechSynthesis?.getVoices?.() || [];

  return voices.find((voice) => voice.lang?.toLowerCase().startsWith("ko"))
    || voices.find((voice) => voice.name?.toLowerCase().includes("korean"))
    || null;
}

function speakCountdownNumber(text, options = {}) {
  if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  const voice = getKoreanSpeechVoice();

  window.speechSynthesis.cancel();
  utterance.lang = "ko-KR";
  utterance.rate = options.rate || 0.82;
  utterance.pitch = options.pitch || 1.65;
  utterance.volume = options.volume || 1;

  if (voice) {
    utterance.voice = voice;
  }

  window.speechSynthesis.speak(utterance);
}

function revealBroadcastVotes(results, maxVotes, onComplete) {
  const displayedCounts = results.reduce((counts, result) => {
    counts[result.key] = 0;
    return counts;
  }, {});
  let pausedTransitionSignature = "";

  function revealSimultaneousVotes() {
    const hasRemainingVotes = results.some((result) => displayedCounts[result.key] < result.count);

    if (!hasRemainingVotes) {
      onComplete();
      return;
    }

    const nextCounts = getNextBroadcastCounts(displayedCounts, results);
    const currentLeaderSignature = getLeaderSignature(displayedCounts);
    const nextLeaderSignature = getLeaderSignature(nextCounts);
    const shouldPause = shouldPauseForBroadcastChange(
      currentLeaderSignature,
      nextLeaderSignature,
      nextCounts,
      results
    );
    const transitionSignature = `${currentLeaderSignature}->${nextLeaderSignature}`;

    if (shouldPause && pausedTransitionSignature !== transitionSignature) {
      pausedTransitionSignature = transitionSignature;
      showBroadcastQuestion();
      scheduleBroadcast(revealSimultaneousVotes, 3000);
      return;
    }

    let didIncreaseVotes = false;

    results.forEach((result) => {
      if (displayedCounts[result.key] >= result.count) {
        return;
      }

      const row = broadcastList.querySelector(`[data-candidate-key="${result.key}"]`);
      const fill = row?.querySelector(".broadcast-fill");
      const count = row?.querySelector(".broadcast-count");

      displayedCounts[result.key] += 1;
      didIncreaseVotes = true;
      row?.classList.add("revealed");

      if (fill) {
        fill.style.width = `${(displayedCounts[result.key] / Math.max(maxVotes, 1)) * 100}%`;
      }

      if (count) {
        count.textContent = `${displayedCounts[result.key]}표`;
      }
    });

    if (didIncreaseVotes) {
      playVoteCountSound();
    }

    broadcastStageText.textContent = "모든 후보의 표를 동시에 집계하고 있습니다.";
    broadcastSpotlight.classList.remove("question");
    broadcastSpotlight.textContent = "표가 동시에 올라갑니다";

    scheduleBroadcast(revealSimultaneousVotes, 500);
  }

  revealSimultaneousVotes();
}

function runBroadcastAnimation() {
  clearBroadcastTimers();

  const participation = getParticipation();
  const candidates = getActiveCandidates();
  const votes = getVotes();
  const results = candidates.map((name, index) => ({
    key: name.key,
    number: name.number,
    name: name.name,
    count: votes[name.key] || 0
  }));
  const sortedResults = [...results].sort((a, b) => b.count - a.count || a.number - b.number);
  const winner = sortedResults[0];
  const maxVotes = Math.max(...results.map((result) => result.count), 1);
  const className = formatClassName(participation?.classNumber || "-");

  broadcastClassSummary.textContent = `${participation?.grade || "-"}학년 ${className}`;
  broadcastTitle.textContent = participation?.electionTitle || "개표 결과";
  broadcastStageText.textContent = "개표함을 여는 중입니다.";
  broadcastSpotlight.textContent = "잠시후 공개됩니다";
  broadcastSpotlight.classList.remove("winner", "countdown", "flashing", "question");
  broadcastSpotlight.classList.add("flashing");
  renderBroadcastRows(results, maxVotes);
  playSuspenseBuildMusic();

  scheduleBroadcast(() => {
    broadcastStageText.textContent = "결과 공개까지";
    broadcastSpotlight.classList.remove("flashing");
    broadcastSpotlight.classList.add("countdown");
    broadcastSpotlight.textContent = "3";
    fadeOutSuspenseMusic(1400);
    speakCountdownNumber("삼");
  }, 3000);

  scheduleBroadcast(() => {
    broadcastSpotlight.textContent = "2";
    speakCountdownNumber("이");
  }, 4000);

  scheduleBroadcast(() => {
    broadcastSpotlight.textContent = "1";
    speakCountdownNumber("일", { rate: 0.78, pitch: 1.38, volume: 0.96 });
  }, 5000);

  scheduleBroadcast(() => {
    broadcastStageText.textContent = "후보별 득표수를 집계하고 있습니다.";
    broadcastSpotlight.classList.remove("countdown", "question");
    broadcastSpotlight.textContent = "득표 현황 공개";
    revealBroadcastVotes(results, maxVotes, () => {
      scheduleBroadcast(() => {
        broadcastStageText.textContent = isClassPreliminaryResult(participation)
          ? "본투표 진출 후보를 확인하고 있습니다."
          : "최다 득표 후보를 확인하고 있습니다.";
        broadcastSpotlight.textContent = isClassPreliminaryResult(participation)
          ? "본투표 진출자 확인 중"
          : "최종 결과 확인 중";
        broadcastList.querySelectorAll(".broadcast-row").forEach((row) => {
          row.classList.add("dimmed");
        });
      }, 800);

      scheduleBroadcast(() => {
        const preliminaryFinalists = isClassPreliminaryResult(participation)
          ? getClassPreliminaryFinalists(results.map((result) => ({
            key: result.key,
            number: result.number,
            name: result.name
          })), votes, Number(participation?.preliminary?.finalistCount) || 5)
          : [];
        const runoffRows = preliminaryFinalists.length === 0 && isClassFinalResult(participation) && winner.count > 0
          ? results.filter((result) => result.count === winner.count)
          : [];
        const winningRows = preliminaryFinalists.length > 0
          ? preliminaryFinalists
          : runoffRows.length > 1
          ? runoffRows
          : results.filter((result) => result.count === winner.count);
        const winnerText = preliminaryFinalists.length > 0
          ? `본투표 진출자: ${preliminaryFinalists.map((result) => `기호 ${result.number}번 ${result.name}`).join(", ")}`
          : runoffRows.length > 1
            ? `재투표 대상자: ${runoffRows.map((result) => `기호 ${result.number}번 ${result.name}`).join(", ")}`
          : winningRows.length > 1
            ? `공동 최다 득표: ${winningRows.map((result) => `기호 ${result.number}번 ${result.name}`).join(", ")}`
            : `당선자: 기호 ${winner.number}번 ${winner.name}`;

        broadcastStageText.textContent = "개표가 완료되었습니다.";
        broadcastSpotlight.textContent = winnerText;
        broadcastSpotlight.classList.remove("countdown", "flashing", "question");
        broadcastSpotlight.classList.add("winner");
        playSuspenseMusicFromFadePoint();
        winningRows.forEach((result) => {
          const row = broadcastList.querySelector(`[data-candidate-key="${result.key}"]`);
          row?.classList.remove("dimmed");
          row?.classList.add("winner");
        });
        scheduleBroadcast(() => fadeOutSuspenseMusic(1200), 3600);
        scheduleBroadcast(showTeacherPanel, 5000);
      }, 2500);
    });
  }, 6200);
}

function clearSignature() {
  signatureContext.clearRect(0, 0, signatureCanvas.width, signatureCanvas.height);
  signatureMessage.textContent = "";
  hasSignature = false;
}

function getSignaturePoint(event) {
  const rect = signatureCanvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (signatureCanvas.width / rect.width),
    y: (event.clientY - rect.top) * (signatureCanvas.height / rect.height)
  };
}

function startSignature(event) {
  const point = getSignaturePoint(event);
  isSigning = true;
  hasSignature = true;
  signatureMessage.textContent = "";
  signatureCanvas.setPointerCapture(event.pointerId);
  signatureContext.strokeStyle = "#18201d";
  signatureContext.lineWidth = 6;
  signatureContext.lineCap = "round";
  signatureContext.lineJoin = "round";
  signatureContext.beginPath();
  signatureContext.moveTo(point.x, point.y);
  signatureContext.lineTo(point.x + 0.1, point.y + 0.1);
  signatureContext.stroke();
}

function drawSignature(event) {
  if (!isSigning) {
    return;
  }

  const point = getSignaturePoint(event);
  signatureContext.lineTo(point.x, point.y);
  signatureContext.stroke();
}

function stopSignature() {
  if (!isSigning) {
    return;
  }

  isSigning = false;
  signatureContext.closePath();
}

function openSignatureDialog() {
  clearSignature();
  signatureDialog.showModal();
}

function cancelSignature() {
  clearSignature();
  signatureDialog.close();
}

function completeSignature() {
  if (!hasSignature) {
    signatureMessage.textContent = "서명한 뒤 서명 완료 버튼을 눌러 주세요.";
    return;
  }

  signatureDialog.close();
  downloadResultsAsPng(signatureCanvas);
}

function clearExcelSignature() {
  excelSignatureContext.clearRect(0, 0, excelSignatureCanvas.width, excelSignatureCanvas.height);
  excelSignatureMessage.textContent = "";
  hasExcelSignature = false;
}

function getExcelSignaturePoint(event) {
  const rect = excelSignatureCanvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (excelSignatureCanvas.width / rect.width),
    y: (event.clientY - rect.top) * (excelSignatureCanvas.height / rect.height)
  };
}

function startExcelSignature(event) {
  const point = getExcelSignaturePoint(event);
  isSigningExcel = true;
  hasExcelSignature = true;
  excelSignatureMessage.textContent = "";
  excelSignatureCanvas.setPointerCapture(event.pointerId);
  excelSignatureContext.strokeStyle = "#18201d";
  excelSignatureContext.lineWidth = 6;
  excelSignatureContext.lineCap = "round";
  excelSignatureContext.lineJoin = "round";
  excelSignatureContext.beginPath();
  excelSignatureContext.moveTo(point.x, point.y);
  excelSignatureContext.lineTo(point.x + 0.1, point.y + 0.1);
  excelSignatureContext.stroke();
}

function drawExcelSignature(event) {
  if (!isSigningExcel) {
    return;
  }

  const point = getExcelSignaturePoint(event);
  excelSignatureContext.lineTo(point.x, point.y);
  excelSignatureContext.stroke();
}

function stopExcelSignature() {
  if (!isSigningExcel) {
    return;
  }

  isSigningExcel = false;
  excelSignatureContext.closePath();
}

function openExcelSignatureDialog() {
  clearExcelSignature();
  excelTeacherNameInput.value = "";
  excelSignatureDialog.showModal();
  excelTeacherNameInput.focus();
}

function cancelExcelSignature() {
  clearExcelSignature();
  excelSignatureDialog.close();
}

function completeExcelSignature() {
  const teacherName = excelTeacherNameInput.value.trim();

  if (!teacherName) {
    excelSignatureMessage.textContent = "담임성명을 입력해 주세요.";
    excelTeacherNameInput.focus();
    return;
  }

  if (!hasExcelSignature) {
    excelSignatureMessage.textContent = "서명한 뒤 엑셀 저장 버튼을 눌러 주세요.";
    return;
  }

  excelSignatureDialog.close();
  downloadResultsAsXlsx({
    signatureCanvas: excelSignatureCanvas,
    teacherName
  });
}

function handleSaveExcelButton() {
  const participation = getParticipation();

  if (participation?.electionType === ELECTION_TYPES.class && isClassFinalResult(participation)) {
    openExcelSignatureDialog();
    return;
  }

  downloadResultsAsXlsx();
}

function drawClassRoundSection(context, roundTitle, round, x, y, width) {
  const candidates = round?.candidates || [];
  const rowHeight = 58;

  context.fillStyle = "#1f302b";
  context.font = '700 28px Arial, "Noto Sans KR", sans-serif';
  context.fillText(roundTitle, x, y);

  context.fillStyle = "#f4f8f6";
  context.fillRect(x, y + 22, width, 44);
  context.fillStyle = "#53615b";
  context.font = '700 18px Arial, "Noto Sans KR", sans-serif';
  context.fillText("후보자", x + 24, y + 51);
  context.textAlign = "right";
  context.fillText("득표수", x + width - 24, y + 51);
  context.textAlign = "left";

  candidates.forEach((candidate, index) => {
    const rowY = y + 80 + (index * rowHeight);

    context.fillStyle = index % 2 === 0 ? "#ffffff" : "#f8fbf9";
    context.fillRect(x, rowY - 28, width, rowHeight);
    context.fillStyle = "#1f302b";
    context.font = '700 22px Arial, "Noto Sans KR", sans-serif';
    context.fillText(`기호 ${candidate.number}번 ${candidate.name}`, x + 24, rowY + 8, width - 200);
    context.textAlign = "right";
    context.fillText(`${candidate.votes}표`, x + width - 24, rowY + 8);
    context.textAlign = "left";
  });

  return y + 92 + (Math.max(candidates.length, 1) * rowHeight);
}

function createClassResultsCanvas(signatureImage = null) {
  const participation = getParticipation();
  const results = getClassElectionResultsForExport(participation);
  const title = getClassElectionResultTitle(participation);
  const runoffs = getClassRunoffRounds(results);
  const isUnopposedElection = Boolean(participation?.unopposedElection);
  const isVacantElection = Boolean(participation?.vacantElection);
  const roundSections = (isVacantElection
    ? []
    : isUnopposedElection
    ? [["무투표 당선 결과", results.final]]
    : [
      ["예비투표 결과", results.preliminary],
      ["본투표 결과", results.final],
      ...runoffs.map((round, index) => [`재투표${index + 1} 결과`, round])
    ]).filter(([, round]) => round?.candidates?.length);
  const sectionHeight = roundSections.reduce((sum, [, round]) => (
    sum + 120 + ((round?.candidates?.length || 1) * 58)
  ), 0);
  const width = 1200;
  const height = 330 + sectionHeight + 120;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const winnerName = getClassElectionWinnerName(results);

  canvas.width = width;
  canvas.height = height;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);

  context.fillStyle = "#1f302b";
  context.font = '700 42px Arial, "Noto Sans KR", sans-serif';
  context.fillText(title, 70, 82, 780);

  if (signatureImage) {
    context.strokeStyle = "#b8c4be";
    context.lineWidth = 2;
    context.strokeRect(890, 28, 240, 88);
    context.drawImage(signatureImage, 896, 34, 228, 76);
    context.fillStyle = "#53615b";
    context.font = '18px Arial, "Noto Sans KR", sans-serif';
    context.textAlign = "right";
    context.fillText("담임교사 서명", 1130, 140);
    context.textAlign = "left";
  }

  context.fillStyle = "#53615b";
  context.font = '24px Arial, "Noto Sans KR", sans-serif';
  context.fillText(`${participation?.grade || "-"}학년 ${formatClassName(participation?.classNumber || "-")}`, 70, 126);

  const summaries = [
    ["재적", `${participation?.eligible || 0}명`],
    ["결석", `${participation?.absent || 0}명`],
    ["투표참여", `${participation?.participants || 0}명`]
  ];

  summaries.forEach(([label, value], index) => {
    const x = 70 + (index * 355);
    context.fillStyle = "#f4f8f6";
    context.fillRect(x, 160, 325, 105);
    context.fillStyle = "#53615b";
    context.font = '20px Arial, "Noto Sans KR", sans-serif';
    context.fillText(label, x + 22, 197);
    context.fillStyle = "#25624d";
    context.font = '700 32px Arial, "Noto Sans KR", sans-serif';
    context.fillText(value, x + 22, 242);
  });

  let y = 330;
  if (isVacantElection) {
    context.fillStyle = "#f4f8f6";
    context.fillRect(70, y, 1060, 90);
    context.fillStyle = "#1f302b";
    context.font = '700 26px Arial, "Noto Sans KR", sans-serif';
    context.fillText(
      "본교 규정에 의해 본 임원 선거는 입후보자가 없어 공석으로 처리됩니다.",
      100,
      y + 55,
      1000
    );
    y += 104;
  } else {
    roundSections.forEach(([roundTitle, round]) => {
      y = drawClassRoundSection(context, roundTitle, round, 70, y, 1060) + 24;
    });
  }

  if (winnerName) {
    context.fillStyle = "#e6f2ed";
    context.fillRect(70, y + 8, 1060, 78);
    context.fillStyle = "#25624d";
    context.font = '700 28px Arial, "Noto Sans KR", sans-serif';
    const winnerResultText = isUnopposedElection
      ? `선거결과(회장): ${winnerName} (무투표 당선)`
      : `선거결과(회장): ${winnerName}`;
    context.fillText(winnerResultText, 100, y + 57);
  }

  return { canvas, participation, title };
}

function createResultsCanvas(signatureImage = null) {
  const participation = getParticipation();

  if (participation?.electionType === ELECTION_TYPES.class && isClassFinalResult(participation)) {
    return createClassResultsCanvas(signatureImage);
  }

  const candidates = getActiveCandidates();
  const votes = getVotes();
  const voteTotal = Object.values(votes).reduce((sum, count) => sum + count, 0);
  const participantTotal = participation?.participants || 0;
  const title = participation?.electionTitle || "투표 결과";
  const isUnopposedElection = Boolean(participation?.unopposedElection);
  const resultRows = isUnopposedElection
    ? candidates.map((candidate) => ({
      label: `기호 ${candidate.number}번 ${candidate.name}`,
      count: 0,
      status: "무투표 당선"
    }))
    : [
      ...candidates.map((candidate) => ({
        label: `기호 ${candidate.number}번 ${candidate.name}`,
        count: votes[candidate.key] || 0
      })),
      {
        label: "기권",
        count: votes[ABSTAIN_KEY] || 0
      }
    ];
  const width = 1200;
  const height = 430 + (resultRows.length * 100);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  canvas.width = width;
  canvas.height = height;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);

  context.fillStyle = "#1f302b";
  context.font = '700 42px Arial, "Noto Sans KR", sans-serif';
  context.fillText(title, 70, 82, 780);

  if (signatureImage) {
    context.strokeStyle = "#b8c4be";
    context.lineWidth = 2;
    context.strokeRect(890, 28, 240, 88);
    context.drawImage(signatureImage, 896, 34, 228, 76);
    context.fillStyle = "#53615b";
    context.font = '18px Arial, "Noto Sans KR", sans-serif';
    context.textAlign = "right";
    context.fillText("담임교사 서명", 1130, 140);
    context.textAlign = "left";
  }

  context.fillStyle = "#53615b";
  context.font = '24px Arial, "Noto Sans KR", sans-serif';
  context.fillText(`${participation?.grade || "-"}학년 ${formatClassName(participation?.classNumber || "-")}`, 70, 126);

  const summaries = isUnopposedElection
    ? [
      ["확정 참여 인원", `${participantTotal}명`],
      ["투표 방식", "무투표 당선"],
      ["당선자", participation.unopposedWinner?.name || "-"]
    ]
    : [
      ["확정 참여 인원", `${participantTotal}명`],
      ["총 투표 수", `${voteTotal}표`],
      ["남은 투표 수", `${Math.max(participantTotal - voteTotal, 0)}표`]
    ];

  summaries.forEach(([label, value], index) => {
    const x = 70 + (index * 355);
    context.fillStyle = "#f4f8f6";
    context.fillRect(x, 160, 325, 105);
    context.fillStyle = "#53615b";
    context.font = '20px Arial, "Noto Sans KR", sans-serif';
    context.fillText(label, x + 22, 197);
    context.fillStyle = "#25624d";
    context.font = '700 32px Arial, "Noto Sans KR", sans-serif';
    context.fillText(value, x + 22, 242);
  });

  context.fillStyle = "#1f302b";
  context.font = '700 28px Arial, "Noto Sans KR", sans-serif';
  context.fillText("후보별 득표 결과", 70, 330);

  resultRows.forEach((result, index) => {
    const count = result.count;
    const percent = result.status ? 100 : voteTotal === 0 ? 0 : Math.round((count / voteTotal) * 100);
    const y = 385 + (index * 100);

    context.fillStyle = "#1f302b";
    context.font = '700 22px Arial, "Noto Sans KR", sans-serif';
    context.fillText(result.label, 70, y, 280);
    context.fillStyle = "#e7ece9";
    context.fillRect(370, y - 28, 650, 34);
    context.fillStyle = "#4b8f74";
    context.fillRect(370, y - 28, 650 * (percent / 100), 34);
    context.fillStyle = "#202124";
    context.font = '700 22px Arial, "Noto Sans KR", sans-serif';
    context.textAlign = "right";
    context.fillText(result.status || `${count}표 (${percent}%)`, 1130, y);
    context.textAlign = "left";
  });

  return { canvas, participation, title };
}

function downloadResultsAsPng(signatureImage = null) {
  const { canvas, participation, title } = createResultsCanvas(signatureImage);

  canvas.toBlob((blob) => {
    if (!blob) {
      alert("결과 이미지를 만들지 못했습니다.");
      return;
    }

    const safeTitle = participation?.electionType === ELECTION_TYPES.class && isClassFinalResult(participation)
      ? getClassElectionResultFileBase(participation).replace(/[\\/:*?"<>|]/g, "_")
      : title.replace(/[\\/:*?"<>|]/g, "_");
    const safeClassName = formatClassName(participation?.classNumber || "미입력").replace(/[\\/:*?"<>|]/g, "_");
    const link = document.createElement("a");
    const imageUrl = URL.createObjectURL(blob);
    link.href = imageUrl;
    link.download = participation?.electionType === ELECTION_TYPES.class && isClassFinalResult(participation)
      ? `${safeTitle}.png`
      : `${safeTitle}_${participation?.grade || "미입력"}학년_${safeClassName}_결과.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(imageUrl), 1000);
  }, "image/png");
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function calculateCrc32(bytes) {
  let crc = 0xFFFFFFFF;

  bytes.forEach((byte) => {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xEDB88320 : 0);
    }
  });

  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function concatenateBytes(parts) {
  const length = parts.reduce((total, part) => total + part.length, 0);
  const result = new Uint8Array(length);
  let offset = 0;

  parts.forEach((part) => {
    result.set(part, offset);
    offset += part.length;
  });

  return result;
}

function createStoredZip(files) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let localOffset = 0;

  files.forEach(({ name, content }) => {
    const nameBytes = encoder.encode(name);
    const contentBytes = content instanceof Uint8Array
      ? content
      : content instanceof ArrayBuffer
        ? new Uint8Array(content)
        : encoder.encode(content);
    const crc = calculateCrc32(contentBytes);
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const localView = new DataView(localHeader.buffer);

    localView.setUint32(0, 0x04034B50, true);
    localView.setUint16(4, 20, true);
    localView.setUint16(6, 0x0800, true);
    localView.setUint16(8, 0, true);
    localView.setUint32(14, crc, true);
    localView.setUint32(18, contentBytes.length, true);
    localView.setUint32(22, contentBytes.length, true);
    localView.setUint16(26, nameBytes.length, true);
    localHeader.set(nameBytes, 30);
    localParts.push(localHeader, contentBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const centralView = new DataView(centralHeader.buffer);
    centralView.setUint32(0, 0x02014B50, true);
    centralView.setUint16(4, 20, true);
    centralView.setUint16(6, 20, true);
    centralView.setUint16(8, 0x0800, true);
    centralView.setUint16(10, 0, true);
    centralView.setUint32(16, crc, true);
    centralView.setUint32(20, contentBytes.length, true);
    centralView.setUint32(24, contentBytes.length, true);
    centralView.setUint16(28, nameBytes.length, true);
    centralView.setUint32(42, localOffset, true);
    centralHeader.set(nameBytes, 46);
    centralParts.push(centralHeader);

    localOffset += localHeader.length + contentBytes.length;
  });

  const centralDirectory = concatenateBytes(centralParts);
  const endRecord = new Uint8Array(22);
  const endView = new DataView(endRecord.buffer);
  endView.setUint32(0, 0x06054B50, true);
  endView.setUint16(8, files.length, true);
  endView.setUint16(10, files.length, true);
  endView.setUint32(12, centralDirectory.length, true);
  endView.setUint32(16, localOffset, true);

  return concatenateBytes([...localParts, centralDirectory, endRecord]);
}

function dataUrlToUint8Array(dataUrl) {
  const base64 = dataUrl.split(",")[1] || "";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function createExcelTextCell(reference, value, style = 2) {
  return `<c r="${reference}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
}

function createExcelNumberCell(reference, value, style = 2) {
  return `<c r="${reference}" s="${style}"><v>${Number(value)}</v></c>`;
}

function createOptionalExcelNumberCell(reference, value, style = 2) {
  return value === "" || value === null || typeof value === "undefined"
    ? createExcelTextCell(reference, "", style)
    : createExcelNumberCell(reference, value, style);
}

function downloadClassElectionResultsAsXlsx(participation, signatureInfo = null) {
  const results = getClassElectionResultsForExport(participation);
  const runoffs = getClassRunoffRounds(results);
  const runoffColumnCount = Math.max(runoffs.length, 1);
  const candidateRows = getClassElectionCandidateRows(results);
  const winnerName = getClassElectionWinnerName(results);
  const title = getClassElectionResultTitle(participation);
  const teacherName = signatureInfo?.teacherName || "";
  const signatureBytes = signatureInfo?.signatureCanvas
    ? dataUrlToUint8Array(signatureInfo.signatureCanvas.toDataURL("image/png"))
    : null;
  const abstainRow = {
    number: "",
    name: "기권표",
    preliminary: results.preliminary ? Number(results.preliminary.abstainVotes) || 0 : "",
    final: results.final ? Number(results.final.abstainVotes) || 0 : "",
    runoffs: Array.from({ length: runoffColumnCount }, (_, index) => (
      runoffs[index] ? Number(runoffs[index].abstainVotes) || 0 : ""
    ))
  };
  const vacancyRow = {
    number: "",
    name: "입후보자 없음",
    preliminary: "",
    final: "",
    runoffs: Array(runoffColumnCount).fill("")
  };
  const exportRows = participation?.vacantElection
    ? [vacancyRow]
    : [...candidateRows, abstainRow];
  const resultHeaders = [
    "예선투표 결과",
    "본투표 결과",
    ...Array.from({ length: runoffColumnCount }, (_, index) => `재투표${index + 1} 결과`)
  ];
  const winnerColumnIndex = resultHeaders.length + 3;
  const winnerColumn = getColumnName(winnerColumnIndex);
  const resultHeaderCells = resultHeaders.map((header, index) => (
    createExcelTextCell(`${getColumnName(index + 3)}7`, header, 1)
  )).join("");
  const rows = [
    `<row r="1" ht="34">${createExcelTextCell("A1", title, 1)}</row>`,
    `<row r="3">${createExcelTextCell("A3", "학년")}${createExcelNumberCell("B3", participation?.grade || 0)}${createExcelTextCell("C3", "반")}${createExcelTextCell("D3", formatClassName(participation?.classNumber || "미입력"))}${createExcelTextCell("E3", "담임성명:")}${createExcelTextCell("F3", teacherName)}</row>`,
    `<row r="4" ht="44">${createExcelTextCell("A4", "재적")}${createExcelNumberCell("B4", participation?.eligible || 0)}${createExcelTextCell("C4", "결석")}${createExcelNumberCell("D4", participation?.absent || 0)}${createExcelTextCell("E4", "서명:")}</row>`,
    `<row r="5" ht="44">${createExcelTextCell("A5", "실투표 참여인원")}${createExcelNumberCell("B5", participation?.participants || 0)}</row>`,
    `<row r="7">${createExcelTextCell("A7", "기호", 1)}${createExcelTextCell("B7", "후보자", 1)}${resultHeaderCells}${createExcelTextCell(`${winnerColumn}7`, "선거결과(회장)", 1)}</row>`
  ];

  exportRows.forEach((candidate, index) => {
    const rowNumber = index + 8;
    const symbol = candidate.number ? `기호 ${candidate.number}번` : "";
    const winnerResult = participation?.vacantElection
      ? "공석 처리"
      : candidate.name === winnerName
      ? participation?.unopposedElection ? "무투표 당선" : "회장"
      : "";
    const runoffCells = Array.from({ length: runoffColumnCount }, (_, runoffIndex) => (
      createOptionalExcelNumberCell(
        `${getColumnName(runoffIndex + 5)}${rowNumber}`,
        candidate.runoffs?.[runoffIndex] ?? ""
      )
    )).join("");
    rows.push(`<row r="${rowNumber}">${createExcelTextCell(`A${rowNumber}`, symbol)}${createExcelTextCell(`B${rowNumber}`, candidate.name)}${createOptionalExcelNumberCell(`C${rowNumber}`, candidate.preliminary)}${createOptionalExcelNumberCell(`D${rowNumber}`, candidate.final)}${runoffCells}${createExcelTextCell(`${winnerColumn}${rowNumber}`, winnerResult)}</row>`);
  });

  const lastRow = Math.max(exportRows.length + 7, 8);
  const sheetRelationship = signatureBytes
    ? `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/></Relationships>`
    : "";
  const drawingXml = signatureBytes
    ? `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><xdr:twoCellAnchor editAs="oneCell"><xdr:from><xdr:col>5</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>3</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>6</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>5</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="1" name="담임교사 서명"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:twoCellAnchor></xdr:wsDr>`
    : "";
  const drawingRelationship = signatureBytes
    ? `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/signature.png"/></Relationships>`
    : "";
  const worksheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
    <worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
      <dimension ref="A1:${winnerColumn}${lastRow}"/>
      <sheetViews><sheetView workbookViewId="0"><pane ySplit="7" topLeftCell="A8" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
      <cols><col min="1" max="1" width="15" customWidth="1"/><col min="2" max="2" width="28" customWidth="1"/><col min="3" max="${winnerColumnIndex - 1}" width="18" customWidth="1"/><col min="${winnerColumnIndex}" max="${winnerColumnIndex}" width="28" customWidth="1"/></cols>
      <sheetData>${rows.join("")}</sheetData>
      <mergeCells count="2"><mergeCell ref="A1:${winnerColumn}1"/><mergeCell ref="F4:F5"/></mergeCells>
      ${signatureBytes ? `<drawing r:id="rId1"/>` : ""}
    </worksheet>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
    <styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
      <fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Arial"/></font></fonts>
      <fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF25624D"/><bgColor indexed="64"/></patternFill></fill></fills>
      <borders count="2"><border/><border><left style="thin"><color rgb="FFD7DED9"/></left><right style="thin"><color rgb="FFD7DED9"/></right><top style="thin"><color rgb="FFD7DED9"/></top><bottom style="thin"><color rgb="FFD7DED9"/></bottom></border></borders>
      <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
      <cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyAlignment="1"><alignment vertical="center"/></xf><xf numFmtId="10" fontId="0" fillId="0" borderId="1" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf></cellXfs>
      <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
    </styleSheet>`;
  const files = [
    { name: "[Content_Types].xml", content: `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${signatureBytes ? `<Default Extension="png" ContentType="image/png"/><Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>` : ""}<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>` },
    { name: "_rels/.rels", content: `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
    { name: "xl/workbook.xml", content: `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="학급임원선거 결과" sheetId="1" r:id="rId1"/></sheets></workbook>` },
    { name: "xl/_rels/workbook.xml.rels", content: `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>` },
    { name: "xl/worksheets/sheet1.xml", content: worksheet },
    { name: "xl/styles.xml", content: styles }
  ];
  if (signatureBytes) {
    files.push(
      { name: "xl/worksheets/_rels/sheet1.xml.rels", content: sheetRelationship },
      { name: "xl/drawings/drawing1.xml", content: drawingXml },
      { name: "xl/drawings/_rels/drawing1.xml.rels", content: drawingRelationship },
      { name: "xl/media/signature.png", content: signatureBytes }
    );
  }
  const workbookBlob = new Blob([createStoredZip(files)], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  });
  const safeFileBase = getClassElectionResultFileBase(participation).replace(/[\\/:*?"<>|]/g, "_");
  const workbookUrl = URL.createObjectURL(workbookBlob);
  const link = document.createElement("a");

  link.href = workbookUrl;
  link.download = `${safeFileBase}.xlsx`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(workbookUrl), 1000);
}

function downloadResultsAsXlsx(classExcelMeta = null) {
  const participation = getParticipation();

  if (participation?.electionType === ELECTION_TYPES.class && isClassFinalResult(participation)) {
    downloadClassElectionResultsAsXlsx(participation, classExcelMeta);
    return;
  }

  const candidates = getActiveCandidates();
  const votes = getVotes();
  const voteTotal = Object.values(votes).reduce((sum, count) => sum + count, 0);
  const participantTotal = participation?.participants || 0;
  const title = participation?.electionTitle || "투표 결과";
  const isUnopposedElection = Boolean(participation?.unopposedElection);
  const rows = [
    `<row r="1" ht="34">${createExcelTextCell("A1", title, 1)}</row>`,
    `<row r="3">${createExcelTextCell("A3", "학년")}${createExcelNumberCell("B3", participation?.grade || 0)}${createExcelTextCell("C3", "반")}${createExcelTextCell("D3", formatClassName(participation?.classNumber || "미입력"))}</row>`,
    `<row r="4">${createExcelTextCell("A4", "재적")}${createExcelNumberCell("B4", participation?.eligible || 0)}${createExcelTextCell("C4", "결석")}${createExcelNumberCell("D4", participation?.absent || 0)}</row>`,
    `<row r="5">${createExcelTextCell("A5", "실투표 참여인원")}${createExcelNumberCell("B5", participantTotal)}</row>`,
    `<row r="7">${createExcelTextCell("A7", "기호", 1)}${createExcelTextCell("B7", "후보자", 1)}${createExcelTextCell("C7", "득표수", 1)}${createExcelTextCell("D7", "선거결과", 1)}</row>`
  ];

  candidates.forEach((candidate, index) => {
    const rowNumber = index + 8;
    const count = votes[candidate.key] || 0;
    const electionResult = isUnopposedElection && candidate.name === participation.unopposedWinner?.name
      ? "무투표 당선"
      : "";
    rows.push(`<row r="${rowNumber}">${createExcelTextCell(`A${rowNumber}`, `기호 ${candidate.number}번`)}${createExcelTextCell(`B${rowNumber}`, candidate.name)}${createExcelNumberCell(`C${rowNumber}`, count)}${createExcelTextCell(`D${rowNumber}`, electionResult)}</row>`);
  });

  const abstainRowNumber = candidates.length + 8;
  rows.push(`<row r="${abstainRowNumber}">${createExcelTextCell(`A${abstainRowNumber}`, "기권")}${createExcelTextCell(`B${abstainRowNumber}`, "기권")}${createExcelNumberCell(`C${abstainRowNumber}`, votes[ABSTAIN_KEY] || 0)}${createExcelTextCell(`D${abstainRowNumber}`, "")}</row>`);

  const lastRow = Math.max(candidates.length + 8, 8);
  const worksheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
    <worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
      <dimension ref="A1:D${lastRow}"/>
      <sheetViews><sheetView workbookViewId="0"><pane ySplit="7" topLeftCell="A8" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
      <cols><col min="1" max="1" width="15" customWidth="1"/><col min="2" max="2" width="28" customWidth="1"/><col min="3" max="4" width="18" customWidth="1"/></cols>
      <sheetData>${rows.join("")}</sheetData>
      <mergeCells count="1"><mergeCell ref="A1:D1"/></mergeCells>
    </worksheet>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
    <styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
      <fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Arial"/></font></fonts>
      <fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF25624D"/><bgColor indexed="64"/></patternFill></fill></fills>
      <borders count="2"><border/><border><left style="thin"><color rgb="FFD7DED9"/></left><right style="thin"><color rgb="FFD7DED9"/></right><top style="thin"><color rgb="FFD7DED9"/></top><bottom style="thin"><color rgb="FFD7DED9"/></bottom></border></borders>
      <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
      <cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyAlignment="1"><alignment vertical="center"/></xf><xf numFmtId="10" fontId="0" fillId="0" borderId="1" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf></cellXfs>
      <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
    </styleSheet>`;
  const files = [
    { name: "[Content_Types].xml", content: `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>` },
    { name: "_rels/.rels", content: `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
    { name: "xl/workbook.xml", content: `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="투표 결과" sheetId="1" r:id="rId1"/></sheets></workbook>` },
    { name: "xl/_rels/workbook.xml.rels", content: `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>` },
    { name: "xl/worksheets/sheet1.xml", content: worksheet },
    { name: "xl/styles.xml", content: styles }
  ];
  const workbookBytes = createStoredZip(files);
  const workbookBlob = new Blob([workbookBytes], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  });
  const safeTitle = title.replace(/[\\/:*?"<>|]/g, "_");
  const safeClassName = formatClassName(participation?.classNumber || "미입력").replace(/[\\/:*?"<>|]/g, "_");
  const workbookUrl = URL.createObjectURL(workbookBlob);
  const link = document.createElement("a");
  link.href = workbookUrl;
  link.download = `${safeTitle}_${participation?.grade || "미입력"}학년_${safeClassName}_결과.xlsx`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(workbookUrl), 1000);
}

function getColumnName(index) {
  let column = "";
  let number = index;

  while (number > 0) {
    const remainder = (number - 1) % 26;
    column = String.fromCharCode(65 + remainder) + column;
    number = Math.floor((number - 1) / 26);
  }

  return column;
}

function createWorksheetXml(rows) {
  const xmlRows = rows.map((row, rowIndex) => {
    const rowNumber = rowIndex + 1;
    const cells = row.map((cell, columnIndex) => {
      const reference = `${getColumnName(columnIndex + 1)}${rowNumber}`;
      const value = cell?.value ?? "";
      const style = cell?.style ?? (rowIndex === 0 ? 1 : 2);

      return typeof value === "number"
        ? createExcelNumberCell(reference, value, style)
        : createExcelTextCell(reference, String(value), style);
    }).join("");

    return `<row r="${rowNumber}">${cells}</row>`;
  }).join("");
  const columnCount = Math.max(...rows.map((row) => row.length), 1);
  const rowCount = Math.max(rows.length, 1);

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
    <worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
      <dimension ref="A1:${getColumnName(columnCount)}${rowCount}"/>
      <sheetData>${xmlRows}</sheetData>
    </worksheet>`;
}

function createWorkbookXlsxBlob(sheets) {
  const worksheetOverrides = sheets.map((sheet, index) => (
    `<Override PartName="/xl/worksheets/sheet${index + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
  )).join("");
  const workbookSheets = sheets.map((sheet, index) => (
    `<sheet name="${escapeXml(sheet.name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`
  )).join("");
  const workbookRelationships = sheets.map((sheet, index) => (
    `<Relationship Id="rId${index + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${index + 1}.xml"/>`
  )).join("") + `<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
    <styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
      <fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Arial"/></font></fonts>
      <fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF25624D"/><bgColor indexed="64"/></patternFill></fill></fills>
      <borders count="2"><border/><border><left style="thin"><color rgb="FFD7DED9"/></left><right style="thin"><color rgb="FFD7DED9"/></right><top style="thin"><color rgb="FFD7DED9"/></top><bottom style="thin"><color rgb="FFD7DED9"/></bottom></border></borders>
      <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
      <cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyAlignment="1"><alignment vertical="center"/></xf></cellXfs>
      <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
    </styleSheet>`;
  const files = [
    { name: "[Content_Types].xml", content: `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${worksheetOverrides}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>` },
    { name: "_rels/.rels", content: `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
    { name: "xl/workbook.xml", content: `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${workbookSheets}</sheets></workbook>` },
    { name: "xl/_rels/workbook.xml.rels", content: `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${workbookRelationships}</Relationships>` },
    { name: "xl/styles.xml", content: styles },
    ...sheets.map((sheet, index) => ({
      name: `xl/worksheets/sheet${index + 1}.xml`,
      content: createWorksheetXml(sheet.rows)
    }))
  ];

  return new Blob([createStoredZip(files)], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  });
}

function readZipEntries(arrayBuffer) {
  const view = new DataView(arrayBuffer);
  const entries = [];
  const eocdOffset = findEndOfCentralDirectory(view);

  if (eocdOffset < 0) {
    throw new Error("Invalid XLSX file");
  }

  const centralDirectoryOffset = view.getUint32(eocdOffset + 16, true);
  const centralDirectorySize = view.getUint32(eocdOffset + 12, true);
  let offset = centralDirectoryOffset;
  const endOffset = centralDirectoryOffset + centralDirectorySize;

  while (offset < endOffset && view.getUint32(offset, true) === 0x02014b50) {
    const compressionMethod = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const fileNameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const localHeaderOffset = view.getUint32(offset + 42, true);
    const nameBytes = new Uint8Array(arrayBuffer, offset + 46, fileNameLength);
    const name = new TextDecoder("utf-8").decode(nameBytes);
    const localNameLength = view.getUint16(localHeaderOffset + 26, true);
    const localExtraLength = view.getUint16(localHeaderOffset + 28, true);
    const dataOffset = localHeaderOffset + 30 + localNameLength + localExtraLength;

    entries.push({
      name,
      compressionMethod,
      bytes: new Uint8Array(arrayBuffer, dataOffset, compressedSize)
    });
    offset += 46 + fileNameLength + extraLength + commentLength;
  }

  return entries;
}

function findEndOfCentralDirectory(view) {
  for (let offset = view.byteLength - 22; offset >= 0; offset -= 1) {
    if (view.getUint32(offset, true) === 0x06054b50) {
      return offset;
    }
  }

  return -1;
}

async function inflateZipEntry(entry) {
  if (entry.compressionMethod === 0) {
    return new TextDecoder("utf-8").decode(entry.bytes);
  }

  if (entry.compressionMethod !== 8 || typeof DecompressionStream === "undefined") {
    throw new Error("지원하지 않는 엑셀 압축 방식입니다.");
  }

  try {
    const rawStream = new Blob([entry.bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new TextDecoder("utf-8").decode(await new Response(rawStream).arrayBuffer());
  } catch {
    const stream = new Blob([entry.bytes]).stream().pipeThrough(new DecompressionStream("deflate"));
    return new TextDecoder("utf-8").decode(await new Response(stream).arrayBuffer());
  }
}

function getColumnIndexFromCell(reference) {
  const letters = String(reference || "").match(/[A-Z]+/i)?.[0] || "A";

  return [...letters.toUpperCase()].reduce((index, letter) => (
    index * 26 + letter.charCodeAt(0) - 64
  ), 0) - 1;
}

function parseSharedStrings(xmlText) {
  if (!xmlText) {
    return [];
  }

  const xml = new DOMParser().parseFromString(xmlText, "application/xml");

  return [...xml.getElementsByTagName("si")].map((item) => (
    [...item.getElementsByTagName("t")]
      .map((textNode) => textNode.textContent || "")
      .join("")
  ));
}

function parseWorksheetRows(xmlText, sharedStrings = []) {
  const xml = new DOMParser().parseFromString(xmlText, "application/xml");
  const rows = [];

  [...xml.getElementsByTagName("row")].forEach((row) => {
    const values = [];
    const rowNumber = Number(row.getAttribute("r")) || rows.length + 1;

    [...row.getElementsByTagName("c")].forEach((cell) => {
      const columnIndex = getColumnIndexFromCell(cell.getAttribute("r"));
      const inlineText = cell.getElementsByTagName("t")[0]?.textContent;
      const numberText = cell.getElementsByTagName("v")[0]?.textContent;
      const cellType = cell.getAttribute("t");

      if (cellType === "s") {
        values[columnIndex] = sharedStrings[Number(numberText)] ?? "";
        return;
      }

      values[columnIndex] = inlineText ?? numberText ?? "";
    });

    rows[rowNumber - 1] = values;
  });

  return rows;
}

function getElectionGroup(result) {
  const title = result.title.replace(/\s/g, "");
  const isPresidentElection = title.includes("회장") && !title.includes("부회장");
  const isViceElection = title.includes("부회장");

  if (isPresidentElection) {
    return "president6";
  }

  if (isViceElection) {
    return "vice5";
  }

  return "unknown";
}

function createClassKey(grade, className) {
  const normalizedClassName = String(className || "미입력")
    .replace(/\s/g, "")
    .replace(`${grade}학년`, "")
    .replace(`${grade}-`, "")
    .replace(/반$/g, "");

  return `${grade}-${normalizedClassName || "미입력"}`;
}

async function readResultWorkbook(file) {
  const entries = readZipEntries(await file.arrayBuffer());
  const sheetEntry = entries.find((entry) => entry.name === "xl/worksheets/sheet1.xml");
  const sharedStringsEntry = entries.find((entry) => entry.name === "xl/sharedStrings.xml");

  if (!sheetEntry) {
    throw new Error("결과 시트를 찾을 수 없습니다.");
  }

  const sharedStrings = sharedStringsEntry
    ? parseSharedStrings(await inflateZipEntry(sharedStringsEntry))
    : [];
  const rows = parseWorksheetRows(await inflateZipEntry(sheetEntry), sharedStrings);
  const title = rows[0]?.[0] || file.name.replace(/\.xlsx$/i, "");
  const grade = Number(rows[2]?.[1]) || 0;
  const className = rows[2]?.[3] || "미입력";
  const enrolled = Number(rows[3]?.[1]) || 0;
  const absent = Number(rows[3]?.[3]) || 0;
  const participantTotal = Number(rows[4]?.[1]) || 0;
  const classLabel = grade && className !== "미입력"
    ? `${grade}-${String(className).replace(/반$/, "")}`
    : className;
  const classKey = createClassKey(grade, className);
  const headerIndex = rows.findIndex((row) => row?.[0] === "기호" && row?.[1] === "후보자");

  if (headerIndex < 0) {
    throw new Error("후보자 표를 찾을 수 없습니다.");
  }

  const candidateRows = rows.slice(headerIndex + 1)
    .filter((row) => row?.[0] || row?.[1])
    .map((row) => ({
      symbol: row[0] || "",
      name: row[1] || "",
      votes: Number(row[2]) || 0
    }));
  const result = {
    title,
    grade,
    className: classLabel,
    classKey,
    enrolled,
    absent,
    participantTotal,
    candidates: candidateRows.filter((row) => row.name && row.name !== "기권"),
    abstainVotes: candidateRows.find((row) => row.name === "기권")?.votes || 0
  };

  return {
    ...result,
    group: getElectionGroup(result)
  };
}

function createElectionSummaryRows(title, results, roleResolver) {
  const classNames = [...new Set(results.map((result) => result.className))].sort((a, b) => a.localeCompare(b, "ko"));
  const candidateMap = new Map();
  const invalidRecord = {
    name: "무효표",
    symbol: "무효표",
    total: 0,
    byClass: {}
  };

  results.forEach((result) => {
    result.candidates.forEach((candidate) => {
      const record = candidateMap.get(candidate.name) || {
        name: candidate.name,
        symbol: candidate.symbol,
        total: 0,
        byClass: {}
      };

      record.symbol = record.symbol || candidate.symbol;
      record.total += candidate.votes;
      record.byClass[result.className] = (record.byClass[result.className] || 0) + candidate.votes;
      candidateMap.set(candidate.name, record);
    });

    invalidRecord.total += result.abstainVotes;
    invalidRecord.byClass[result.className] = (invalidRecord.byClass[result.className] || 0) + result.abstainVotes;
  });

  const candidatesByRank = [...candidateMap.values()].sort((a, b) => b.total - a.total || getSymbolNumber(a.symbol) - getSymbolNumber(b.symbol));
  const candidates = [...candidateMap.values()].sort((a, b) => getSymbolNumber(a.symbol) - getSymbolNumber(b.symbol) || a.name.localeCompare(b.name, "ko"));
  const rows = [
    [{ value: title, style: 1 }],
    [
      { value: "순위", style: 1 },
      { value: "당선 구분", style: 1 },
      { value: "기호", style: 1 },
      { value: "후보자", style: 1 },
      ...classNames.map((className) => ({ value: className, style: 1 })),
      { value: "합계", style: 1 }
    ]
  ];

  candidates.forEach((candidate) => {
    const rank = candidatesByRank.findIndex((rankedCandidate) => rankedCandidate.name === candidate.name) + 1;
    rows.push([
      { value: rank },
      { value: roleResolver(rank) },
      { value: candidate.symbol },
      { value: candidate.name },
      ...classNames.map((className) => ({ value: candidate.byClass[className] || 0 })),
      { value: candidate.total }
    ]);
  });

  if (invalidRecord.total > 0) {
    rows.push([
      { value: "" },
      { value: "" },
      { value: invalidRecord.symbol },
      { value: invalidRecord.name },
      ...classNames.map((className) => ({ value: invalidRecord.byClass[className] || 0 })),
      { value: invalidRecord.total }
    ]);
  }

  const totalVotesByClass = classNames.map((className) => (
    candidates.reduce((sum, candidate) => sum + (candidate.byClass[className] || 0), 0)
      + (invalidRecord.byClass[className] || 0)
  ));
  rows.push([
    { value: "합계" },
    { value: "" },
    { value: "" },
    { value: "" },
    ...totalVotesByClass.map((total) => ({ value: total })),
    { value: candidates.reduce((sum, candidate) => sum + candidate.total, 0) + invalidRecord.total }
  ]);
  rows.push([]);
  rows.push(...createClassAttendanceRows(results, classNames));

  return rows;
}

function createClassAttendanceRows(results, classNames) {
  const labels = [
    ["재적", "enrolled"],
    ["결석", "absent"],
    ["투표참여", "participantTotal"]
  ];

  return labels.map(([label, key]) => {
    const valuesByClass = classNames.map((className) => {
      const result = results.find((item) => item.className === className);
      return Number(result?.[key]) || 0;
    });

    return [
      { value: label },
      { value: "" },
      { value: "" },
      { value: "" },
      ...valuesByClass.map((value) => ({ value })),
      { value: valuesByClass.reduce((sum, value) => sum + value, 0) }
    ];
  });
}

function createOverviewRows(groups) {
  const gradeNumbers = [...new Set([
    ...groups.president6,
    ...groups.vice5
  ].map((result) => Number(result.grade)).filter((grade) => grade >= 1 && grade <= 6))]
    .sort((a, b) => a - b);
  const rows = [
    [{ value: "전교임원선거", style: 1 }],
    [
      { value: "선거 분류", style: 1 },
      { value: "순서", style: 1 },
      { value: "후보명", style: 1 },
      ...gradeNumbers.map((grade) => ({ value: `${grade}학년`, style: 1 })),
      { value: "총계", style: 1 },
      { value: "당선결과", style: 1 }
    ]
  ];

  rows.push(...createOverviewCandidateRows("회장선거", groups.president6, gradeNumbers));
  rows.push(...createOverviewCandidateRows("부회장선거", groups.vice5, gradeNumbers));
  rows.push([]);
  rows.push(...createOverviewAttendanceRows([
    ...groups.president6,
    ...groups.vice5
  ], gradeNumbers));
  return rows;
}

function createOverviewAttendanceRows(results, gradeNumbers) {
  const uniqueClassResults = [...new Map(results.map((result) => [
    result.classKey,
    result
  ])).values()];
  const labels = [
    ["재적", "enrolled"],
    ["결석", "absent"],
    ["투표참여", "participantTotal"]
  ];

  return labels.map(([label, key]) => {
    const valuesByGrade = gradeNumbers.map((grade) => (
      uniqueClassResults
        .filter((result) => Number(result.grade) === grade)
        .reduce((sum, result) => sum + (Number(result[key]) || 0), 0)
    ));

    return [
      { value: "" },
      { value: "" },
      { value: label },
      ...valuesByGrade.map((value) => ({ value })),
      { value: valuesByGrade.reduce((sum, value) => sum + value, 0) },
      { value: "" }
    ];
  });
}

function getSymbolNumber(symbol) {
  return Number(String(symbol || "").match(/\d+/)?.[0]) || 999;
}

function createOverviewCandidateRows(electionType, results, gradeNumbers) {
  const candidateMap = new Map();
  const abstainRecord = {
    name: "기권",
    symbol: "기권",
    byGrade: {},
    total: 0,
    isAbstain: true
  };

  results.forEach((result) => {
    const grade = Number(result.grade) || 0;

    result.candidates.forEach((candidate) => {
      const record = candidateMap.get(candidate.name) || {
        name: candidate.name,
        symbol: candidate.symbol,
        byGrade: {},
        total: 0
      };

      record.symbol = record.symbol || candidate.symbol;
      if (grade >= 1 && grade <= 6) {
        record.byGrade[grade] = (record.byGrade[grade] || 0) + candidate.votes;
      }
      record.total += candidate.votes;
      candidateMap.set(candidate.name, record);
    });

    if (grade >= 1 && grade <= 6) {
      abstainRecord.byGrade[grade] = (abstainRecord.byGrade[grade] || 0) + result.abstainVotes;
    }
    abstainRecord.total += result.abstainVotes;
  });

  const candidates = [...candidateMap.values()]
    .sort((a, b) => getSymbolNumber(a.symbol) - getSymbolNumber(b.symbol) || a.name.localeCompare(b.name, "ko"))
    .map((candidate, index, sortedCandidates) => ({
      ...candidate,
      electedRole: getOverviewElectedRole(electionType, candidate, sortedCandidates)
    }));

  if (abstainRecord.total > 0) {
    candidates.push(abstainRecord);
  }

  const rows = candidates.map((candidate) => [
      { value: electionType },
      { value: candidate.symbol },
      { value: candidate.name },
      ...gradeNumbers.map((grade) => ({ value: candidate.byGrade[grade] || 0 })),
      { value: candidate.total },
      { value: candidate.electedRole || "" }
    ]);
  const subtotalByGrade = gradeNumbers.map((grade) => (
    candidates.reduce((sum, candidate) => sum + (candidate.byGrade[grade] || 0), 0)
  ));

  rows.push([
    { value: electionType },
    { value: "" },
    { value: "소계" },
    ...subtotalByGrade.map((total) => ({ value: total })),
    { value: candidates.reduce((sum, candidate) => sum + candidate.total, 0) },
    { value: "" }
  ]);

  return rows;
}

function getOverviewElectedRole(electionType, candidate, sortedCandidates) {
  const rankedCandidates = [...sortedCandidates].sort((a, b) => b.total - a.total || getSymbolNumber(a.symbol) - getSymbolNumber(b.symbol));
  const rank = rankedCandidates.findIndex((rankedCandidate) => rankedCandidate.name === candidate.name) + 1;

  if (electionType === "회장선거") {
    if (rank === 1) {
      return "전교회장";
    }

    if (rank === 2) {
      return "전교 부회장";
    }
  }

  if (electionType === "부회장선거" && rank === 1) {
    return "전교부회장";
  }

  return "";
}

async function organizeTotalStats(event) {
  const files = [...event.target.files];

  if (files.length === 0) {
    return;
  }

  try {
    const results = await Promise.all(files.map(async (file) => {
      try {
        return await readResultWorkbook(file);
      } catch (error) {
        throw new Error(`${file.name}: ${error.message || "읽을 수 없는 엑셀 파일입니다."}`);
      }
    }));
    const groups = {
      president6: results.filter((result) => result.group === "president6"),
      vice5: results.filter((result) => result.group === "vice5")
    };

    if (groups.president6.length === 0 || groups.vice5.length === 0) {
      alert("6학년 회장 선거와 5학년 부회장 선거 엑셀 파일을 모두 선택해 주세요.");
      return;
    }

    const sheets = [
      { name: "전체 통계", rows: createOverviewRows(groups) },
      {
        name: "6학년 회장선거",
        rows: createElectionSummaryRows("6학년 전교회장선거", groups.president6, (rank) => (
          rank === 1 ? "전교 회장" : rank === 2 ? "전교 부회장" : ""
        ))
      },
      {
        name: "5학년 부회장선거",
        rows: createElectionSummaryRows("5학년 전교부회장선거", groups.vice5, (rank) => (
          rank === 1 ? "5학년 부회장" : ""
        ))
      }
    ];
    const workbookBlob = createWorkbookXlsxBlob(sheets);
    const workbookUrl = URL.createObjectURL(workbookBlob);
    const link = document.createElement("a");

    link.href = workbookUrl;
    link.download = "전교임원선거_전체통계.xlsx";
    link.click();
    setTimeout(() => URL.revokeObjectURL(workbookUrl), 1000);
  } catch (error) {
    alert(`전체 통계를 정리할 수 없습니다.\n${error.message || "이 앱에서 저장한 엑셀 파일을 선택해 주세요."}`);
  } finally {
    statsExcelFiles.value = "";
  }
}

function displayTeacherPanel() {
  clearBroadcastTimers();
  electionTypePanel.hidden = true;
  setupPanel.hidden = true;
  classPreliminaryPanel.hidden = true;
  candidateSetupPanel.hidden = true;
  studentPanel.hidden = true;
  teacherPanel.hidden = false;
  broadcastPanel.hidden = true;
  teacherControls.hidden = false;
  teacherButton.hidden = false;
  broadcastButton.hidden = true;
  teacherButton.textContent = "투표화면 다시 보기";
  renderParticipation();
  renderResults();
  updateTeacherResultActions();
}

function showTeacherPanel() {
  if (!ensureVotingComplete() || !ensureTeacherUnlocked()) {
    return;
  }

  displayTeacherPanel();
}

function showBroadcastPanel() {
  if (!ensureVotingComplete() || !ensureTeacherUnlocked()) {
    return;
  }

  setupPanel.hidden = true;
  electionTypePanel.hidden = true;
  classPreliminaryPanel.hidden = true;
  candidateSetupPanel.hidden = true;
  studentPanel.hidden = true;
  teacherPanel.hidden = true;
  broadcastPanel.hidden = false;
  teacherControls.hidden = false;
  teacherButton.hidden = false;
  broadcastButton.hidden = true;
  teacherButton.textContent = "투표화면 다시 보기";
  prepareBroadcastSound();
  runBroadcastAnimation();
}

function handleTeacherButton() {
  if (!teacherPanel.hidden || !broadcastPanel.hidden) {
    showStudentPanel();
    return;
  }

  showTeacherPanel();
}

function handleBroadcastButton() {
  showBroadcastPanel();
}

function resetVotes() {
  const shouldReset = confirm("모든 투표 결과와 참여 인원 설정을 초기화할까요?");

  if (!shouldReset) {
    return;
  }

  clearElectionProgress();
  setupForm.reset();
  candidateSetupForm.reset();
  absentInput.value = "0";
  candidateInputCount = 10;
  updateParticipantPreview();
  renderCandidateInputs();
  setCandidateSetupLocked(false);
  showCandidateSetupMessage("", false);
  showSetupPanel();
}

function showElectionTypePanel() {
  clearBroadcastTimers();
  electionTypePanel.hidden = false;
  setupPanel.hidden = true;
  classPreliminaryPanel.hidden = true;
  candidateSetupPanel.hidden = true;
  studentPanel.hidden = true;
  teacherPanel.hidden = true;
  broadcastPanel.hidden = true;
  teacherControls.hidden = true;
  teacherButton.hidden = true;
  broadcastButton.hidden = true;
}

function startSchoolElection() {
  currentElectionType = ELECTION_TYPES.school;
  const participation = getParticipation();
  const participationType = participation?.electionType || ELECTION_TYPES.school;

  if (participation && participationType !== ELECTION_TYPES.school) {
    clearElectionProgress();
    showSetupPanel(ELECTION_TYPES.school);
    return;
  }

  if (participation && getActiveCandidates().length > 0) {
    showStudentPanel();
    return;
  }

  if (participation) {
    showCandidateSetupPanel();
    return;
  }

  showSetupPanel(ELECTION_TYPES.school);
}

function startClassElection() {
  currentElectionType = ELECTION_TYPES.class;
  clearElectionProgress();
  setupForm.reset();
  candidateSetupForm.reset();
  absentInput.value = "0";
  candidateInputCount = 10;
  updateParticipantPreview();
  renderCandidateInputs();
  setCandidateSetupLocked(false);
  showCandidateSetupMessage("", false);
  setupMessage.textContent = "";
  showSetupPanel(ELECTION_TYPES.class);
}

clearProgressOnReload();
setCandidateSetupMode(ELECTION_TYPES.school);
renderCandidateInputs();
setCandidateSetupLocked(false);
updateParticipantPreview();
showElectionTypePanel();

[eligibleInput, absentInput].forEach((input) => {
  input.addEventListener("input", updateParticipantPreview);
});

schoolElectionButton.addEventListener("click", startSchoolElection);
classElectionButton.addEventListener("click", startClassElection);
setupForm.addEventListener("submit", submitSetup);
classPreliminaryYesButton.addEventListener("click", openClassPreliminaryDialog);
classPreliminaryNoButton.addEventListener("click", skipClassPreliminary);
classPreliminaryDialogForm.addEventListener("submit", confirmClassPreliminarySettings);
cancelClassPreliminaryButton.addEventListener("click", () => classPreliminaryDialog.close());
candidateSetupForm.addEventListener("submit", submitCandidateSetup);
loadElectionSettingsButton.addEventListener("click", () => electionSettingsFile.click());
saveElectionSettingsButton.addEventListener("click", saveElectionSettings);
electionSettingsFile.addEventListener("change", loadElectionSettings);
addCandidateInputButton.addEventListener("click", addCandidateInput);
voteForm.addEventListener("submit", submitVote);
candidateList.addEventListener("pointerdown", rememberCandidateCheckedState);
candidateList.addEventListener("click", toggleSelectedCandidate);
candidateList.addEventListener("keydown", handleCandidateKeydown);
candidateList.addEventListener("change", handleCandidateChange);
teacherButton.addEventListener("click", handleTeacherButton);
broadcastButton.addEventListener("click", handleBroadcastButton);
backToSetupButton.addEventListener("click", resetToSetup);
candidateBackToSetupButton.addEventListener("click", resetToSetup);
saveExcelButton.addEventListener("click", handleSaveExcelButton);
setupOrganizeStatsButton.addEventListener("click", () => statsExcelFiles.click());
organizeStatsButton.addEventListener("click", () => statsExcelFiles.click());
statsExcelFiles.addEventListener("change", organizeTotalStats);
saveResultsButton.addEventListener("click", openSignatureDialog);
startFinalVoteButton.addEventListener("click", handleSpecialClassVoteButton);
signatureCanvas.addEventListener("pointerdown", startSignature);
signatureCanvas.addEventListener("pointermove", drawSignature);
signatureCanvas.addEventListener("pointerup", stopSignature);
signatureCanvas.addEventListener("pointercancel", stopSignature);
signatureCanvas.addEventListener("pointerleave", stopSignature);
clearSignatureButton.addEventListener("click", clearSignature);
cancelSignatureButton.addEventListener("click", cancelSignature);
completeSignatureButton.addEventListener("click", completeSignature);
excelSignatureCanvas.addEventListener("pointerdown", startExcelSignature);
excelSignatureCanvas.addEventListener("pointermove", drawExcelSignature);
excelSignatureCanvas.addEventListener("pointerup", stopExcelSignature);
excelSignatureCanvas.addEventListener("pointercancel", stopExcelSignature);
excelSignatureCanvas.addEventListener("pointerleave", stopExcelSignature);
clearExcelSignatureButton.addEventListener("click", clearExcelSignature);
cancelExcelSignatureButton.addEventListener("click", cancelExcelSignature);
completeExcelSignatureButton.addEventListener("click", completeExcelSignature);
resetVotesButton.addEventListener("click", resetVotes);
