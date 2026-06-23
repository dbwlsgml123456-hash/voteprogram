const VOTES_KEY = "schoolElectionVotes";
const PARTICIPATION_KEY = "schoolElectionParticipation";
const CANDIDATES_KEY = "schoolElectionCandidates";
const TEACHER_UNLOCK_KEY = "schoolElectionTeacherUnlocked";
const TEACHER_PASSWORD = "1234";

const setupPanel = document.getElementById("setupPanel");
const candidateSetupPanel = document.getElementById("candidateSetupPanel");
const studentPanel = document.getElementById("studentPanel");
const teacherPanel = document.getElementById("teacherPanel");
const setupForm = document.getElementById("setupForm");
const candidateSetupForm = document.getElementById("candidateSetupForm");
const electionTitleInput = document.getElementById("electionTitleInput");
const loadElectionSettingsButton = document.getElementById("loadElectionSettingsButton");
const saveElectionSettingsButton = document.getElementById("saveElectionSettingsButton");
const electionSettingsFile = document.getElementById("electionSettingsFile");
const candidateInputList = document.getElementById("candidateInputList");
const candidateSetupMessage = document.getElementById("candidateSetupMessage");
const candidateClassSummary = document.getElementById("candidateClassSummary");
const gradeInput = document.getElementById("gradeInput");
const classInput = document.getElementById("classInput");
const eligibleInput = document.getElementById("eligibleInput");
const absentInput = document.getElementById("absentInput");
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
const teacherButton = document.getElementById("teacherButton");
const backToSetupButton = document.getElementById("backToSetupButton");
const candidateBackToSetupButton = document.getElementById("candidateBackToSetupButton");
const saveExcelButton = document.getElementById("saveExcelButton");
const saveResultsButton = document.getElementById("saveResultsButton");
const resetVotesButton = document.getElementById("resetVotesButton");
const signatureDialog = document.getElementById("signatureDialog");
const signatureCanvas = document.getElementById("signatureCanvas");
const signatureMessage = document.getElementById("signatureMessage");
const clearSignatureButton = document.getElementById("clearSignatureButton");
const cancelSignatureButton = document.getElementById("cancelSignatureButton");
const completeSignatureButton = document.getElementById("completeSignatureButton");
const resultChart = document.getElementById("resultChart");
const totalVotes = document.getElementById("totalVotes");

const signatureContext = signatureCanvas.getContext("2d");
let isSigning = false;
let hasSignature = false;

function getInitialVotes() {
  return getCandidates().reduce((votes, candidate, index) => {
    votes[`candidate-${index + 1}`] = 0;
    return votes;
  }, {});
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

function getVoteTotal() {
  return Object.values(getVotes()).reduce((sum, count) => sum + count, 0);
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
  classSummary.textContent = `${participation.grade}학년 ${className} 전교 임원 선거`;
  candidateClassSummary.textContent = `${participation.grade}학년 ${className} 전교 임원 선거`;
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

function renderCandidateInputs() {
  candidateInputList.innerHTML = Array.from({ length: 10 }, (_, index) => `
    <label>
      <span>기호 ${index + 1}번</span>
      <input type="text" name="candidateName" maxlength="30" autocomplete="off" placeholder="후보자 이름">
    </label>
  `).join("");
}

function getCandidateNamesFromForm() {
  return [...candidateSetupForm.querySelectorAll("input[name='candidateName']")]
    .map((input) => input.value.trim())
    .filter(Boolean);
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

  if (candidates.length < 1) {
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
      && settings.candidates.length <= 10
      && settings.candidates.every((candidate) => (
        typeof candidate === "string"
        && candidate.trim().length > 0
        && candidate.trim().length <= 30
      ));

    if (!titleIsValid || !candidatesAreValid) {
      throw new Error("Invalid election settings");
    }

    electionTitleInput.value = settings.electionTitle.trim();
    renderCandidateInputs();
    const inputs = candidateSetupForm.querySelectorAll("input[name='candidateName']");
    settings.candidates.forEach((candidate, index) => {
      inputs[index].value = candidate.trim();
    });
    showCandidateSetupMessage("선거 설정 파일을 불러왔습니다.", false);
  } catch {
    showCandidateSetupMessage("올바른 선거 설정 파일이 아닙니다.");
  } finally {
    electionSettingsFile.value = "";
  }
}

function renderCandidates() {
  const candidates = getCandidates();

  candidateList.innerHTML = candidates.map((candidate, index) => `
    <label class="candidate-option">
      <input type="radio" name="candidate" value="candidate-${index + 1}" ${index === 0 ? "required" : ""}>
      <span class="candidate-name">기호 ${index + 1}번 ${escapeHtml(candidate)}</span>
    </label>
  `).join("");
}

function updateCandidateStamp() {
  candidateList.querySelectorAll(".candidate-option").forEach((option) => {
    const input = option.querySelector("input");
    option.classList.toggle("selected", input.checked);
  });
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

function showSetupPanel() {
  setupPanel.hidden = false;
  candidateSetupPanel.hidden = true;
  studentPanel.hidden = true;
  teacherPanel.hidden = true;
  teacherButton.hidden = true;
}

function resetToSetup() {
  const shouldReset = confirm("처음 화면으로 돌아가면 현재 참여 인원 설정과 투표 결과가 초기화됩니다. 돌아갈까요?");

  if (!shouldReset) {
    return;
  }

  saveVotes({});
  localStorage.removeItem(PARTICIPATION_KEY);
  localStorage.removeItem(CANDIDATES_KEY);
  setupForm.reset();
  candidateSetupForm.reset();
  absentInput.value = "0";
  updateParticipantPreview();
  renderCandidateInputs();
  showCandidateSetupMessage("", false);
  showSetupPanel();
}

function showCandidateSetupPanel() {
  renderParticipation();
  setupPanel.hidden = true;
  candidateSetupPanel.hidden = false;
  studentPanel.hidden = true;
  teacherPanel.hidden = true;
  teacherButton.hidden = true;
}

function showStudentPanel() {
  if (getCandidates().length === 0) {
    showCandidateSetupPanel();
    return;
  }

  renderParticipation();
  renderCandidates();
  teacherPanel.hidden = true;
  setupPanel.hidden = true;
  candidateSetupPanel.hidden = true;
  studentPanel.hidden = false;
  teacherButton.hidden = false;
  teacherButton.textContent = "교사용 결과 보기";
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

  setupMessage.textContent = "";
  saveParticipation({ grade, classNumber, eligible, absent, participants });
  localStorage.removeItem(CANDIDATES_KEY);
  saveVotes({});
  candidateSetupForm.reset();
  renderCandidateInputs();
  showCandidateSetupMessage("", false);
  showCandidateSetupPanel();
}

function submitCandidateSetup(event) {
  event.preventDefault();

  const electionTitle = electionTitleInput.value.trim();
  const candidates = getCandidateNamesFromForm();

  if (!electionTitle) {
    showCandidateSetupMessage("무엇에 관한 투표인지 제목을 입력해 주세요.");
    electionTitleInput.focus();
    return;
  }

  if (candidates.length < 1) {
    showCandidateSetupMessage("후보자를 1명 이상 입력해 주세요.");
    return;
  }

  const participation = getParticipation();

  showCandidateSetupMessage("", false);
  saveParticipation({ ...participation, electionTitle });
  saveCandidates(candidates);
  saveVotes(getInitialVotes());
  showStudentPanel();
}

function submitVote(event) {
  event.preventDefault();

  const formData = new FormData(voteForm);
  const selectedCandidate = formData.get("candidate");

  if (!selectedCandidate) {
    studentMessage.textContent = "후보자를 선택해 주세요.";
    return;
  }

  const votes = getVotes();
  const participation = getParticipation();
  const voteTotal = Object.values(votes).reduce((sum, count) => sum + count, 0);

  if (participation && voteTotal >= participation.participants) {
    studentMessage.textContent = "확정된 참여 인원의 투표가 모두 완료되었습니다.";
    updateStudentState();
    return;
  }

  votes[selectedCandidate] += 1;
  saveVotes(votes);

  voteForm.reset();
  updateCandidateStamp();
  updateStudentState();
}

function renderResults() {
  const participation = getParticipation();
  const candidates = getCandidates();
  const votes = getVotes();
  const voteValues = Object.values(votes);
  const voteTotal = voteValues.reduce((sum, count) => sum + count, 0);
  const participantTotal = participation?.participants || 0;

  totalVotes.textContent = voteTotal;
  teacherParticipantCount.textContent = `${participantTotal}명`;
  remainingVotes.textContent = Math.max(participantTotal - voteTotal, 0);

  resultChart.innerHTML = candidates.map((candidate, index) => {
    const count = votes[`candidate-${index + 1}`] || 0;
    const percent = voteTotal === 0 ? 0 : Math.round((count / voteTotal) * 100);

    return `
      <div class="result-row">
        <strong>기호 ${index + 1}번 ${escapeHtml(candidate)}</strong>
        <div class="bar-track" aria-hidden="true">
          <div class="bar-fill" style="width: ${percent}%"></div>
        </div>
        <span class="vote-count">${count}표</span>
      </div>
    `;
  }).join("");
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

function createResultsCanvas(signatureImage = null) {
  const participation = getParticipation();
  const candidates = getCandidates();
  const votes = getVotes();
  const voteTotal = Object.values(votes).reduce((sum, count) => sum + count, 0);
  const participantTotal = participation?.participants || 0;
  const title = participation?.electionTitle || "투표 결과";
  const width = 1200;
  const height = 430 + (candidates.length * 100);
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
    context.fillText("서명", 1130, 140);
    context.textAlign = "left";
  }

  context.fillStyle = "#53615b";
  context.font = '24px Arial, "Noto Sans KR", sans-serif';
  context.fillText(`${participation?.grade || "-"}학년 ${formatClassName(participation?.classNumber || "-")}`, 70, 126);

  const summaries = [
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

  candidates.forEach((candidate, index) => {
    const count = votes[`candidate-${index + 1}`] || 0;
    const percent = voteTotal === 0 ? 0 : Math.round((count / voteTotal) * 100);
    const y = 385 + (index * 100);

    context.fillStyle = "#1f302b";
    context.font = '700 22px Arial, "Noto Sans KR", sans-serif';
    context.fillText(`기호 ${index + 1}번 ${candidate}`, 70, y, 280);
    context.fillStyle = "#e7ece9";
    context.fillRect(370, y - 28, 650, 34);
    context.fillStyle = "#4b8f74";
    context.fillRect(370, y - 28, 650 * (percent / 100), 34);
    context.fillStyle = "#202124";
    context.font = '700 22px Arial, "Noto Sans KR", sans-serif';
    context.textAlign = "right";
    context.fillText(`${count}표 (${percent}%)`, 1130, y);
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

    const safeTitle = title.replace(/[\\/:*?"<>|]/g, "_");
    const safeClassName = formatClassName(participation?.classNumber || "미입력").replace(/[\\/:*?"<>|]/g, "_");
    const link = document.createElement("a");
    const imageUrl = URL.createObjectURL(blob);
    link.href = imageUrl;
    link.download = `${safeTitle}_${participation?.grade || "미입력"}학년_${safeClassName}_결과.png`;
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
    const contentBytes = encoder.encode(content);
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

function createExcelTextCell(reference, value, style = 2) {
  return `<c r="${reference}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
}

function createExcelNumberCell(reference, value, style = 2) {
  return `<c r="${reference}" s="${style}"><v>${Number(value)}</v></c>`;
}

function downloadResultsAsXlsx() {
  const participation = getParticipation();
  const candidates = getCandidates();
  const votes = getVotes();
  const voteTotal = Object.values(votes).reduce((sum, count) => sum + count, 0);
  const participantTotal = participation?.participants || 0;
  const title = participation?.electionTitle || "투표 결과";
  const rows = [
    `<row r="1" ht="34">${createExcelTextCell("A1", title, 1)}</row>`,
    `<row r="3">${createExcelTextCell("A3", "학년")}${createExcelNumberCell("B3", participation?.grade || 0)}${createExcelTextCell("C3", "반")}${createExcelTextCell("D3", formatClassName(participation?.classNumber || "미입력"))}</row>`,
    `<row r="4">${createExcelTextCell("A4", "확정 참여 인원")}${createExcelNumberCell("B4", participantTotal)}${createExcelTextCell("C4", "총 투표 수")}${createExcelNumberCell("D4", voteTotal)}</row>`,
    `<row r="5">${createExcelTextCell("A5", "남은 투표 수")}${createExcelNumberCell("B5", Math.max(participantTotal - voteTotal, 0))}</row>`,
    `<row r="7">${createExcelTextCell("A7", "기호", 1)}${createExcelTextCell("B7", "후보자", 1)}${createExcelTextCell("C7", "득표수", 1)}</row>`
  ];

  candidates.forEach((candidate, index) => {
    const rowNumber = index + 8;
    const count = votes[`candidate-${index + 1}`] || 0;
    rows.push(`<row r="${rowNumber}">${createExcelTextCell(`A${rowNumber}`, `기호 ${index + 1}번`)}${createExcelTextCell(`B${rowNumber}`, candidate)}${createExcelNumberCell(`C${rowNumber}`, count)}</row>`);
  });

  const lastRow = Math.max(candidates.length + 7, 7);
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

function showTeacherPanel() {
  if (sessionStorage.getItem(TEACHER_UNLOCK_KEY) !== "true") {
    const password = prompt("교사용 비밀번호를 입력하세요.");

    if (password !== TEACHER_PASSWORD) {
      alert("비밀번호가 올바르지 않습니다.");
      return;
    }

    sessionStorage.setItem(TEACHER_UNLOCK_KEY, "true");
  }

  setupPanel.hidden = true;
  candidateSetupPanel.hidden = true;
  studentPanel.hidden = true;
  teacherPanel.hidden = false;
  teacherButton.hidden = false;
  teacherButton.textContent = "투표화면 다시 보기";
  renderParticipation();
  renderResults();
}

function handleTeacherButton() {
  if (!teacherPanel.hidden) {
    showStudentPanel();
    return;
  }

  showTeacherPanel();
}

function resetVotes() {
  const shouldReset = confirm("모든 투표 결과와 참여 인원 설정을 초기화할까요?");

  if (!shouldReset) {
    return;
  }

  saveVotes({});
  localStorage.removeItem(PARTICIPATION_KEY);
  localStorage.removeItem(CANDIDATES_KEY);
  setupForm.reset();
  candidateSetupForm.reset();
  absentInput.value = "0";
  updateParticipantPreview();
  renderCandidateInputs();
  showCandidateSetupMessage("", false);
  showSetupPanel();
}

renderCandidateInputs();
updateParticipantPreview();

if (getParticipation() && getCandidates().length > 0) {
  showStudentPanel();
} else if (getParticipation()) {
  showCandidateSetupPanel();
} else {
  showSetupPanel();
}

[eligibleInput, absentInput].forEach((input) => {
  input.addEventListener("input", updateParticipantPreview);
});

setupForm.addEventListener("submit", submitSetup);
candidateSetupForm.addEventListener("submit", submitCandidateSetup);
loadElectionSettingsButton.addEventListener("click", () => electionSettingsFile.click());
saveElectionSettingsButton.addEventListener("click", saveElectionSettings);
electionSettingsFile.addEventListener("change", loadElectionSettings);
voteForm.addEventListener("submit", submitVote);
candidateList.addEventListener("change", updateCandidateStamp);
teacherButton.addEventListener("click", handleTeacherButton);
backToSetupButton.addEventListener("click", resetToSetup);
candidateBackToSetupButton.addEventListener("click", resetToSetup);
saveExcelButton.addEventListener("click", downloadResultsAsXlsx);
saveResultsButton.addEventListener("click", openSignatureDialog);
signatureCanvas.addEventListener("pointerdown", startSignature);
signatureCanvas.addEventListener("pointermove", drawSignature);
signatureCanvas.addEventListener("pointerup", stopSignature);
signatureCanvas.addEventListener("pointercancel", stopSignature);
signatureCanvas.addEventListener("pointerleave", stopSignature);
clearSignatureButton.addEventListener("click", clearSignature);
cancelSignatureButton.addEventListener("click", cancelSignature);
completeSignatureButton.addEventListener("click", completeSignature);
resetVotesButton.addEventListener("click", resetVotes);
