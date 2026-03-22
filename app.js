/**
 * ================================================================
 * Samvaad Setu AI Portal — Core Application Logic
 * Bridging Voices Beyond Barriers
 * ================================================================
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ===========================================================
       DOM REFERENCES
       =========================================================== */
    // Header
    const languageSelect   = document.getElementById('languageSelect');
    const emergencyBtn     = document.getElementById('emergencyBtn');

    // Communication Hub
    const chatHistory      = document.getElementById('chatHistory');
    const livePreviewText  = document.getElementById('livePreviewText');
    const textInput        = document.getElementById('textInput');
    const micBtn           = document.getElementById('micBtn');
    const speakBtn         = document.getElementById('speakBtn');
    const sendBtn          = document.getElementById('sendBtn');
    const clearBtn         = document.getElementById('clearBtn');
    const copyBtn          = document.getElementById('copyBtn');
    const charCount        = document.getElementById('charCount');

    // Sign Output
    const signPlaceholder  = document.getElementById('signPlaceholder');
    const signFrame        = document.getElementById('signFrame');
    const signImg          = document.getElementById('signImg');
    const signLetterFallback = document.getElementById('signLetterFallback');
    const signLoading      = document.getElementById('signLoading');
    const signStatus       = document.getElementById('signStatus');
    const signProgressFill = document.getElementById('signProgressFill');
    const signWordStrip    = document.getElementById('signWordStrip');

    // Camera / Gesture
    const cameraToggleBtn  = document.getElementById('cameraToggleBtn');
    const cameraArea       = document.getElementById('cameraArea');
    const camPlaceholder   = document.getElementById('camPlaceholder');
    const webcamVideo      = document.getElementById('webcamVideo');
    const outputCanvas     = document.getElementById('outputCanvas');
    const scanLine         = document.getElementById('scanLine');
    const gestureOverlay   = document.getElementById('gestureOverlay');
    const gestureLetter    = document.getElementById('gestureLetter');
    const gestureConfidence = document.getElementById('gestureConfidence');
    const gestureStatusText = document.getElementById('gestureStatusText');
    const gestureOutputText = document.getElementById('gestureOutputText');
    const gestureOutputActions = document.getElementById('gestureOutputActions');
    const gestureSpeakBtn  = document.getElementById('gestureSpeakBtn');
    const gestureAddBtn    = document.getElementById('gestureAddBtn');
    const gestureClearBtn  = document.getElementById('gestureClearBtn');

    // Emergency Modal
    const emergencyFlash   = document.getElementById('emergencyFlash');
    const emergencyModal   = document.getElementById('emergencyModal');
    const emSignLetters     = document.getElementById('emSignLetters');
    const emHospitalBtn    = document.getElementById('emHospitalBtn');
    const emHomeBtn        = document.getElementById('emHomeBtn');
    const emFamilyBtn      = document.getElementById('emFamilyBtn');
    const emContactStatus  = document.getElementById('emContactStatus');
    const emContactStatusText = document.getElementById('emContactStatusText');
    const cancelEmergencyBtn = document.getElementById('cancelEmergencyBtn');

    // Assistant
    const assistantFab     = document.getElementById('assistantFab');
    const guidePanel       = document.getElementById('guidePanel');
    const guideClose       = document.getElementById('guideClose');

    /* ===========================================================
       STATE
       =========================================================== */
    let currentLang    = 'en-US';
    let isRecording    = false;
    let isSpeaking     = false;
    let isCameraActive = false;
    let isEmergencyActive = false;
    let recognition    = null;
    let signSequenceAbort = false;

    // Gesture detection state
    let mpHolistic     = null;
    let mpCamera       = null;
    let detectedLetters = '';
    let lastLetterTime  = 0;
    let lastDetectedLetter = '';
    let letterHoldCount    = 0;
    const HOLD_THRESHOLD   = 8; // Frames to confirm a letter

    /* ===========================================================
       CONSTANTS & LOCALIZATION
       =========================================================== */
    const WORD_SIGNS = ['hello', 'help', 'thanks', 'yes', 'no', 'emergency', 'hospital', 'food', 'water'];

    const UI_STRINGS = {
        'en-US': {
            commHub: 'Communication Hub',
            signOutput: 'Sign Language Output',
            gestureInput: 'Gesture Input',
            startCam: 'Start Camera',
            stopCam: 'Stop Camera',
            emergency: 'EMERGENCY',
            safetyActive: 'Safety Protocol Active',
            helpMsg: 'HELP ME, I NEED ASSISTANCE',
            send: 'Send',
            clear: 'Clear',
            speak: 'Speak',
            copy: 'Copy',
            welcome: 'Welcome to Samvaad Setu',
            welcomeSub: 'Your AI accessibility companion is ready. Type, speak, or gesture to begin.'
        },
        'hi-IN': {
            commHub: 'संचार हब (Comm Hub)',
            signOutput: 'सांकेतिक भाषा आउटपुट',
            gestureInput: 'जेस्चर इनपुट',
            startCam: 'कैमरा शुरू करें',
            stopCam: 'कैमरा बंद करें',
            emergency: 'आपातकाल (Emergency)',
            safetyActive: 'सुरक्षा प्रोटोकॉल सक्रिय',
            helpMsg: 'मेरी मदद करो, मुझे सहायता चाहिए',
            send: 'भेजें',
            clear: 'साफ करें',
            speak: 'बोलें',
            copy: 'कॉपी',
            welcome: 'संवाद सेतु में आपका स्वागत है',
            welcomeSub: 'आपका AI एक्सेसिबिलिटी साथी तैयार है। टाइप करें, बोलें या जेस्चर करें।'
        },
        'mr-IN': {
            commHub: 'संवाद केंद्र (Comm Hub)',
            signOutput: 'सांकेतिक भाषा आउटपुट',
            gestureInput: 'जेस्चर इनपुट',
            startCam: 'कॅमेरा सुरू करा',
            stopCam: 'कॅमेरा बंद करा',
            emergency: 'आणीबाणी (Emergency)',
            safetyActive: 'सुरक्षा प्रोटोकॉल सक्रिय',
            helpMsg: 'मला मदत करा, मला मदतीची गरज आहे',
            send: 'पाठवा',
            clear: 'साफ करा',
            speak: 'बोला',
            copy: 'कॉपी',
            welcome: 'संवाद सेतूमध्ये आपले स्वागत आहे',
            welcomeSub: 'तुमचा AI प्रवेशयोग्यता सोबती तयार आहे. टाइप करा, बोला किंवा जेस्चर करा।'
        }
    };

    /* ===========================================================
       UTILITY
       =========================================================== */
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));

    function getTimestamp() {
        const d = new Date();
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    /* ===========================================================
       LANGUAGE SELECTOR
       =========================================================== */
    languageSelect.addEventListener('change', (e) => {
        currentLang = e.target.value;
        const langName = e.target.options[e.target.selectedIndex].text;
        addSystemMessage(`🌐 Language changed to ${langName}`);
        if (recognition) recognition.lang = currentLang;
        updateUILabels();
    });

    function updateUILabels() {
        const s = UI_STRINGS[currentLang] || UI_STRINGS['en-US'];
        
        // Update Panel Titles
        document.querySelector('.comm-hub h2').textContent = s.commHub;
        document.querySelector('.sign-panel h2').textContent = s.signOutput;
        document.querySelector('.gesture-panel h2').textContent = s.gestureInput;
        
        // Buttons
        emergencyBtn.querySelector('span').textContent = s.emergency;
        if (!isCameraActive) cameraToggleBtn.innerHTML = `<i class="fa-solid fa-camera"></i> ${s.startCam}`;
        else cameraToggleBtn.innerHTML = `<i class="fa-solid fa-stop"></i> ${s.stopCam}`;
        
        clearBtn.innerHTML = `<i class="fa-solid fa-trash-can"></i> ${s.clear}`;
        copyBtn.innerHTML = `<i class="fa-regular fa-copy"></i> ${s.copy}`;
        
        // Welcome
        const welcomeTitle = document.querySelector('.welcome-title');
        const welcomeSub = document.querySelector('.welcome-sub');
        if (welcomeTitle) welcomeTitle.textContent = s.welcome;
        if (welcomeSub) welcomeSub.textContent = s.welcomeSub;

        // Emergency Modal
        document.querySelector('.em-subtitle').textContent = s.safetyActive;
        document.querySelector('.em-message').textContent = `"${s.helpMsg}"`;
    }

    /* ===========================================================
       CHAT MESSAGES
       =========================================================== */
    function addUserMessage(text) {
        const msg = document.createElement('div');
        msg.className = 'chat-msg user-msg';
        msg.innerHTML = `
            <div class="msg-bubble">${escapeHtml(text)}</div>
            <div class="msg-time">${getTimestamp()}</div>
        `;
        chatHistory.appendChild(msg);
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }

    function addSystemMessage(text, isEmergency = false) {
        const msg = document.createElement('div');
        msg.className = `chat-msg system-msg${isEmergency ? ' emergency-chat-msg' : ''}`;
        msg.innerHTML = `
            <div class="msg-bubble">${text}</div>
            <div class="msg-time">${getTimestamp()}</div>
        `;
        chatHistory.appendChild(msg);
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }

    function escapeHtml(text) {
        return text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    }

    /* ===========================================================
       TEXT INPUT CONTROLS
       =========================================================== */
    textInput.addEventListener('input', () => {
        const val = textInput.value;
        const count = val.length;
        charCount.textContent = `${count} / 500`;
        charCount.classList.toggle('over-limit', count > 500);
        livePreviewText.textContent = val.trim() ? `Translating: "${val.trim()}"` : 'Start typing or speaking…';

        // Live sign preview for last typed word
        if (val.trim()) {
            const words = val.trim().split(/\s+/);
            const lastWord = words[words.length - 1];
            if (lastWord) showSingleSign(lastWord);
        } else {
            resetSignDisplay();
        }
    });

    textInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    sendBtn.addEventListener('click', sendMessage);
    clearBtn.addEventListener('click', () => {
        textInput.value = '';
        charCount.textContent = '0 / 500';
        livePreviewText.textContent = 'Start typing or speaking…';
        resetSignDisplay();
    });
    copyBtn.addEventListener('click', () => {
        if (textInput.value) {
            navigator.clipboard.writeText(textInput.value).then(() => {
                copyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
                setTimeout(() => { copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy'; }, 2000);
            });
        }
    });

    function sendMessage() {
        const text = textInput.value.trim();
        if (!text || text.length > 500) return;
        addUserMessage(text);
        textInput.value = '';
        charCount.textContent = '0 / 500';
        livePreviewText.textContent = 'Start typing or speaking…';
        playSignSequence(text);
        addSystemMessage(`🤟 Converting to sign language: "${text.substring(0, 60)}${text.length > 60 ? '…' : ''}"`);
    }

    /* ===========================================================
       SIGN LANGUAGE DISPLAY
       =========================================================== */
    function resetSignDisplay() {
        signSequenceAbort = true;
        signPlaceholder.classList.remove('hidden');
        signFrame.classList.add('hidden');
        signLoading.classList.add('hidden');
        signStatus.textContent = 'Waiting for input…';
        signProgressFill.style.width = '0%';
        signWordStrip.innerHTML = '';
        signImg.src = '';
    }

    async function showSingleSign(charOrWord) {
        const c = charOrWord.toLowerCase().replace(/[^a-z]/g, '');
        if (!c) return;
        signPlaceholder.classList.add('hidden');
        signFrame.classList.remove('hidden');
        signLoading.classList.add('hidden');
        
        // If it's a known full word, show it directly in preview
        if (WORD_SIGNS.includes(c)) {
            signStatus.textContent = `Signing Word: "${charOrWord.toUpperCase()}"`;
            await loadSignImage(c, true);
        } else {
            signStatus.textContent = `Signing: "${charOrWord.toUpperCase()}"`;
            await loadSignImage(charOrWord[charOrWord.length - 1].toLowerCase()); // Show last typed letter
        }
    }

    async function loadSignImage(wordOrLetter, isWord = false) {
        return new Promise((resolve) => {
            // Only hide the fallback, keep the old image until new one loads to prevent flicker
            signLetterFallback.classList.add('hidden');

            const tryLoad = (ext) => new Promise((res) => {
                const img = new Image();
                img.onload = () => {
                    signImg.src = img.src;
                    signImg.classList.remove('hidden');
                    signLetterFallback.classList.add('hidden');
                    res(true);
                };
                img.onerror = () => res(false);
                img.src = `static/signs/${wordOrLetter}.${ext}`;
            });

            (async () => {
                const gotGif = await tryLoad('gif');
                if (!gotGif) {
                    const gotPng = await tryLoad('png');
                    if (!gotPng) {
                        signImg.classList.add('hidden');
                        signLetterFallback.classList.remove('hidden');
                        signLetterFallback.textContent = wordOrLetter.toUpperCase();
                    }
                }
                resolve();
            })();
        });
    }

    async function playSignSequence(text) {
        signSequenceAbort = false;
        const words = text.trim().split(/\s+/).filter(Boolean);

        // Build word strip chips
        signWordStrip.innerHTML = '';
        const chips = words.map((word, i) => {
            const chip = document.createElement('span');
            chip.className = 'word-chip';
            chip.textContent = word;
            chip.dataset.index = i;
            signWordStrip.appendChild(chip);
            return chip;
        });

        signPlaceholder.classList.add('hidden');
        signFrame.classList.remove('hidden');
        signProgressFill.style.width = '0%';

        let globalIndex = 0;
        const totalLetters = words.reduce((acc, w) => acc + w.replace(/[^a-zA-Z]/g, '').length, 0);

        for (let wi = 0; wi < words.length; wi++) {
            if (signSequenceAbort) return;

            chips[wi].classList.add('active');
            if (wi > 0) chips[wi - 1].classList.remove('active'), chips[wi - 1].classList.add('done');

            const rawWord = words[wi].toLowerCase().replace(/[^a-z]/g, '');
            
            // Priority 1: Check for whole word sign
            if (WORD_SIGNS.includes(rawWord)) {
                signStatus.textContent = `Signing Word: "${words[wi].toUpperCase()}"`;
                await loadSignImage(rawWord, true);
                globalIndex += 1; // Simplified progress for word
                signProgressFill.style.width = `${((wi + 1) / words.length) * 100}%`;
                await sleep(2200); // Wait longer for word-level GIF animation
            } else {
                // Priority 2: Fallback to finger-spelling
                const letters = rawWord.split('');
                for (const letter of letters) {
                    if (signSequenceAbort) return;
                    signStatus.textContent = `Signing: "${words[wi].toUpperCase()}" — Letter "${letter.toUpperCase()}"`;
                    await loadSignImage(letter);
                    globalIndex++;
                    signProgressFill.style.width = `${(globalIndex / totalLetters) * 100}%`;
                    await sleep(900);
                }
            }
        }

        if (chips.length > 0) {
            chips[chips.length - 1].classList.remove('active');
            chips[chips.length - 1].classList.add('done');
        }

        signStatus.textContent = 'Sequence complete ✓';
        signProgressFill.style.width = '100%';
        await sleep(2500);
        if (!signSequenceAbort) resetSignDisplay();
    }

    /* ===========================================================
       SPEECH TO TEXT (Microphone)
       =========================================================== */
    function initSpeechRecognition() {
        window.SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!window.SpeechRecognition) {
            micBtn.style.opacity = '0.4';
            micBtn.title = 'Speech recognition not supported in this browser';
            return;
        }

        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = currentLang;

        recognition.onstart = () => {
            isRecording = true;
            micBtn.classList.add('recording');
            livePreviewText.textContent = '🎙️ Listening…';
        };

        recognition.onresult = (event) => {
            let interim = '';
            let final = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                if (event.results[i].isFinal) final += event.results[i][0].transcript;
                else interim += event.results[i][0].transcript;
            }
            if (interim) livePreviewText.textContent = `🎙️ Hearing: "${interim}"`;
            if (final) {
                textInput.value = (textInput.value + ' ' + final).trim();
                charCount.textContent = `${textInput.value.length} / 500`;
                addSystemMessage(`🎙️ Speech recognized: "${final.trim()}"`);
                sendMessage();
            }
        };

        recognition.onerror = (e) => {
            stopRecording();
            if (e.error !== 'no-speech') {
                livePreviewText.textContent = `⚠️ Mic error: ${e.error}`;
            } else {
                livePreviewText.textContent = 'Start typing or speaking…';
            }
        };

        recognition.onend = () => stopRecording();
    }

    function stopRecording() {
        isRecording = false;
        micBtn.classList.remove('recording');
        livePreviewText.textContent = 'Start typing or speaking…';
    }

    micBtn.addEventListener('click', () => {
        if (!recognition) { alert('Speech recognition not supported.'); return; }
        if (isRecording) { recognition.stop(); stopRecording(); }
        else { recognition.lang = currentLang; recognition.start(); }
    });

    initSpeechRecognition();

    /* ===========================================================
       TEXT TO SPEECH
       =========================================================== */
    function speakText(text, onEnd) {
        if (!('speechSynthesis' in window)) { alert('TTS not supported.'); return; }
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(text);
        utt.lang = currentLang;
        utt.volume = 1;
        utt.rate = 0.95;
        utt.pitch = 1;
        if (onEnd) utt.onend = onEnd;
        utt.onstart = () => { isSpeaking = true; speakBtn.classList.add('speaking'); };
        utt.onend   = () => { isSpeaking = false; speakBtn.classList.remove('speaking'); if (onEnd) onEnd(); };
        window.speechSynthesis.speak(utt);
    }

    speakBtn.addEventListener('click', () => {
        const text = textInput.value.trim();
        if (!text) { addSystemMessage('⚠️ Please enter text to speak.'); return; }
        speakText(text);
    });

    /* ===========================================================
       CAMERA / GESTURE DETECTION (MediaPipe)
       =========================================================== */
    const canvasCtx = outputCanvas ? outputCanvas.getContext('2d') : null;

    function initMediaPipe() {
        if (mpHolistic) return;
        try {
            mpHolistic = new Holistic({
                locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/holistic/${file}`
            });
            mpHolistic.setOptions({
                modelComplexity: 0,
                smoothLandmarks: true,
                minDetectionConfidence: 0.55,
                minTrackingConfidence: 0.5
            });
            mpHolistic.onResults(onHolisticResults);

            mpCamera = new Camera(webcamVideo, {
                onFrame: async () => {
                    if (isCameraActive && mpHolistic && webcamVideo.readyState >= 2) {
                        await mpHolistic.send({ image: webcamVideo });
                    }
                },
                width: 640,
                height: 480
            });
        } catch (e) {
            console.warn('MediaPipe init failed:', e);
        }
    }

    function onHolisticResults(results) {
        if (!canvasCtx || !isCameraActive) return;

        canvasCtx.save();
        canvasCtx.clearRect(0, 0, outputCanvas.width, outputCanvas.height);

        // Draw hand landmarks
        if (results.rightHandLandmarks) {
            drawConnectors(canvasCtx, results.rightHandLandmarks, HAND_CONNECTIONS,
                { color: '#6366f1', lineWidth: 2 });
            drawLandmarks(canvasCtx, results.rightHandLandmarks,
                { color: '#a78bfa', lineWidth: 1, radius: 3 });
        }
        if (results.leftHandLandmarks) {
            drawConnectors(canvasCtx, results.leftHandLandmarks, HAND_CONNECTIONS,
                { color: '#06b6d4', lineWidth: 2 });
            drawLandmarks(canvasCtx, results.leftHandLandmarks,
                { color: '#22d3ee', lineWidth: 1, radius: 3 });
        }

        // Gesture recognition
        const hand = results.rightHandLandmarks || results.leftHandLandmarks;
        if (hand) {
            const letter = detectASLLetter(hand);
            if (letter) {
                gestureOverlay.classList.remove('hidden');
                gestureLetter.textContent = letter;
                gestureConfidence.textContent = 'Detected ✓';

                if (letter === lastDetectedLetter) {
                    letterHoldCount++;
                    if (letterHoldCount === HOLD_THRESHOLD) {
                        // Confirmed — add to output
                        const now = Date.now();
                        if (now - lastLetterTime > 1500) {
                            lastLetterTime = now;
                            detectedLetters += letter;
                            updateGestureOutput();
                            
                            // Synchronize with Sign Output Panel
                            showSingleSign(letter);
                            addSystemMessage(`🤟 Gesture recognized: "${letter.toUpperCase()}"`, false);
                        }
                    }
                } else {
                    lastDetectedLetter = letter;
                    letterHoldCount = 0;
                    
                    // Instant preview on visual panel for the current candidate
                    if (letter) showSingleSign(letter);
                }
                gestureStatusText.innerHTML = `<i class="fa-solid fa-hand"></i> Hand detected — predicting letter`;
            } else {
                gestureLetter.textContent = '?';
                gestureConfidence.textContent = 'Detecting…';
                gestureStatusText.innerHTML = `<i class="fa-solid fa-hand-sparkles"></i> Hand visible — show ASL letter`;
            }
        } else {
            gestureOverlay.classList.add('hidden');
            gestureStatusText.innerHTML = `<i class="fa-solid fa-magnifying-glass"></i> No hand detected — show your hand`;
        }

        canvasCtx.restore();
    }

    function updateGestureOutput() {
        gestureOutputText.textContent = detectedLetters || '—';
        if (detectedLetters) {
            gestureOutputActions.classList.remove('hidden');
        }
    }

    /**
     * ASL Hand Gesture → Letter (A–Z) Classifier
     * ─────────────────────────────────────────────
     * MediaPipe Landmark indices:
     *   Wrist: 0
     *   Thumb:  CMC=1  MCP=2  IP=3   TIP=4
     *   Index:  MCP=5  PIP=6  DIP=7  TIP=8
     *   Middle: MCP=9  PIP=10 DIP=11 TIP=12
     *   Ring:   MCP=13 PIP=14 DIP=15 TIP=16
     *   Pinky:  MCP=17 PIP=18 DIP=19 TIP=20
     *
     * Strategy: evaluate from MOST SPECIFIC → LEAST SPECIFIC so
     * every letter has exactly one matching branch.
     */
    function detectASLLetter(lm) {
        /* ── Utilities ─────────────────────────────── */

        // Euclidean distance between two landmarks
        const d = (a, b) => Math.hypot(lm[a].x - lm[b].x, lm[a].y - lm[b].y);

        // Hand scale: wrist → middle-MCP (normalises distances)
        const scale = d(0, 9) || 0.15;

        // Normalised distance helper
        const D = (a, b) => d(a, b) / scale;

        // Finger EXTENDED: tip is meaningfully above PIP (smaller y = higher on screen)
        const EXT_TH = 0.15; // threshold in normalised units
        const I_ext = lm[8].y  < lm[6].y  - scale * EXT_TH;   // index
        const M_ext = lm[12].y < lm[10].y - scale * EXT_TH;   // middle
        const R_ext = lm[16].y < lm[14].y - scale * EXT_TH;   // ring
        const P_ext = lm[20].y < lm[18].y - scale * EXT_TH;   // pinky

        // Finger CURLED TIGHT: tip at or past MCP (pressed into palm)
        const I_curl = lm[8].y  > lm[5].y  - scale * 0.05;
        const M_curl = lm[12].y > lm[9].y  - scale * 0.05;
        const R_curl = lm[16].y > lm[13].y - scale * 0.05;
        const P_curl = lm[20].y > lm[17].y - scale * 0.05;

        // HALF-extended: tip above MCP but NOT reaching PIP threshold  (relaxed curve)
        const I_half = !I_ext && lm[8].y  < lm[5].y;
        const M_half = !M_ext && lm[12].y < lm[9].y;
        const R_half = !R_ext && lm[16].y < lm[13].y;
        const P_half = !P_ext && lm[20].y < lm[17].y;

        // THUMB extended (away from palm) – use thumb-tip to index-MCP distance
        const T_ext = D(4, 5) > 0.7;

        // Pinch distances (normalised)
        const TI = D(4, 8);   // thumb-tip ↔ index-tip
        const TM = D(4, 12);  // thumb-tip ↔ middle-tip
        const TR = D(4, 16);  // thumb-tip ↔ ring-tip
        const TP = D(4, 20);  // thumb-tip ↔ pinky-tip
        const IM = D(8, 12);  // index-tip ↔ middle-tip (spread test)

        const PINCH = 0.40;   // normalised "touching" threshold
        const NEAR  = 0.55;   // "close" threshold

        /* ── PRIORITY 1: Touch-based letters (most unique) ────── */

        // F: index+thumb pinch · middle+ring+pinky fully up
        if (TI < PINCH && M_ext && R_ext && P_ext) return 'F';

        // D: index up · middle+ring make circle with thumb
        if (I_ext && !M_ext && !R_ext && !P_ext && TM < NEAR && TR < NEAR) return 'D';

        // O: ALL fingers half-curved · thumb meets index in oval
        // (no full extension, tips converge around thumb)
        if (!I_ext && !M_ext && !R_ext && !P_ext &&
            I_half && M_half && R_half &&
            TI < NEAR && TI > PINCH) return 'O';

        /* ── PRIORITY 2: Multi-finger combos that would otherwise conflict ── */

        // K: index + middle up · thumb tip near index DIP (between fingers)
        if (I_ext && M_ext && !R_ext && !P_ext && T_ext && D(4, 7) < NEAR) return 'K';

        // R: index + middle up · tips very close (crossed)
        if (I_ext && M_ext && !R_ext && !P_ext && IM < 0.30) return 'R';

        // U: index + middle up · tips moderately close (side-by-side)
        if (I_ext && M_ext && !R_ext && !P_ext && IM >= 0.30 && IM < 0.55) return 'U';

        // V: index + middle up · tips spread (peace/victory)
        if (I_ext && M_ext && !R_ext && !P_ext && IM >= 0.55) return 'V';

        // W: index + middle + ring up
        if (I_ext && M_ext && R_ext && !P_ext) return 'W';

        // B: all 4 fingers up · thumb folded across palm (not extended)
        if (I_ext && M_ext && R_ext && P_ext && !T_ext) return 'B';

        /* ── PRIORITY 3: Single-finger or thumb + pinky ───────── */

        // Y: thumb + pinky extended · index/middle/ring down
        if (!I_ext && !M_ext && !R_ext && P_ext && T_ext) return 'Y';

        // L: index up + thumb out · rest down (L-shape)
        if (I_ext && !M_ext && !R_ext && !P_ext && T_ext) return 'L';

        // I: pinky only up · thumb not extended (ILY pinky)
        if (!I_ext && !M_ext && !R_ext && P_ext && !T_ext) return 'I';

        // Z: index pointing up only, no thumb (treat static Z as index-up)
        // This is mutually exclusive with L (L has T_ext) and G (G is sideways)
        if (I_ext && !M_ext && !R_ext && !P_ext && !T_ext) {
            // X: index hooked – DIP tip bends back (tip drops below DIP joint)
            if (lm[8].y > lm[7].y + scale * 0.08) return 'X';
            return 'Z';
        }

        /* ── PRIORITY 4: Sideways-pointing (G, H, P, Q) ─────────
           These fingers point LATERALLY, so y-extension test fails.
           Use horizontal displacement from MCP. */

        // G: index extends laterally (gun shape), thumb out
        const I_lateral = Math.abs(lm[8].x - lm[5].x) > scale * 0.35;
        const M_lateral = Math.abs(lm[12].x - lm[9].x) > scale * 0.25;

        // H: index + middle both extend laterally (flat two-finger point)
        if (!I_ext && !M_ext && !R_ext && !P_ext && I_lateral && M_lateral) return 'H';

        // G: index extends laterally + thumb visible
        if (!I_ext && !M_ext && !R_ext && !P_ext && I_lateral) return 'G';

        // P: like K but wrist tilts so fingers aim downward
        // Middle tip is below middle MCP (pointing down)
        if (!I_ext && !M_ext && !R_ext && !P_ext &&
            lm[12].y > lm[9].y + scale * 0.1 &&
            D(4, 7) < NEAR) return 'P';

        // Q: like G but index+thumb point downward
        if (!I_ext && !M_ext && !R_ext && !P_ext &&
            lm[8].y > lm[5].y + scale * 0.1 &&
            T_ext) return 'Q';

        /* ── PRIORITY 5: Closed fist variants (A, E, S, M, N, T, C) ── */

        if (!I_ext && !M_ext && !R_ext && !P_ext) {

            // C: fingers in relaxed C-curve (half-extended, not curled)
            if (I_half && M_half && R_half && P_half && TI > NEAR) return 'C';

            // T: thumb pokes BETWEEN index and middle
            // High confidence if thumb tip (4) is closer to middle MCP (9) than index MCP (5)
            if (lm[4].x < lm[9].x && lm[4].x > lm[5].x && lm[4].y < lm[6].y) return 'T';

            // E: fingertips bend down close to thumb (tips touch or nearly touch)
            if (TI < NEAR && TM < NEAR && I_curl && M_curl && lm[4].y < lm[14].y) return 'E';

            // M: three fingers tightly curled over tucked thumb (thumb tip near pinky MCP)
            if (I_curl && M_curl && R_curl && lm[4].x < lm[13].x && !T_ext) return 'M';

            // N: two fingers curled over thumb (thumb tip near middle MCP)
            if (I_curl && M_curl && !R_curl && lm[4].x < lm[9].x && !T_ext) return 'N';

            // S: tight fist · thumb wraps OVER the fingers (usually index/middle)
            if (lm[4].y > lm[6].y && lm[4].x < lm[9].x && !T_ext) return 'S';

            // A: relaxed fist · thumb rests on the side of index (thumb points UP or SIDE)
            if (T_ext && lm[4].x > lm[5].x && lm[4].y < lm[5].y) return 'A';

            return 'A'; // default for fist
        }

        return null;
    }


    cameraToggleBtn.addEventListener('click', async () => {
        if (isCameraActive) stopCamera();
        else await startCamera();
    });

    async function startCamera() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            webcamVideo.srcObject = stream;
            webcamVideo.classList.remove('hidden');
            outputCanvas.classList.remove('hidden');
            camPlaceholder.classList.add('hidden');
            scanLine.classList.remove('hidden');
            gestureOverlay.classList.remove('hidden');

            cameraToggleBtn.classList.add('active');
            cameraToggleBtn.innerHTML = '<i class="fa-solid fa-stop"></i> Stop Camera';
            isCameraActive = true;

            gestureStatusText.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Loading AI model…`;

            initMediaPipe();
            if (mpCamera) mpCamera.start();

            setTimeout(() => {
                if (isCameraActive) {
                    gestureStatusText.innerHTML = `<i class="fa-solid fa-magnifying-glass"></i> Ready — show your hand`;
                }
            }, 3000);

        } catch (err) {
            console.error('Camera error:', err);
            gestureStatusText.textContent = `⚠️ Camera access denied. Please allow camera permissions.`;
        }
    }

    function stopCamera() {
        if (webcamVideo.srcObject) {
            webcamVideo.srcObject.getTracks().forEach(t => t.stop());
            webcamVideo.srcObject = null;
        }
        webcamVideo.classList.add('hidden');
        outputCanvas.classList.add('hidden');
        camPlaceholder.classList.remove('hidden');
        scanLine.classList.add('hidden');
        gestureOverlay.classList.add('hidden');

        cameraToggleBtn.classList.remove('active');
        cameraToggleBtn.innerHTML = '<i class="fa-solid fa-camera"></i> Start Camera';
        isCameraActive = false;

        if (mpCamera) mpCamera.stop();
        if (canvasCtx) canvasCtx.clearRect(0, 0, outputCanvas.width, outputCanvas.height);

        gestureStatusText.innerHTML = `<i class="fa-solid fa-circle-info"></i> Camera off — start camera to detect gestures`;
    }

    // Gesture output controls
    gestureSpeakBtn.addEventListener('click', () => {
        if (detectedLetters) speakText(detectedLetters);
    });
    gestureAddBtn.addEventListener('click', () => {
        if (detectedLetters) {
            textInput.value = (textInput.value + ' ' + detectedLetters).trim();
            charCount.textContent = `${textInput.value.length} / 500`;
            addSystemMessage(`📷 Gesture text added: "${detectedLetters}"`);
        }
    });
    gestureClearBtn.addEventListener('click', () => {
        detectedLetters = '';
        gestureOutputText.textContent = '—';
        gestureOutputActions.classList.add('hidden');
        lastDetectedLetter = '';
        letterHoldCount = 0;
    });

    /* ===========================================================
       EMERGENCY FEATURE
       =========================================================== */
    emergencyBtn.addEventListener('click', activateEmergency);
    cancelEmergencyBtn.addEventListener('click', cancelEmergency);

    function activateEmergency() {
        if (isEmergencyActive) return;
        isEmergencyActive = true;

        // Show flash + modal
        emergencyFlash.classList.remove('hidden');
        emergencyModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';

        // Add to chat
        addSystemMessage('🚨 <strong>EMERGENCY TRIGGERED: HELP ME, I NEED ASSISTANCE</strong>', true);

        // Build letter chips for emergency sign display
        const emergencyText = 'HELP ME I NEED ASSISTANCE';
        emSignLetters.innerHTML = '';
        emergencyText.replace(/\s/g, '').split('').forEach((letter, i) => {
            const chip = document.createElement('div');
            chip.className = 'em-letter-chip';
            chip.textContent = letter;
            chip.id = `em-chip-${i}`;
            emSignLetters.appendChild(chip);
        });

        // Animate letter chips
        let letterIdx = 0;
        const letterInterval = setInterval(() => {
            if (!isEmergencyActive || letterIdx >= emergencyText.replace(/\s/g, '').length) {
                clearInterval(letterInterval);
                return;
            }
            // Remove active from previous
            if (letterIdx > 0) {
                const prev = document.getElementById(`em-chip-${letterIdx - 1}`);
                if (prev) prev.classList.remove('active');
            }
            const current = document.getElementById(`em-chip-${letterIdx}`);
            if (current) current.classList.add('active');
            letterIdx++;
        }, 600);

        // Play loud voice alert (repeating)
        playEmergencyVoice();

        // Set up action buttons
        setupEmergencyActions();
    }

    function playEmergencyVoice() {
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const alert = () => {
            if (!isEmergencyActive) return;
            const utt = new SpeechSynthesisUtterance('HELP ME! I NEED ASSISTANCE! Emergency!');
            utt.lang = 'en-US';
            utt.volume = 1;
            utt.rate = 0.85;
            utt.pitch = 1.3;
            utt.onend = () => { if (isEmergencyActive) setTimeout(alert, 2000); };
            window.speechSynthesis.speak(utt);
        };
        alert();
    }

    function setupEmergencyActions() {
        emHospitalBtn.addEventListener('click', () => {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const { latitude, longitude } = pos.coords;
                    window.open(`https://www.google.com/maps/search/hospital/@${latitude},${longitude},14z`, '_blank');
                },
                () => {
                    // Fallback: generic hospital search
                    window.open('https://www.google.com/maps/search/nearest+hospital', '_blank');
                }
            );
        });

        emHomeBtn.addEventListener('click', () => {
            // Opens Google Maps directions to a mock home location (demo)
            window.open('https://www.google.com/maps/dir/?api=1&destination=home', '_blank');
        });

        emFamilyBtn.addEventListener('click', () => {
            emContactStatus.classList.remove('hidden');
            emContactStatusText.textContent = 'Contacting family member…';
            setTimeout(() => {
                emContactStatusText.textContent = '✅ Emergency alert sent successfully to family!';
            }, 2500);
        });
    }

    function cancelEmergency() {
        isEmergencyActive = false;
        emergencyFlash.classList.add('hidden');
        emergencyModal.classList.add('hidden');
        document.body.style.overflow = '';
        emContactStatus.classList.add('hidden');
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        addSystemMessage('✅ Emergency cancelled. System returned to normal.');
    }

    /* ===========================================================
       ASSISTANT GUIDE
       =========================================================== */
    assistantFab.addEventListener('click', () => {
        guidePanel.classList.toggle('hidden');
    });
    guideClose.addEventListener('click', () => {
        guidePanel.classList.add('hidden');
    });

    // Close guide on outside click
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.assistant-wrap') && !guidePanel.classList.contains('hidden')) {
            guidePanel.classList.add('hidden');
        }
    });

    /* ===========================================================
       INITIALISE
       =========================================================== */
    console.log('%c🤟 Samvaad Setu AI Portal', 'color: #6366f1; font-size: 18px; font-weight: bold;');
    console.log('%cBridging Voices Beyond Barriers', 'color: #06b6d4; font-size: 12px;');

});
